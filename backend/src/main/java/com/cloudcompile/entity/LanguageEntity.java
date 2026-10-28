package com.cloudcompile.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "languages")
public class LanguageEntity {

    @Id
    @Column(length = 32)
    private String id;

    @Column(name = "display_name", nullable = false, length = 64)
    private String displayName;

    @Column(nullable = false, length = 64)
    private String version;

    @Column(nullable = false, length = 64)
    private String compiler;

    @Column(name = "compile_cmd", length = 256)
    private String compileCmd;

    @Column(name = "run_cmd", nullable = false, length = 256)
    private String runCmd;

    @Column(name = "file_name", nullable = false, length = 64)
    private String fileName;

    @Column(name = "default_code", nullable = false, columnDefinition = "TEXT")
    private String defaultCode;

    @Column(name = "sample_stdin", columnDefinition = "TEXT")
    private String sampleStdin;

    @Column(name = "is_enabled", nullable = false)
    private boolean enabled = true;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public LanguageEntity() {}

    public LanguageEntity(String id, String displayName, String version, String compiler,
                          String compileCmd, String runCmd, String fileName,
                          String defaultCode, String sampleStdin, boolean enabled) {
        this.id = id;
        this.displayName = displayName;
        this.version = version;
        this.compiler = compiler;
        this.compileCmd = compileCmd;
        this.runCmd = runCmd;
        this.fileName = fileName;
        this.defaultCode = defaultCode;
        this.sampleStdin = sampleStdin;
        this.enabled = enabled;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public String getCompiler() { return compiler; }
    public void setCompiler(String compiler) { this.compiler = compiler; }

    public String getCompileCmd() { return compileCmd; }
    public void setCompileCmd(String compileCmd) { this.compileCmd = compileCmd; }

    public String getRunCmd() { return runCmd; }
    public void setRunCmd(String runCmd) { this.runCmd = runCmd; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getDefaultCode() { return defaultCode; }
    public void setDefaultCode(String defaultCode) { this.defaultCode = defaultCode; }

    public String getSampleStdin() { return sampleStdin; }
    public void setSampleStdin(String sampleStdin) { this.sampleStdin = sampleStdin; }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
