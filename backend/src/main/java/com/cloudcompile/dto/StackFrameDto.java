package com.cloudcompile.dto;

import java.util.List;

public record StackFrameDto(
        String functionName,
        String fileName,
        int lineNumber,
        List<VariableSnapshotDto> localVariables
) {
}
