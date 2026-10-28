package com.cloudcompile.sandbox;

/**
 * Pluggable contract for sandbox execution engines.
 */
public interface SandboxEngine {

    /**
     * Checks if the sandbox runtime (e.g. Docker daemon) is available.
     */
    boolean isAvailable();

    /**
     * Executes the supplied code inside an ephemeral isolated environment.
     */
    ExecutionOutput execute(ExecutionCommand command);
}
