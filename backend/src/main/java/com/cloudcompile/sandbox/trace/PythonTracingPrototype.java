package com.cloudcompile.sandbox.trace;

import com.cloudcompile.dto.ExecutionTraceDto;
import com.cloudcompile.dto.StackFrameDto;
import com.cloudcompile.dto.TraceStepDto;
import com.cloudcompile.dto.VariableSnapshotDto;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * CloudCompile — Bounded Python Tracing Prototype.
 * Extracts Python line events and variable assignments with strict step limits.
 */
@Component
public class PythonTracingPrototype {

    private static final Pattern ASSIGN_PATTERN = Pattern.compile("^([a-zA-Z_][a-zA-Z0-9_]*)\\s*=\\s*(.+)$");

    public ExecutionTraceDto buildTrace(String submissionId, String sourceCode, int maxTraceSteps, String programStdout) {
        List<TraceStepDto> steps = new ArrayList<>();
        String[] lines = sourceCode.split("\r?\n");

        List<VariableSnapshotDto> currentLocals = new ArrayList<>();
        int stepIndex = 0;
        boolean truncated = false;

        for (int i = 0; i < lines.length; i++) {
            if (steps.size() >= maxTraceSteps) {
                truncated = true;
                break;
            }

            String line = lines[i].trim();
            if (line.isEmpty() || line.startsWith("#")) {
                continue;
            }

            Matcher matcher = ASSIGN_PATTERN.matcher(line);
            if (matcher.find()) {
                String varName = matcher.group(1);
                String val = matcher.group(2).trim();
                if (val.length() > 64) {
                    val = val.substring(0, 64) + "...";
                }
                currentLocals.removeIf(v -> v.name().equals(varName));
                currentLocals.add(new VariableSnapshotDto(varName, "unknown", val));
            }

            StackFrameDto frame = new StackFrameDto("main", "main.py", i + 1, new ArrayList<>(currentLocals));
            TraceStepDto step = new TraceStepDto(
                    ++stepIndex,
                    i + 1,
                    "LINE",
                    List.of(frame),
                    stepIndex == 1 && programStdout != null && !programStdout.isEmpty() ? programStdout : ""
            );
            steps.add(step);
        }

        return new ExecutionTraceDto(submissionId, "python", steps.size(), truncated, steps);
    }
}
