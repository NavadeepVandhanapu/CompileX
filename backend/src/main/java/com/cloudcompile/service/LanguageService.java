package com.cloudcompile.service;

import com.cloudcompile.dto.LanguageDto;
import com.cloudcompile.model.Language;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class LanguageService {

    public List<LanguageDto> getSupportedLanguages() {
        return Arrays.stream(Language.values())
                .map(this::toDto)
                .toList();
    }

    public LanguageDto getLanguageById(String id) {
        Language language = Language.fromString(id);
        return toDto(language);
    }

    private LanguageDto toDto(Language lang) {
        String starterCode = switch (lang) {
            case JAVA -> """
                    // CloudCompile — Java 23 Execution Sandbox
                    import java.util.Scanner;

                    public class Main {
                        public static void main(String[] args) {
                            System.out.println("CloudCompile: Initializing Java execution sandbox...");
                            Scanner scanner = new Scanner(System.in);
                            if (scanner.hasNextLine()) {
                                System.out.println("Hello, " + scanner.nextLine() + "!");
                            }
                        }
                    }
                    """;
            case PYTHON -> """
                    # CloudCompile — Python 3.12 Execution Sandbox
                    import sys

                    def main():
                        print("CloudCompile: Initializing Python execution sandbox...")
                        line = sys.stdin.readline().strip()
                        if line:
                            print(f"Stdin received: {line}")

                    if __name__ == "__main__":
                        main()
                    """;
            case C -> """
                    // CloudCompile — C17 Execution Sandbox
                    #include <stdio.h>

                    int main(void) {
                        printf("CloudCompile: Initializing C execution sandbox...\\n");
                        return 0;
                    }
                    """;
            case CPP -> """
                    // CloudCompile — C++20 Execution Sandbox
                    #include <iostream>

                    int main() {
                        std::cout << "CloudCompile: Initializing C++20 execution sandbox..." << std::endl;
                        return 0;
                    }
                    """;
        };

        String sampleStdin = switch (lang) {
            case JAVA -> "Ada Lovelace";
            case PYTHON -> "Python input sample";
            case C -> "C sample input";
            case CPP -> "C++ sample input";
        };

        return new LanguageDto(
                lang.getId(),
                lang.getDisplayName(),
                lang.getVersion(),
                lang.getCompiler(),
                lang.getCompileCmd(),
                lang.getRunCmd(),
                lang.getFileName(),
                starterCode,
                sampleStdin,
                true
        );
    }
}
