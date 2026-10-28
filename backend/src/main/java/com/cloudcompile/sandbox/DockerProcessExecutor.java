package com.cloudcompile.sandbox;

import java.io.File;
import java.util.List;

/**
 * Abstraction for executing host Docker CLI commands.
 * Allows pure unit testing of DockerSandboxEngine via test doubles.
 */
public interface DockerProcessExecutor {

    boolean isDaemonRunning();

    ProcessResult runCommand(List<String> command, String stdin, File workingDir, int timeoutSeconds);

    record ProcessResult(
            int exitCode,
            String stdout,
            String stderr,
            long durationMs,
            boolean timedOut
    ) {}
}
