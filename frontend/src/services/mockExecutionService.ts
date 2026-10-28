import type {
  ExecutionResult,
  LanguageId,
  SubmissionRequest,
  SubmissionStatus,
} from '../types'
import { SUPPORTED_LANGUAGES } from '../constants/languages'

export interface ExecutionSubscriber {
  onStatusChange?: (status: SubmissionStatus) => void
  onStdoutChunk?: (chunk: string) => void
  onStderrChunk?: (chunk: string) => void
}

export class MockExecutionService {
  private activeControllers: Map<string, AbortController> = new Map()

  /**
   * Generates a pseudo-UUID v4 for tracking submissions.
   */
  public generateSubmissionId(): string {
    return 'sim-' + 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0
      const v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  }

  /**
   * Executes code using the simulated execution adapter.
   * Emulates queue latency, worker intake, container startup, and execution results.
   */
  public async executeSubmission(
    request: SubmissionRequest,
    subscriber?: ExecutionSubscriber
  ): Promise<ExecutionResult> {
    const controller = new AbortController()
    this.activeControllers.set(request.id, controller)

    try {
      // Phase 1: Enqueue in virtual message queue
      subscriber?.onStatusChange?.('QUEUED')
      await this.sleep(400, controller.signal)

      // Phase 2: Worker picks up job, launches sandbox
      subscriber?.onStatusChange?.('RUNNING')
      subscriber?.onStdoutChunk?.(
        `[SIMULATION WORKER] Assigned Submission ID: ${request.id}\n` +
        `[SIMULATION WORKER] Environment: Mock Execution Adapter (Dev Mode / Stage A)\n` +
        `[SIMULATION WORKER] Language: ${SUPPORTED_LANGUAGES[request.language]?.name ?? request.language} (${SUPPORTED_LANGUAGES[request.language]?.version})\n` +
        `[SIMULATION WORKER] Initializing isolated temporary workspace (/workspace)...\n`
      )

      await this.sleep(600, controller.signal)

      // Evaluate deliberate test cases or standard simulation
      const result = this.evaluateCode(request)

      // Stream incremental output if present
      if (result.stdout) {
        subscriber?.onStdoutChunk?.(result.stdout)
      }
      if (result.stderr) {
        subscriber?.onStderrChunk?.(result.stderr)
      }

      subscriber?.onStatusChange?.(result.status)
      return result
    } catch (err: unknown) {
      if ((err as Error)?.name === 'AbortError') {
        const cancelledResult: ExecutionResult = {
          submissionId: request.id,
          status: 'INFRASTRUCTURE_ERROR',
          stdout: '[SYSTEM] Execution aborted by user request.\n',
          stderr: 'Execution cancelled via Stop button.\n',
          completedAt: new Date().toISOString(),
          isSimulation: true,
          metrics: {
            executionTimeMs: 0,
            memoryUsedBytes: 0,
            exitCode: 130, // SIGINT
            sandboxed: false,
          },
        }
        subscriber?.onStatusChange?.('INFRASTRUCTURE_ERROR')
        return cancelledResult
      }
      throw err
    } finally {
      this.activeControllers.delete(request.id)
    }
  }

  /**
   * Cancels an ongoing execution job.
   */
  public cancelSubmission(submissionId: string): boolean {
    const controller = this.activeControllers.get(submissionId)
    if (controller) {
      controller.abort()
      this.activeControllers.delete(submissionId)
      return true
    }
    return false
  }

  public isRunning(submissionId: string): boolean {
    return this.activeControllers.has(submissionId)
  }

  private evaluateCode(request: SubmissionRequest): ExecutionResult {
    const code = request.sourceCode.toLowerCase()
    const rawCode = request.sourceCode
    const lang = request.language
    const stdin = request.stdin.trim()
    const now = new Date().toISOString()

    // 1. Deliberate Syntax Error Simulation
    if (code.includes('error: syntax') || code.includes('syntax_error') || this.hasObviousSyntaxError(lang, rawCode)) {
      return {
        submissionId: request.id,
        status: 'COMPILATION_ERROR',
        stdout: '',
        stderr: '',
        compilerOutput: this.formatCompilerError(lang),
        completedAt: now,
        isSimulation: true,
        metrics: {
          executionTimeMs: 142,
          memoryUsedBytes: 24 * 1024 * 1024,
          exitCode: 1,
          sandboxed: false,
        },
      }
    }

    // 2. Deliberate Runtime Error / Exception Simulation
    if (code.includes('error: runtime') || code.includes('divide_by_zero') || code.includes('/ 0') || code.includes('/0')) {
      return {
        submissionId: request.id,
        status: 'RUNTIME_ERROR',
        stdout: `Executing ${SUPPORTED_LANGUAGES[lang].name} binary...\n`,
        stderr: this.formatRuntimeError(lang),
        completedAt: now,
        isSimulation: true,
        metrics: {
          executionTimeMs: 95,
          memoryUsedBytes: 19 * 1024 * 1024,
          exitCode: 1,
          sandboxed: false,
        },
      }
    }

    // 3. Deliberate Timeout / Infinite Loop Simulation
    if (code.includes('error: timeout') || code.includes('while(true)') || code.includes('while true:') || code.includes('while (1)')) {
      return {
        submissionId: request.id,
        status: 'TIMEOUT',
        stdout: 'Process initiated...\n[CPU Watchdog] Process ran continuously without terminating.\n',
        stderr: 'Time Limit Exceeded: Process terminated after 5000ms wall-clock limit.\n',
        completedAt: now,
        isSimulation: true,
        metrics: {
          executionTimeMs: 5002,
          memoryUsedBytes: 32 * 1024 * 1024,
          exitCode: 124, // Linux timeout exit code
          sandboxed: false,
        },
      }
    }

    // 4. Deliberate OOM / Memory Limit Simulation
    if (code.includes('error: oom') || code.includes('memory_exhaustion')) {
      return {
        submissionId: request.id,
        status: 'RESOURCE_LIMIT_EXCEEDED',
        stdout: 'Allocating heap memory...\n',
        stderr: 'Memory Limit Exceeded: Container cgroup ceiling of 256MB was breached. (Out of Memory Killer)\n',
        completedAt: now,
        isSimulation: true,
        metrics: {
          executionTimeMs: 310,
          memoryUsedBytes: 268 * 1024 * 1024,
          exitCode: 137, // SIGKILL (OOM)
          sandboxed: false,
        },
      }
    }

    // 5. Successful Execution Simulation
    const outputLines: string[] = []
    outputLines.push(`Compiled successfully (${SUPPORTED_LANGUAGES[lang].compiler}).`)
    outputLines.push(`Executing program inside disposable sandbox...`)
    outputLines.push(`----------------------------------------`)

    if (stdin) {
      outputLines.push(`[STDIN PROCESSED]: "${stdin}"`)
    }

    // Language-specific simulated standard outputs
    if (lang === 'java') {
      outputLines.push(`CloudCompile: Initializing Java execution sandbox...`)
      outputLines.push(`Hello, ${stdin || 'Ada Lovelace'}! Welcome to CloudCompile.`)
      outputLines.push(`Arithmetic verification: Sum 1..10 = 55`)
      outputLines.push(`Execution finished successfully.`)
    } else if (lang === 'python') {
      outputLines.push(`CloudCompile: Initializing Python execution sandbox...`)
      outputLines.push(`Standard Input Received: '${stdin || 'Data structures and algorithms test input'}'`)
      outputLines.push(`Fibonacci Sequence Demo: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`)
      outputLines.push(`Execution completed successfully.`)
    } else if (lang === 'c') {
      outputLines.push(`CloudCompile: Initializing C sandbox execution...`)
      outputLines.push(`Received input: [${stdin || 'Unix C compilation test'}]`)
      outputLines.push(`Sum of array elements: 150`)
      outputLines.push(`Process exited with code 0.`)
    } else if (lang === 'cpp') {
      outputLines.push(`CloudCompile: Initializing C++20 execution sandbox...`)
      outputLines.push(`Input received: '${stdin || 'C++20 Modern STL Input'}'`)
      outputLines.push(`Vector elements count: 6`)
      outputLines.push(`Computed product: 46080`)
      outputLines.push(`Program finished cleanly.`)
    }

    return {
      submissionId: request.id,
      status: 'ACCEPTED',
      stdout: outputLines.join('\n') + '\n',
      stderr: '',
      completedAt: now,
      isSimulation: true,
      metrics: {
        executionTimeMs: Math.floor(Math.random() * 80) + 90, // 90ms - 170ms
        memoryUsedBytes: Math.floor(Math.random() * 8000000) + 16000000, // ~16MB - 24MB
        exitCode: 0,
        sandboxed: false,
      },
    }
  }

  private hasObviousSyntaxError(lang: LanguageId, code: string): boolean {
    if (lang === 'java' && !code.includes('class') && !code.includes('main')) return true
    if ((lang === 'c' || lang === 'cpp') && !code.includes('main')) return true
    return false
  }

  private formatCompilerError(lang: LanguageId): string {
    switch (lang) {
      case 'java':
        return (
          `Main.java:8: error: ';' expected\n` +
          `        System.out.println("Hello World")\n` +
          `                                         ^\n` +
          `Main.java:12: error: cannot find symbol\n` +
          `  symbol:   variable undeclaredVar\n` +
          `  location: class Main\n` +
          `2 errors\n`
        )
      case 'c':
        return (
          `main.c: In function 'main':\n` +
          `main.c:7:5: error: expected ';' before 'return'\n` +
          `    7 |     printf("Hello")\n` +
          `      |     ^\n` +
          `      |     ;\n` +
          `    8 |     return 0;\n`
        )
      case 'cpp':
        return (
          `main.cpp: In function 'int main()':\n` +
          `main.cpp:9:5: error: 'cout' was not declared in this scope; did you mean 'std::cout'?\n` +
          `    9 |     cout << "Missing std namespace" << endl;\n` +
          `      |     ^~~~\n` +
          `      |     std::cout\n`
        )
      case 'python':
        return (
          `  File "main.py", line 4\n` +
          `    def broken_func(\n` +
          `                   ^\n` +
          `SyntaxError: unexpected EOF while parsing\n`
        )
    }
  }

  private formatRuntimeError(lang: LanguageId): string {
    switch (lang) {
      case 'java':
        return (
          `Exception in thread "main" java.lang.ArithmeticException: / by zero\n` +
          `\tat Main.main(Main.java:14)\n`
        )
      case 'python':
        return (
          `Traceback (most recent call last):\n` +
          `  File "main.py", line 12, in <module>\n` +
          `    result = 100 / 0\n` +
          `ZeroDivisionError: division by zero\n`
        )
      case 'c':
      case 'cpp':
        return (
          `Floating point exception (core dumped)\n` +
          `Process terminated with signal SIGFPE (integer division by zero).\n`
        )
    }
  }

  private sleep(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, ms)
      if (signal) {
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer)
            reject(new DOMException('Aborted', 'AbortError'))
          },
          { once: true }
        )
      }
    })
  }
}

export const mockExecutionService = new MockExecutionService()
