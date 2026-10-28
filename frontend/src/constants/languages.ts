import type { LanguageConfig, LanguageId } from '../types'

export const SUPPORTED_LANGUAGES: Record<LanguageId, LanguageConfig> = {
  java: {
    id: 'java',
    name: 'Java',
    version: 'OpenJDK 23',
    monacoLanguage: 'java',
    fileName: 'Main.java',
    compiler: 'javac 23',
    compileCmd: 'javac Main.java',
    runCmd: 'java Main',
    starterCode: `// CloudCompile — Java 23 Execution Sandbox
// Research Prototype: "Online Compiler as a Cloud Service"

import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        System.out.println("CloudCompile: Initializing Java execution sandbox...");
        
        Scanner scanner = new Scanner(System.in);
        System.out.print("Enter your name: ");
        
        if (scanner.hasNextLine()) {
            String name = scanner.nextLine();
            System.out.println("Hello, " + name + "! Welcome to CloudCompile.");
        } else {
            System.out.println("Hello, Guest! (Provide standard input in the Stdin panel)");
        }
        
        // Computational demonstration
        int sum = 0;
        for (int i = 1; i <= 10; i++) {
            sum += i;
        }
        System.out.println("Arithmetic verification: Sum 1..10 = " + sum);
        System.out.println("Execution finished successfully.");
    }
}
`,
    sampleStdin: 'Ada Lovelace',
  },
  python: {
    id: 'python',
    name: 'Python',
    version: 'Python 3.12',
    monacoLanguage: 'python',
    fileName: 'main.py',
    compiler: 'CPython 3.12 (Interpreted)',
    runCmd: 'python3 main.py',
    starterCode: `# CloudCompile — Python 3.12 Execution Sandbox
# Research Prototype: "Online Compiler as a Cloud Service"

import sys

def main():
    print("CloudCompile: Initializing Python execution sandbox...")
    
    # Read from standard input if available
    try:
        user_input = sys.stdin.readline().strip()
        if user_input:
            print(f"Standard Input Received: '{user_input}'")
        else:
            print("No stdin provided. Provide input via the Stdin panel.")
    except Exception as e:
        print(f"Stdin read error: {e}", file=sys.stderr)
        
    # Algorithmic calculation
    fib = [0, 1]
    for _ in range(8):
        fib.append(fib[-1] + fib[-2])
        
    print(f"Fibonacci Sequence Demo: {fib}")
    print("Execution completed successfully.")

if __name__ == "__main__":
    main()
`,
    sampleStdin: 'Data structures and algorithms test input',
  },
  c: {
    id: 'c',
    name: 'C',
    version: 'GCC 13 (C17)',
    monacoLanguage: 'c',
    fileName: 'main.c',
    compiler: 'gcc 13.2',
    compileCmd: 'gcc -O2 -Wall main.c -o main',
    runCmd: './main',
    starterCode: `// CloudCompile — C17 Execution Sandbox
// Research Prototype: "Online Compiler as a Cloud Service"

#include <stdio.h>
#include <string.h>

int main(void) {
    printf("CloudCompile: Initializing C sandbox execution...\\n");

    char buffer[256];
    printf("Reading standard input: ");
    if (fgets(buffer, sizeof(buffer), stdin) != NULL) {
        // Strip trailing newline
        buffer[strcspn(buffer, "\\r\\n")] = 0;
        printf("Received input: [%s]\\n", buffer);
    } else {
        printf("No standard input received.\\n");
    }

    // Basic memory and pointer demonstration
    int values[] = { 10, 20, 30, 40, 50 };
    int count = sizeof(values) / sizeof(values[0]);
    int total = 0;
    for (int i = 0; i < count; i++) {
        total += values[i];
    }
    printf("Sum of array elements: %d\\n", total);
    printf("Process exited with code 0.\\n");

    return 0;
}
`,
    sampleStdin: 'Unix C compilation test',
  },
  cpp: {
    id: 'cpp',
    name: 'C++',
    version: 'G++ 13 (C++20)',
    monacoLanguage: 'cpp',
    fileName: 'main.cpp',
    compiler: 'g++ 13.2',
    compileCmd: 'g++ -O2 -std=c++20 -Wall main.cpp -o main',
    runCmd: './main',
    starterCode: `// CloudCompile — C++20 Execution Sandbox
// Research Prototype: "Online Compiler as a Cloud Service"

#include <iostream>
#include <vector>
#include <numeric>
#include <string>

int main() {
    std::cout << "CloudCompile: Initializing C++20 execution sandbox..." << std::endl;

    std::string input_line;
    std::cout << "Awaiting standard input: ";
    if (std::getline(std::cin, input_line) && !input_line.empty()) {
        std::cout << "Input received: '" << input_line << "'" << std::endl;
    } else {
        std::cout << "No input provided. (Use the Stdin panel below)" << std::endl;
    }

    // Modern C++ standard library demonstration
    std::vector<int> numbers = {2, 4, 6, 8, 10, 12};
    long long product = 1;
    for (int n : numbers) {
        product *= n;
    }

    std::cout << "Vector elements count: " << numbers.size() << std::endl;
    std::cout << "Computed product: " << product << std::endl;
    std::cout << "Program finished cleanly." << std::endl;

    return 0;
}
`,
    sampleStdin: 'C++20 Modern STL Input',
  },
}

export const LANGUAGE_LIST = Object.values(SUPPORTED_LANGUAGES)
