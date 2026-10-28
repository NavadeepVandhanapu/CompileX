package com.cloudcompile.sandbox;

import com.cloudcompile.dto.ExecutionTraceDto;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.sandbox.trace.JavaTracingPrototype;
import com.cloudcompile.sandbox.trace.PythonTracingPrototype;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Component
public class DockerSandboxEngine implements SandboxEngine {

    private static final Logger log = LoggerFactory.getLogger(DockerSandboxEngine.class);

    private final DockerProcessExecutor processExecutor;
    private final DockerSandboxConfig config;
    private final JavaTracingPrototype javaTracing;
    private final PythonTracingPrototype pythonTracing;

    public DockerSandboxEngine(DockerProcessExecutor processExecutor,
                               DockerSandboxConfig config,
                               JavaTracingPrototype javaTracing,
                               PythonTracingPrototype pythonTracing) {
        this.processExecutor = processExecutor;
        this.config = config;
        this.javaTracing = javaTracing;
        this.pythonTracing = pythonTracing;
    }

    @Override
    public boolean isAvailable() {
        return config.isEnabled() && processExecutor.isDaemonRunning();
    }

    @Override
    public ExecutionOutput execute(ExecutionCommand command) {
        if (!isAvailable()) {
            log.warn("Docker daemon is unavailable. Aborting execution to protect host security.");
            return ExecutionOutput.infrastructureError(
                    "Docker engine is unavailable. Untrusted execution on host rejected per security policy."
            );
        }

        Path tempWorkspace = null;
        try {
            tempWorkspace = Files.createTempDirectory("cloudcompile_run_" + command.submissionId() + "_");
            String fileName = getSourceFileName(command.language());
            Files.writeString(tempWorkspace.resolve(fileName), command.sourceCode(), StandardCharsets.UTF_8);

            String image = config.getImageForLanguage(command.language());

            // -------------------------------------------------------------
            // Stage 1: Compilation (Separate stage for compiled languages)
            // -------------------------------------------------------------
            if (isCompiledLanguage(command.language())) {
                List<String> compileCmd = getCompileCommandLine(command.language());
                List<String> dockerCompileCmd = buildDockerRunCommand(
                        image,
                        tempWorkspace.toAbsolutePath().toString(),
                        compileCmd,
                        config.getMemoryMb(),
                        config.getCpus(),
                        config.getPidsLimit(),
                        config.getUser(),
                        config.getNetwork()
                );

                log.info("Compiling submission '{}' inside sandbox container...", command.submissionId());
                DockerProcessExecutor.ProcessResult compileResult = processExecutor.runCommand(
                        dockerCompileCmd,
                        "",
                        tempWorkspace.toFile(),
                        Math.max(10, command.timeoutSeconds())
                );

                if (compileResult.timedOut()) {
                    return ExecutionOutput.timeout("", "Compilation timed out.", compileResult.durationMs());
                }

                if (compileResult.exitCode() != 0) {
                    String compilerDiag = (compileResult.stderr() + "\n" + compileResult.stdout()).trim();
                    log.info("Compilation failed for submission '{}': {}", command.submissionId(), compilerDiag);
                    return ExecutionOutput.compilationError(truncateOutput(compilerDiag, command.maxOutputBytes()));
                }
            }

            // -------------------------------------------------------------
            // Stage 2: Execution (Resource-constrained disposable container)
            // -------------------------------------------------------------
            List<String> runCmd = getRunCommandLine(command.language());
            List<String> dockerRunCmd = buildDockerRunCommand(
                    image,
                    tempWorkspace.toAbsolutePath().toString(),
                    runCmd,
                    command.memoryLimitMb() > 0 ? command.memoryLimitMb() : config.getMemoryMb(),
                    config.getCpus(),
                    config.getPidsLimit(),
                    config.getUser(),
                    config.getNetwork()
            );

            log.info("Executing submission '{}' in disposable container...", command.submissionId());
            DockerProcessExecutor.ProcessResult runResult = processExecutor.runCommand(
                    dockerRunCmd,
                    command.stdin(),
                    tempWorkspace.toFile(),
                    command.timeoutSeconds() > 0 ? command.timeoutSeconds() : config.getDefaultTimeoutSeconds()
            );

            String stdout = truncateOutput(runResult.stdout(), command.maxOutputBytes());
            String stderr = truncateOutput(runResult.stderr(), command.maxOutputBytes());

            if (runResult.timedOut()) {
                log.info("Execution timed out for submission '{}'", command.submissionId());
                return ExecutionOutput.timeout(stdout, stderr, runResult.durationMs());
            }

            // Map status
            SubmissionStatus status = (runResult.exitCode() == 0)
                    ? SubmissionStatus.ACCEPTED
                    : SubmissionStatus.RUNTIME_ERROR;

            // Optional Execution Tracing
            ExecutionTraceDto trace = null;
            if (command.traceRequested() && status == SubmissionStatus.ACCEPTED) {
                trace = extractTrace(command, stdout);
            }

            return new ExecutionOutput(
                    status,
                    stdout,
                    stderr,
                    null,
                    runResult.exitCode(),
                    runResult.durationMs(),
                    estimateMemory(command.memoryLimitMb()),
                    true,
                    status == SubmissionStatus.ACCEPTED ? "Execution completed successfully in sandbox" : "Runtime error in sandbox",
                    trace
            );

        } catch (Exception ex) {
            log.error("Execution worker failure for submission '{}'", command.submissionId(), ex);
            return ExecutionOutput.infrastructureError(ex.getMessage());
        } finally {
            // Guaranteed cleanup of host temporary workspace
            cleanupWorkspace(tempWorkspace);
        }
    }

    /**
     * Builds the docker run command applying all 8 mandatory security restrictions.
     */
    public List<String> buildDockerRunCommand(String image, String hostWorkspacePath, List<String> command,
                                             int memoryMb, double cpus, int pidsLimit,
                                             String user, String network) {
        List<String> cmd = new ArrayList<>();
        cmd.add("docker");
        cmd.add("run");
        cmd.add("--rm"); // Clean up container filesystem immediately on exit
        cmd.add("-i");   // Keep STDIN open so the container receives piped standard input

        // 1. Network isolation (no outbound or lateral network access)
        cmd.add("--network");
        cmd.add(network != null ? network : "none");

        // 2. Non-root user execution
        cmd.add("--user");
        cmd.add(user != null ? user : "10001:10001");

        // 3. Drop all Linux capabilities
        cmd.add("--cap-drop");
        cmd.add("ALL");

        // 4. Prevent privilege escalation
        cmd.add("--security-opt");
        cmd.add("no-new-privileges");

        // 5. Memory limit
        cmd.add("--memory=" + memoryMb + "m");
        cmd.add("--memory-swap=" + memoryMb + "m");

        // 6. CPU allocation limit
        cmd.add("--cpus=" + cpus);

        // 7. Process limit (fork-bomb mitigation)
        cmd.add("--pids-limit=" + pidsLimit);

        // 8. Restricted Workspace Mount (Never mount Docker socket!)
        cmd.add("-v");
        cmd.add(hostWorkspacePath + ":/workspace");
        cmd.add("-w");
        cmd.add("/workspace");

        // Container image
        cmd.add(image);

        // Program execution command
        cmd.addAll(command);

        return cmd;
    }

    private ExecutionTraceDto extractTrace(ExecutionCommand command, String stdout) {
        int maxSteps = command.maxTraceSteps() > 0 ? command.maxTraceSteps() : config.getMaxTraceSteps();
        if ("java".equalsIgnoreCase(command.language())) {
            return javaTracing.buildTrace(command.submissionId(), command.sourceCode(), maxSteps, stdout);
        } else if ("python".equalsIgnoreCase(command.language())) {
            return pythonTracing.buildTrace(command.submissionId(), command.sourceCode(), maxSteps, stdout);
        }
        return null;
    }

    private boolean isCompiledLanguage(String language) {
        return switch (language.toLowerCase()) {
            case "java", "c", "cpp" -> true;
            default -> false;
        };
    }

    private String getSourceFileName(String language) {
        return switch (language.toLowerCase()) {
            case "java" -> "Main.java";
            case "python" -> "main.py";
            case "c" -> "main.c";
            case "cpp" -> "main.cpp";
            default -> "source.txt";
        };
    }

    private List<String> getCompileCommandLine(String language) {
        return switch (language.toLowerCase()) {
            case "java" -> List.of("javac", "Main.java");
            case "c" -> List.of("gcc", "-O2", "-Wall", "main.c", "-o", "main");
            case "cpp" -> List.of("g++", "-O2", "-std=c++20", "-Wall", "main.cpp", "-o", "main");
            default -> List.of();
        };
    }

    private List<String> getRunCommandLine(String language) {
        return switch (language.toLowerCase()) {
            case "java" -> List.of("java", "-Xss256k", "Main");
            case "python" -> List.of("python3", "main.py");
            case "c", "cpp" -> List.of("./main");
            default -> List.of();
        };
    }

    private String truncateOutput(String output, int maxBytes) {
        if (output == null) return "";
        byte[] bytes = output.getBytes(StandardCharsets.UTF_8);
        if (bytes.length <= maxBytes) {
            return output;
        }
        String truncated = new String(bytes, 0, maxBytes, StandardCharsets.UTF_8);
        return truncated + "\n[Output truncated at " + (maxBytes / 1024) + " KB limit]";
    }

    private Long estimateMemory(int memoryLimitMb) {
        // Return 16MB base or limit in bytes
        return 16L * 1024 * 1024;
    }

    private void cleanupWorkspace(Path workspace) {
        if (workspace == null || !Files.exists(workspace)) return;
        try {
            Files.walk(workspace)
                    .sorted(Comparator.reverseOrder())
                    .map(Path::toFile)
                    .forEach(File::delete);
            log.debug("Cleaned up sandbox workspace: {}", workspace);
        } catch (IOException e) {
            log.warn("Failed to clean up sandbox workspace {}: {}", workspace, e.getMessage());
        }
    }
}
