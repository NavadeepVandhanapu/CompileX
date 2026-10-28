package com.cloudcompile.sandbox;

import com.cloudcompile.sandbox.trace.JavaTracingPrototype;
import com.cloudcompile.sandbox.trace.PythonTracingPrototype;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class DockerCommandBuilderTest {

    private DockerSandboxEngine engine;

    @BeforeEach
    void setUp() {
        DockerProcessExecutor executor = mock(DockerProcessExecutor.class);
        DockerSandboxConfig config = new DockerSandboxConfig();
        JavaTracingPrototype javaTracing = new JavaTracingPrototype();
        PythonTracingPrototype pythonTracing = new PythonTracingPrototype();

        engine = new DockerSandboxEngine(executor, config, javaTracing, pythonTracing);
    }

    @Test
    @DisplayName("Generated Docker command applies all 8 mandatory security isolation flags")
    void testDockerCommandSecurityFlags() {
        List<String> programCmd = List.of("java", "-Xss256k", "Main");
        List<String> dockerCmd = engine.buildDockerRunCommand(
                "cloudcompile/sandbox-java:latest",
                "/tmp/test_workspace",
                programCmd,
                256,
                1.0,
                64,
                "10001:10001",
                "none"
        );

        // Verify base runner
        assertThat(dockerCmd.get(0)).isEqualTo("docker");
        assertThat(dockerCmd.get(1)).isEqualTo("run");
        assertThat(dockerCmd).contains("--rm");
        assertThat(dockerCmd).contains("-i");

        // 1. Network isolation (Requirement 4)
        assertThat(dockerCmd).containsSubsequence("--network", "none");

        // 2. Non-root execution UID 10001 (Requirement 4)
        assertThat(dockerCmd).containsSubsequence("--user", "10001:10001");

        // 3. Drop all Linux capabilities (Requirement 4)
        assertThat(dockerCmd).containsSubsequence("--cap-drop", "ALL");

        // 4. Prevent privilege escalation
        assertThat(dockerCmd).containsSubsequence("--security-opt", "no-new-privileges");

        // 5. Memory limit
        assertThat(dockerCmd).contains("--memory=256m");
        assertThat(dockerCmd).contains("--memory-swap=256m");

        // 6. CPU limits
        assertThat(dockerCmd).contains("--cpus=1.0");

        // 7. PIDs limit (Fork-bomb defense)
        assertThat(dockerCmd).contains("--pids-limit=64");

        // 8. Restricted Workspace Mount
        assertThat(dockerCmd).contains("-v");
        assertThat(dockerCmd).contains("/tmp/test_workspace:/workspace");
        assertThat(dockerCmd).containsSubsequence("-w", "/workspace");

        // SECURITY CHECK: Docker socket must NEVER be mounted
        assertThat(dockerCmd.toString()).doesNotContain("docker.sock");
    }
}
