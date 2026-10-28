package com.cloudcompile.dto;

import java.util.List;

public record TraceStepDto(
        int stepIndex,
        int lineNumber,
        String eventType, // e.g. "LINE", "CALL", "RETURN", "EXCEPTION"
        List<StackFrameDto> callStack,
        String stdoutDelta
) {
}
