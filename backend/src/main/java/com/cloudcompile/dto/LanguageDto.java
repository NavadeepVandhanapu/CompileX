package com.cloudcompile.dto;

public record LanguageDto(
        String id,
        String name,
        String version,
        String compiler,
        String compileCmd,
        String runCmd,
        String fileName,
        String defaultCode,
        String sampleStdin,
        boolean enabled
) {
}
