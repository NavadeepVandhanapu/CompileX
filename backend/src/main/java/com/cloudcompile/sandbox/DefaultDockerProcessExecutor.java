package com.cloudcompile.sandbox;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.*;

@Component
public class DefaultDockerProcessExecutor implements DockerProcessExecutor {

    private static final Logger log = LoggerFactory.getLogger(DefaultDockerProcessExecutor.class);

    @Override
    public boolean isDaemonRunning() {
        try {
            Process process = new ProcessBuilder("docker", "info")
                    .redirectErrorStream(true)
                    .start();
            boolean completed = process.waitFor(3, TimeUnit.SECONDS);
            if (!completed) {
                process.destroyForcibly();
                return false;
            }
            return process.exitValue() == 0;
        } catch (Exception ex) {
            log.debug("Docker daemon check failed: {}", ex.getMessage());
            return false;
        }
    }

    @Override
    public ProcessResult runCommand(List<String> command, String stdin, File workingDir, int timeoutSeconds) {
        long startTime = System.currentTimeMillis();
        Process process = null;
        try {
            ProcessBuilder pb = new ProcessBuilder(command);
            if (workingDir != null) {
                pb.directory(workingDir);
            }

            process = pb.start();

            // Stream stdin to process if present
            if (stdin != null && !stdin.isEmpty()) {
                try (OutputStream os = process.getOutputStream()) {
                    os.write(stdin.getBytes(StandardCharsets.UTF_8));
                    os.flush();
                } catch (IOException ignored) {
                }
            } else {
                try {
                    process.getOutputStream().close();
                } catch (IOException ignored) {}
            }

            // Capture stdout and stderr asynchronously
            Future<String> stdoutFuture = readStreamAsync(process.getInputStream());
            Future<String> stderrFuture = readStreamAsync(process.getErrorStream());

            boolean finished = process.waitFor(timeoutSeconds, TimeUnit.SECONDS);
            long durationMs = System.currentTimeMillis() - startTime;

            if (!finished) {
                process.destroyForcibly();
                String stdout = getFutureResult(stdoutFuture);
                String stderr = getFutureResult(stderrFuture);
                return new ProcessResult(137, stdout, stderr + "\n[Execution timed out after " + timeoutSeconds + "s]", durationMs, true);
            }

            String stdout = getFutureResult(stdoutFuture);
            String stderr = getFutureResult(stderrFuture);
            return new ProcessResult(process.exitValue(), stdout, stderr, durationMs, false);

        } catch (Exception ex) {
            long durationMs = System.currentTimeMillis() - startTime;
            if (process != null) {
                process.destroyForcibly();
            }
            return new ProcessResult(-1, "", "Process execution error: " + ex.getMessage(), durationMs, false);
        }
    }

    private Future<String> readStreamAsync(InputStream is) {
        return CompletableFuture.supplyAsync(() -> {
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line).append("\n");
                }
                return sb.toString();
            } catch (IOException e) {
                return "";
            }
        });
    }

    private String getFutureResult(Future<String> future) {
        try {
            return future.get(1, TimeUnit.SECONDS);
        } catch (Exception e) {
            return "";
        }
    }
}
