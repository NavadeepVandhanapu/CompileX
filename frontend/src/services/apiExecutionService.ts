import { Client } from '@stomp/stompjs'
import type { ExecutionResult, SubmissionRequest, SubmissionStatus } from '../types'
import { AuthService } from './authService'

export interface StreamUpdate {
  submissionId: string
  status: SubmissionStatus
  stdoutChunk?: string
  executionTimeMs?: number
  exitCode?: number
}

export class ApiExecutionService {
  private static baseUrl = '/api/v1/submissions'

  /**
   * Submits code to the real backend execution API and tracks results via WebSocket
   * with automatic bounded polling fallback.
   */
  public static async execute(
    request: SubmissionRequest,
    onStatusChange?: (status: SubmissionStatus) => void,
    onOutputChunk?: (chunk: string) => void
  ): Promise<ExecutionResult> {
    // 1. Submit to POST /api/v1/submissions
    onStatusChange?.('QUEUED')

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...AuthService.getAuthHeader(),
      },
      body: JSON.stringify({
        language: request.language.toUpperCase(),
        sourceCode: request.sourceCode,
        stdin: request.stdin || '',
        traceRequested: !!request.traceRequested,
      }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.message || `Failed to submit code (${response.status})`)
    }

    const initial = await response.json()
    const submissionId = initial.id

    // 2. Track execution using WebSocket with fallback
    return new Promise((resolve, reject) => {
      let isResolved = false
      let stompClient: Client | null = null

      const finalize = (result: ExecutionResult) => {
        if (!isResolved) {
          isResolved = true
          if (stompClient) {
            try {
              stompClient.deactivate()
            } catch {
              // Ignore cleanup error
            }
          }
          resolve(result)
        }
      }

      // Try WebSocket connection
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        const wsUrl = `${protocol}//${window.location.host}/ws`

        stompClient = new Client({
          brokerURL: wsUrl,
          reconnectDelay: 0, // Fallback to polling if connection drops
          onConnect: () => {
            stompClient?.subscribe(`/topic/submissions/${submissionId}`, (message) => {
              try {
                const event: StreamUpdate = JSON.parse(message.body)
                if (event.status) {
                  onStatusChange?.(event.status)
                }
                if (event.stdoutChunk) {
                  onOutputChunk?.(event.stdoutChunk)
                }

                // If terminal status reached via WS, fetch full result details
                if (
                  event.status === 'ACCEPTED' ||
                  event.status === 'COMPILATION_ERROR' ||
                  event.status === 'RUNTIME_ERROR' ||
                  event.status === 'TIMEOUT' ||
                  event.status === 'RESOURCE_LIMIT_EXCEEDED' ||
                  event.status === 'INFRASTRUCTURE_ERROR'
                ) {
                  this.fetchSubmission(submissionId).then(finalize).catch(() => {
                    // Fallback to minimal result from event
                    finalize({
                      submissionId,
                      status: event.status,
                      stdout: event.stdoutChunk || '',
                      stderr: '',
                      metrics: {
                        executionTimeMs: event.executionTimeMs || 0,
                        memoryUsedBytes: 0,
                        exitCode: event.exitCode || 0,
                        sandboxed: true,
                      },
                      completedAt: new Date().toISOString(),
                      isSimulation: false,
                    })
                  })
                }
              } catch (e) {
                console.warn('Failed to parse WebSocket message', e)
              }
            })
          },
          onStompError: () => {
            // Silently fallback to polling
            startPolling()
          },
          onWebSocketClose: () => {
            if (!isResolved) {
              startPolling()
            }
          },
        })

        stompClient.activate()
      } catch {
        startPolling()
      }

      // 3. Bounded polling fallback (check every 1s, max 30s)
      let pollCount = 0
      const maxPolls = 30
      let pollingInterval: ReturnType<typeof setInterval> | null = null

      function startPolling() {
        if (pollingInterval || isResolved) return
        pollingInterval = setInterval(async () => {
          if (isResolved) {
            if (pollingInterval) clearInterval(pollingInterval)
            return
          }

          pollCount++
          try {
            const sub = await ApiExecutionService.fetchSubmission(submissionId)
            onStatusChange?.(sub.status)

            if (
              sub.status === 'ACCEPTED' ||
              sub.status === 'COMPILATION_ERROR' ||
              sub.status === 'RUNTIME_ERROR' ||
              sub.status === 'TIMEOUT' ||
              sub.status === 'RESOURCE_LIMIT_EXCEEDED' ||
              sub.status === 'INFRASTRUCTURE_ERROR'
            ) {
              if (pollingInterval) clearInterval(pollingInterval)
              finalize(sub)
            } else if (pollCount >= maxPolls) {
              if (pollingInterval) clearInterval(pollingInterval)
              finalize({
                submissionId,
                status: 'TIMEOUT',
                stdout: '',
                stderr: 'Execution tracking timed out waiting for backend worker.',
                completedAt: new Date().toISOString(),
                isSimulation: false,
              })
            }
          } catch (err) {
            if (pollCount >= maxPolls) {
              if (pollingInterval) clearInterval(pollingInterval)
              reject(err)
            }
          }
        }, 1000)
      }

      // Start safety polling fallback after 3 seconds if WS hasn't resolved
      setTimeout(() => {
        if (!isResolved) {
          startPolling()
        }
      }, 3000)
    })
  }

  public static async fetchSubmission(submissionId: string): Promise<ExecutionResult> {
    const res = await fetch(`${this.baseUrl}/${submissionId}`, {
      headers: {
        'Content-Type': 'application/json',
        ...AuthService.getAuthHeader(),
      },
    })

    if (!res.ok) {
      throw new Error(`Failed to fetch submission details (${res.status})`)
    }

    const data = await res.json()
    const result = data.result

    return {
      submissionId: data.id,
      status: data.status,
      stdout: result?.stdout || '',
      stderr: result?.stderr || '',
      compilerOutput: result?.compilerOutput || undefined,
      metrics: result?.metrics
        ? {
            executionTimeMs: result.metrics.executionTimeMs,
            memoryUsedBytes: result.metrics.memoryUsedBytes,
            exitCode: result.metrics.exitCode,
            sandboxed: result.metrics.sandboxed,
          }
        : undefined,
      completedAt: result?.completedAt || new Date().toISOString(),
      isSimulation: result?.isSimulation ?? false,
      message: result?.message,
    }
  }
}
