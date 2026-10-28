package com.cloudcompile.sandbox;

import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.sandbox.trace.JavaTracingPrototype;
import com.cloudcompile.sandbox.trace.PythonTracingPrototype;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SandboxFailureAndCleanupTest {

    private DockerProcessExecutor processExecutor;
    private DockerSandboxEngine engine;

    @BeforeEach
    void setUp() {
        processExecutor = mock(DockerProcessExecutor.class);
        DockerSandboxConfig config = new DockerSandboxConfig();
        JavaTracingPrototype javaTracing = new JavaTracingPrototype();
        PythonTracingPrototype pythonTracing = new PythonTracingPrototype();

        engine = new DockerSandboxEngine(processExecutor, config, javaTracing, pythonTracing);
    }

    @Test
    @DisplayName("Process timeout returns TIMEOUT status with 137 exit code")
    void testExecutionTimeoutHandling() {
        when(processExecutor.isDaemonRunning()).thenReturn(true);
        // Stage 1 compile ok, Stage 2 run timed out
        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, "", "", 100L, false))
                .thenReturn(new DockerProcessExecutor.ProcessResult(137, "partial stdout", "timed out", 5000L, true));

        ExecutionCommand command = new ExecutionCommand(
                "sub-timeout",
                "java",
                "public class Main { public static void main(String[] args) { while(true){} } }",
                "",
                false,
                5,
                256,
                524288,
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.TIMEOUT);
        assertThat(output.exitCode()).isEqualTo(137);
        assertThat(output.message()).containsIgnoringCase("timed out");
    }

    @Test
    @DisplayName("Large output is cleanly truncated at maxOutputBytes limit")
    void testOutputTruncationAtMaxBytes() {
        when(processExecutor.isDaemonRunning()).thenReturn(true);
        String hugeOutput = "A".repeat(1024 * 10); // 10 KB

        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, hugeOutput, "", 30L, false));

        ExecutionCommand command = new ExecutionCommand(
                "sub-huge-out",
                "python",
                "print('A' * 10240)",
                "",
                false,
                5,
                256,
                1024, // 1 KB max output
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(output.stdout()).contains("[Output truncated at 1 KB limit]");
        assertThat(output.stdout().length()).isLessThan(hugeOutput.length());
    }

    @Test
    @DisplayName("Docker daemon offline returns INFRASTRUCTURE_ERROR without running untrusted code on host")
    void testDockerOfflineReturnsInfrastructureError() {
        when(processExecutor.isDaemonRunning()).thenReturn(false);

        ExecutionCommand command = new ExecutionCommand(
                "sub-offline",
                "python",
                "print('Should never run on host')",
                "",
                false,
                5,
                256,
                524288,
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.INFRASTRUCTURE_ERROR);
        assertThat(output.isSandboxed()).isFalse();
        assertThat(output.message()).containsIgnoringCase("Docker engine is unavailable");
    }
}
