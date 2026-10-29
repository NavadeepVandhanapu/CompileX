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
  createdAt?: string
  traceRequested?: boolean
}

export interface ExecutionMetrics {
  executionTimeMs: number
  memoryUsedBytes: number
  exitCode: number
  cpuTimeMs?: number
  sandboxed: boolean
}

export interface VariableSnapshot {
  name: string
  value: string
  type?: string
}

export interface StackFrame {
  functionName: string
  lineNumber: number
  fileName?: string
}

export interface TraceStep {
  stepNumber: number
  lineNumber: number
  event: string
  functionName?: string
  variables: VariableSnapshot[]
  callStack?: StackFrame[]
  output?: string
}

export interface ExecutionTrace {
  submissionId: string
  language: string
  totalSteps: number
  isTruncated: boolean
  steps: TraceStep[]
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
  trace?: ExecutionTrace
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

export type ConsoleTab = 'output' | 'error' | 'compiler' | 'metrics' | 'visualization' | 'trace'

// --- DSA Visualization Types ---
export type DsaAlgorithmType = 'BUBBLE_SORT' | 'SELECTION_SORT' | 'INSERTION_SORT' | 'BINARY_SEARCH'

export type DsaEventType = 'COMPARE' | 'SWAP' | 'VISIT' | 'FOUND' | 'NOT_FOUND' | 'SORTED' | 'RESET'

export interface DsaStep {
  stepNumber: number
  array: number[]
  eventType: DsaEventType
  indices: number[]
  description: string
  searchRange?: [number, number]
  target?: number
  foundIndex?: number
}

// --- Auth & User Types ---
export interface User {
  id: string
  username: string
  email: string
  createdAt?: string
}

export interface AuthResponse {
  token: string
  userId?: string
  username?: string
  email?: string
  user: User
}

export interface SavedProgram {
  id: string
  title: string
  description?: string
  language: string
  sourceCode: string
  createdAt: string
  updatedAt: string
}
