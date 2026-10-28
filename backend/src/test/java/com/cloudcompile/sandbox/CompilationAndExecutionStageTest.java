package com.cloudcompile.sandbox;

import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.sandbox.trace.JavaTracingPrototype;
import com.cloudcompile.sandbox.trace.PythonTracingPrototype;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class CompilationAndExecutionStageTest {

    private DockerProcessExecutor processExecutor;
    private DockerSandboxEngine engine;

    @BeforeEach
    void setUp() {
        processExecutor = mock(DockerProcessExecutor.class);
        DockerSandboxConfig config = new DockerSandboxConfig();
        JavaTracingPrototype javaTracing = new JavaTracingPrototype();
        PythonTracingPrototype pythonTracing = new PythonTracingPrototype();

        engine = new DockerSandboxEngine(processExecutor, config, javaTracing, pythonTracing);
        when(processExecutor.isDaemonRunning()).thenReturn(true);
    }

    @Test
    @DisplayName("Stage 1 compilation failure halts immediately and returns COMPILATION_ERROR without executing")
    void testCompilationFailureHaltsBeforeExecution() {
        // Mock compilation stage to fail
        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(
                        1,
                        "",
                        "Main.java:3: error: ';' expected\nSystem.out.println(\"test\")\n^\n1 error\n",
                        80L,
                        false
                ));

        ExecutionCommand command = new ExecutionCommand(
                "sub-fail-1",
                "java",
                "public class Main { public static void main(String[] args) { System.out.println(\"test\") } }",
                "",
                false,
                5,
                256,
                524288,
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.COMPILATION_ERROR);
        assertThat(output.compilerOutput()).contains("error: ';' expected");
        assertThat(output.exitCode()).isEqualTo(1);

        // Verification: processExecutor should only be called ONCE (for compilation), never for execution!
        verify(processExecutor, times(1)).runCommand(any(), any(), any(), anyInt());
    }

    @Test
    @DisplayName("Stage 1 and Stage 2 execute sequentially when compilation succeeds")
    void testSequentialCompilationAndExecutionStages() {
        // First call: compilation succeeds (exit code 0)
        // Second call: execution succeeds (exit code 0, stdout)
        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, "", "", 120L, false))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, "Execution Output\n", "", 45L, false));

        ExecutionCommand command = new ExecutionCommand(
                "sub-success-1",
                "java",
                "public class Main { public static void main(String[] args) { System.out.println(\"Execution Output\"); } }",
                "",
                false,
                5,
                256,
                524288,
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(output.stdout()).contains("Execution Output");
        assertThat(output.exitCode()).isEqualTo(0);
        assertThat(output.executionTimeMs()).isEqualTo(45L);

        // Verify two stages executed: javac, then java
        ArgumentCaptor<List<String>> cmdCaptor = ArgumentCaptor.forClass(List.class);
        verify(processExecutor, times(2)).runCommand(cmdCaptor.capture(), any(), any(), anyInt());

        List<List<String>> capturedCommands = cmdCaptor.getAllValues();
        assertThat(capturedCommands.get(0)).contains("javac");
        assertThat(capturedCommands.get(1)).contains("java");
    }

    @Test
    @DisplayName("Stage 2 runtime error returns RUNTIME_ERROR status with stderr")
    void testExecutionRuntimeError() {
        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, "", "", 110L, false)) // compile ok
                .thenReturn(new DockerProcessExecutor.ProcessResult(1, "", "Exception in thread \"main\" java.lang.ArithmeticException: / by zero\n", 30L, false)); // runtime crash

        ExecutionCommand command = new ExecutionCommand(
                "sub-runtime-err",
                "java",
                "public class Main { public static void main(String[] args) { int x = 1 / 0; } }",
                "",
                false,
                5,
                256,
                524288,
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.RUNTIME_ERROR);
        assertThat(output.stderr()).contains("ArithmeticException: / by zero");
        assertThat(output.exitCode()).isEqualTo(1);
    }

    @Test
    @DisplayName("Interpreted language (Python) executes directly without compilation stage")
    void testInterpretedLanguageSkipsCompilationStage() {
        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, "Python Result\n", "", 25L, false));

        ExecutionCommand command = new ExecutionCommand(
                "sub-python-1",
                "python",
                "print('Python Result')",
                "",
                false,
                5,
                256,
                524288,
                1000
        );

        ExecutionOutput output = engine.execute(command);

        assertThat(output.status()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(output.stdout()).contains("Python Result");

        // Process executor called only once (execution stage)
        verify(processExecutor, times(1)).runCommand(any(), any(), any(), anyInt());
    }
}
