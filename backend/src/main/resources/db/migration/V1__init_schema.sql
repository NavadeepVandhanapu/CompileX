-- CloudCompile — Database Initialization Migration
-- Aligned with IEEE Research Paper: "Online Compiler as a Cloud Service"

CREATE TABLE languages (
    id VARCHAR(32) PRIMARY KEY,
    display_name VARCHAR(64) NOT NULL,
    version VARCHAR(64) NOT NULL,
    compiler VARCHAR(64) NOT NULL,
    compile_cmd VARCHAR(256),
    run_cmd VARCHAR(256) NOT NULL,
    file_name VARCHAR(64) NOT NULL,
    default_code TEXT NOT NULL,
    sample_stdin TEXT,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE submissions (
    id VARCHAR(64) PRIMARY KEY,
    language_id VARCHAR(32) NOT NULL REFERENCES languages(id),
    source_code TEXT NOT NULL,
    stdin TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'QUEUED',
    is_trace_requested BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE execution_results (
    id VARCHAR(64) PRIMARY KEY,
    submission_id VARCHAR(64) NOT NULL UNIQUE REFERENCES submissions(id) ON DELETE CASCADE,
    status VARCHAR(32) NOT NULL,
    stdout TEXT,
    stderr TEXT,
    compiler_output TEXT,
    exit_code INTEGER,
    execution_time_ms BIGINT,
    memory_used_bytes BIGINT,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_simulation BOOLEAN NOT NULL DEFAULT TRUE,
    message VARCHAR(512)
);

CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_created_at ON submissions(created_at DESC);
CREATE INDEX idx_execution_results_submission_id ON execution_results(submission_id);

-- Seed initial languages
INSERT INTO languages (id, display_name, version, compiler, compile_cmd, run_cmd, file_name, default_code, sample_stdin, is_enabled)
VALUES
('java', 'Java', 'OpenJDK 23', 'javac 23', 'javac Main.java', 'java Main', 'Main.java',
'// CloudCompile — Java 23 Execution Sandbox
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        System.out.println("CloudCompile: Initializing Java execution sandbox...");
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLine()) {
            System.out.println("Hello, " + scanner.nextLine() + "!");
        }
    }
}', 'Ada Lovelace', TRUE),

('python', 'Python', 'Python 3.12', 'CPython 3.12', NULL, 'python3 main.py', 'main.py',
'# CloudCompile — Python 3.12 Execution Sandbox
import sys

def main():
    print("CloudCompile: Initializing Python execution sandbox...")
    line = sys.stdin.readline().strip()
    if line:
        print(f"Stdin received: {line}")

if __name__ == "__main__":
    main()', 'Python input sample', TRUE),

('c', 'C', 'GCC 13 (C17)', 'gcc 13.2', 'gcc -O2 -Wall main.c -o main', './main', 'main.c',
'// CloudCompile — C17 Execution Sandbox
#include <stdio.h>

int main(void) {
    printf("CloudCompile: Initializing C execution sandbox...\n");
    return 0;
}', 'C sample input', TRUE),

('cpp', 'C++', 'G++ 13 (C++20)', 'g++ 13.2', 'g++ -O2 -std=c++20 -Wall main.cpp -o main', './main', 'main.cpp',
'// CloudCompile — C++20 Execution Sandbox
#include <iostream>

int main() {
    std::cout << "CloudCompile: Initializing C++20 execution sandbox..." << std::endl;
    return 0;
}', 'C++ sample input', TRUE);
