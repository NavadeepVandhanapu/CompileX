package com.cloudcompile.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Language {
    JAVA("java", "Java", "OpenJDK 23", "javac 23", "javac Main.java", "java Main", "Main.java"),
    PYTHON("python", "Python", "Python 3.12", "CPython 3.12", null, "python3 main.py", "main.py"),
    C("c", "C", "GCC 13 (C17)", "gcc 13.2", "gcc -O2 -Wall main.c -o main", "./main", "main.c"),
    CPP("cpp", "C++", "G++ 13 (C++20)", "g++ 13.2", "g++ -O2 -std=c++20 -Wall main.cpp -o main", "./main", "main.cpp");

    private final String id;
    private final String displayName;
    private final String version;
    private final String compiler;
    private final String compileCmd;
    private final String runCmd;
    private final String fileName;

    Language(String id, String displayName, String version, String compiler, String compileCmd, String runCmd, String fileName) {
        this.id = id;
        this.displayName = displayName;
        this.version = version;
        this.compiler = compiler;
        this.compileCmd = compileCmd;
        this.runCmd = runCmd;
        this.fileName = fileName;
    }

    @JsonValue
    public String getId() {
        return id;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getVersion() {
        return version;
    }

    public String getCompiler() {
        return compiler;
    }

    public String getCompileCmd() {
        return compileCmd;
    }

    public String getRunCmd() {
        return runCmd;
    }

    public String getFileName() {
        return fileName;
    }

    @JsonCreator
    public static Language fromString(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        String normalized = value.trim().toLowerCase();
        for (Language lang : values()) {
            if (lang.id.equalsIgnoreCase(normalized) || lang.name().equalsIgnoreCase(normalized)) {
                return lang;
            }
        }
        throw new IllegalArgumentException("Unsupported programming language: '" + value + "'. Supported languages: java, python, c, cpp");
    }
}
