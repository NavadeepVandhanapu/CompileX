export type LanguageId = 'java' | 'python' | 'c' | 'cpp'

export type SubmissionStatus =
  | 'QUEUED'
  | 'RUNNING'
  | 'ACCEPTED'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIMEOUT'
  | 'RESOURCE_LIMIT_EXCEEDED'
  | 'INFRASTRUCTURE_ERROR'

export interface LanguageConfig {
  id: LanguageId
  name: string
  version: string
  monacoLanguage: string
  fileName: string
  compiler: string
  compileCmd?: string
  runCmd: string
  starterCode: string
  sampleStdin?: string
}

export interface ResourceLimits {
  timeoutSeconds: number
  memoryMb: number
  maxOutputBytes: number
}

export interface SubmissionRequest {
  id: string
  language: LanguageId
  sourceCode: string
  stdin: string
  limits?: ResourceLimits
  createdAt: string
}

export interface ExecutionMetrics {
  executionTimeMs: number
  memoryUsedBytes: number
  exitCode: number
  cpuTimeMs?: number
  sandboxed: boolean
}

export interface ExecutionResult {
  submissionId: string
  status: SubmissionStatus
  stdout: string
  stderr: string
  compilerOutput?: string
  metrics?: ExecutionMetrics
  completedAt: string
  isSimulation: boolean
  message?: string
}

export interface SubmissionHistoryItem {
  id: string
  language: LanguageId
  languageName: string
  status: SubmissionStatus
  sourceCode: string
  stdin: string
  stdout: string
  stderr: string
  compilerOutput?: string
  executionTimeMs?: number
  timestamp: string
}

export type ConsoleTab = 'output' | 'error' | 'compiler' | 'metrics' | 'visualization'
