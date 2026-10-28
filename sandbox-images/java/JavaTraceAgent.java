package com.cloudcompile.trace;

import java.io.FileWriter;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * CloudCompile — Lightweight Java Step Tracer Prototype.
 * Records line events, method entries, and local state with a hard cap on total steps.
 */
public class JavaTraceAgent {

    public static final int MAX_STEPS = 1000;
    private static final List<String> stepsJson = new ArrayList<>();
    private static int stepCount = 0;
    private static boolean truncated = false;

    public static synchronized void recordStep(int lineNumber, String methodName, String varDump) {
        if (stepCount >= MAX_STEPS) {
            truncated = true;
            return;
        }

        stepCount++;
        String stepJson = String.format(
            "{\"stepIndex\":%d,\"lineNumber\":%d,\"eventType\":\"LINE\",\"callStack\":[{\"functionName\":\"%s\",\"fileName\":\"Main.java\",\"lineNumber\":%d,\"localVariables\":[%s]}],\"stdoutDelta\":\"\"}",
            stepCount, lineNumber, methodName, lineNumber, varDump != null ? varDump : ""
        );
        stepsJson.add(stepJson);
    }

    public static void flushTrace(String outputPath) {
        try (FileWriter writer = new FileWriter(outputPath)) {
            writer.write("{\"totalSteps\":" + stepCount + ",\"truncated\":" + truncated + ",\"steps\":[");
            for (int i = 0; i < stepsJson.size(); i++) {
                writer.write(stepsJson.get(i));
                if (i < stepsJson.size() - 1) writer.write(",");
            }
            writer.write("]}");
        } catch (IOException e) {
            System.err.println("Failed to write trace: " + e.getMessage());
        }
    }
}
