package com.cloudcompile.dto;

import java.util.List;
import java.util.Map;

public record VariableSnapshotDto(
        String name,
        String type,
        String value
) {
}
