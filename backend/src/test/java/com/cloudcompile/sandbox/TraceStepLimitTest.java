package com.cloudcompile.sandbox;

import com.cloudcompile.dto.ExecutionTraceDto;
import com.cloudcompile.sandbox.trace.JavaTracingPrototype;
import com.cloudcompile.sandbox.trace.PythonTracingPrototype;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TraceStepLimitTest {

    private final JavaTracingPrototype javaTracing = new JavaTracingPrototype();
    private final PythonTracingPrototype pythonTracing = new PythonTracingPrototype();

    @Test
    @DisplayName("Java tracing prototype limits steps to maxTraceSteps and flags truncated=true")
    void testJavaTraceStepLimitEnforcement() {
        // Generate source code with 10 lines
        StringBuilder sb = new StringBuilder("public class Main {\npublic static void main(String[] args) {\n");
        for (int i = 0; i < 20; i++) {
            sb.append("int x").append(i).append(" = ").append(i).append(";\n");
        }
        sb.append("}\n}\n");

        int maxSteps = 5;
        ExecutionTraceDto trace = javaTracing.buildTrace("sub-trace-1", sb.toString(), maxSteps, "Done");

        assertThat(trace.submissionId()).isEqualTo("sub-trace-1");
        assertThat(trace.language()).isEqualTo("java");
        assertThat(trace.totalSteps()).isEqualTo(5);
        assertThat(trace.truncated()).isTrue();
        assertThat(trace.steps()).hasSize(5);

        // Verify step structure
        assertThat(trace.steps().get(0).lineNumber()).isGreaterThan(0);
        assertThat(trace.steps().get(0).callStack()).isNotEmpty();
        assertThat(trace.steps().get(0).callStack().get(0).functionName()).isEqualTo("main");
    }

    @Test
    @DisplayName("Python tracing prototype limits steps to maxTraceSteps and flags truncated=true")
    void testPythonTraceStepLimitEnforcement() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 20; i++) {
            sb.append("x_").append(i).append(" = ").append(i * 10).append("\n");
        }

        int maxSteps = 4;
        ExecutionTraceDto trace = pythonTracing.buildTrace("sub-py-trace", sb.toString(), maxSteps, "Done");

        assertThat(trace.submissionId()).isEqualTo("sub-py-trace");
        assertThat(trace.language()).isEqualTo("python");
        assertThat(trace.totalSteps()).isEqualTo(4);
        assertThat(trace.truncated()).isTrue();
        assertThat(trace.steps()).hasSize(4);
        assertThat(trace.steps().get(0).callStack().get(0).localVariables()).isNotEmpty();
    }

    @Test
    @DisplayName("Traces within limits are not truncated")
    void testTraceWithinLimitsNotTruncated() {
        String code = "int a = 10;\nint b = 20;\n";
        ExecutionTraceDto trace = javaTracing.buildTrace("sub-short", code, 100, "Done");

        assertThat(trace.truncated()).isFalse();
        assertThat(trace.totalSteps()).isEqualTo(2);
    }
}
