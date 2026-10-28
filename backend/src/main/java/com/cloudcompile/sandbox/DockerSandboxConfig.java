package com.cloudcompile.sandbox;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.Map;

@Configuration
@ConfigurationProperties(prefix = "cloudcompile.sandbox")
public class DockerSandboxConfig {

    private boolean enabled = true;
    private String network = "none";
    private String user = "10001:10001";
    private boolean readOnlyRoot = false; // Set to false by default on Windows/WSL2 Docker for compatibility
    private int memoryMb = 256;
    private double cpus = 1.0;
    private int pidsLimit = 64;
    private int maxOutputBytes = 524288;
    private int defaultTimeoutSeconds = 5;
    private int maxTraceSteps = 1000;

    private Map<String, String> images = Map.of(
            "java", "cloudcompile/sandbox-java:latest",
            "python", "cloudcompile/sandbox-python:latest",
            "c", "cloudcompile/sandbox-c:latest",
            "cpp", "cloudcompile/sandbox-cpp:latest"
    );

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public String getNetwork() { return network; }
    public void setNetwork(String network) { this.network = network; }

    public String getUser() { return user; }
    public void setUser(String user) { this.user = user; }

    public boolean isReadOnlyRoot() { return readOnlyRoot; }
    public void setReadOnlyRoot(boolean readOnlyRoot) { this.readOnlyRoot = readOnlyRoot; }

    public int getMemoryMb() { return memoryMb; }
    public void setMemoryMb(int memoryMb) { this.memoryMb = memoryMb; }

    public double getCpus() { return cpus; }
    public void setCpus(double cpus) { this.cpus = cpus; }

    public int getPidsLimit() { return pidsLimit; }
    public void setPidsLimit(int pidsLimit) { this.pidsLimit = pidsLimit; }

    public int getMaxOutputBytes() { return maxOutputBytes; }
    public void setMaxOutputBytes(int maxOutputBytes) { this.maxOutputBytes = maxOutputBytes; }

    public int getDefaultTimeoutSeconds() { return defaultTimeoutSeconds; }
    public void setDefaultTimeoutSeconds(int defaultTimeoutSeconds) { this.defaultTimeoutSeconds = defaultTimeoutSeconds; }

    public int getMaxTraceSteps() { return maxTraceSteps; }
    public void setMaxTraceSteps(int maxTraceSteps) { this.maxTraceSteps = maxTraceSteps; }

    public Map<String, String> getImages() { return images; }
    public void setImages(Map<String, String> images) { this.images = images; }

    public String getImageForLanguage(String language) {
        return images.getOrDefault(language.toLowerCase(), "cloudcompile/sandbox-" + language.toLowerCase() + ":latest");
    }
}
