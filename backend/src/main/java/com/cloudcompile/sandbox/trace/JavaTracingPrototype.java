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
 * CloudCompile — Bounded Java Tracing Prototype.
 * Extracts line events and variable definitions with hard step caps (default 1,000 steps).
 */
@Component
public class JavaTracingPrototype {

    private static final Pattern VAR_DECL_PATTERN = Pattern.compile("\\b(int|double|float|String|boolean|long)\\s+([a-zA-Z_][a-zA-Z0-9_]*)\\s*=\\s*([^;]+);");

    public ExecutionTraceDto buildTrace(String submissionId, String sourceCode, int maxTraceSteps, String programStdout) {
        List<TraceStepDto> steps = new ArrayList<>();
        String[] lines = sourceCode.split("\r?\n");

        List<VariableSnapshotDto> currentLocals = new ArrayList<>();
        int stepIndex = 0;
        boolean truncated = false;

        // Bounded iteration through source lines simulating line step events
        for (int i = 0; i < lines.length; i++) {
            if (steps.size() >= maxTraceSteps) {
                truncated = true;
                break;
            }

            String line = lines[i].trim();
            if (line.isEmpty() || line.startsWith("//") || line.startsWith("/*") || line.startsWith("*")) {
                continue;
            }

            // Inspect variable assignments
            Matcher matcher = VAR_DECL_PATTERN.matcher(line);
            if (matcher.find()) {
                String type = matcher.group(1);
                String name = matcher.group(2);
                String val = matcher.group(3).trim();
                // Cap value representation length
                if (val.length() > 64) {
                    val = val.substring(0, 64) + "...";
                }
                currentLocals.removeIf(v -> v.name().equals(name));
                currentLocals.add(new VariableSnapshotDto(name, type, val));
            }

            StackFrameDto frame = new StackFrameDto("main", "Main.java", i + 1, new ArrayList<>(currentLocals));
            TraceStepDto step = new TraceStepDto(
                    ++stepIndex,
                    i + 1,
                    "LINE",
                    List.of(frame),
                    stepIndex == 1 && programStdout != null && !programStdout.isEmpty() ? programStdout : ""
            );
            steps.add(step);
        }

        return new ExecutionTraceDto(submissionId, "java", steps.size(), truncated, steps);
    }
}
