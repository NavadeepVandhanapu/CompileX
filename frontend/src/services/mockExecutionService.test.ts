import { describe, it, expect } from 'vitest'
import { mockExecutionService } from './mockExecutionService'
import type { SubmissionRequest } from '../types'

describe('MockExecutionService', () => {
  it('generates a valid submission ID with sim- prefix', () => {
    const id = mockExecutionService.generateSubmissionId()
    expect(id).toMatch(/^sim-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('successfully evaluates valid Python code with ACCEPTED status', async () => {
    const request: SubmissionRequest = {
      id: mockExecutionService.generateSubmissionId(),
      language: 'python',
      sourceCode: "print('Hello CloudCompile')",
      stdin: 'Sample stdin',
      createdAt: new Date().toISOString(),
    }

    const result = await mockExecutionService.executeSubmission(request)

    expect(result.status).toBe('ACCEPTED')
    expect(result.isSimulation).toBe(true)
    expect(result.stdout).toContain('CloudCompile')
    expect(result.metrics?.exitCode).toBe(0)
    expect(result.metrics?.executionTimeMs).toBeGreaterThan(0)
  })

  it('detects syntax error markers and returns COMPILATION_ERROR with diagnostics', async () => {
    const request: SubmissionRequest = {
      id: mockExecutionService.generateSubmissionId(),
      language: 'java',
      sourceCode: '// error: syntax\npublic class Main { invalid code }',
      stdin: '',
      createdAt: new Date().toISOString(),
    }

    const result = await mockExecutionService.executeSubmission(request)

    expect(result.status).toBe('COMPILATION_ERROR')
    expect(result.compilerOutput).toBeDefined()
    expect(result.compilerOutput).toContain('error')
  })

  it('detects runtime error markers and returns RUNTIME_ERROR', async () => {
    const request: SubmissionRequest = {
      id: mockExecutionService.generateSubmissionId(),
      language: 'python',
      sourceCode: '# error: runtime\nx = 1 / 0',
      stdin: '',
      createdAt: new Date().toISOString(),
    }

    const result = await mockExecutionService.executeSubmission(request)

    expect(result.status).toBe('RUNTIME_ERROR')
    expect(result.stderr).toContain('ZeroDivisionError')
  })

  it('detects timeout markers and returns TIMEOUT status', async () => {
    const request: SubmissionRequest = {
      id: mockExecutionService.generateSubmissionId(),
      language: 'c',
      sourceCode: '// error: timeout\nint main() { while(true); }',
      stdin: '',
      createdAt: new Date().toISOString(),
    }

    const result = await mockExecutionService.executeSubmission(request)

    expect(result.status).toBe('TIMEOUT')
    expect(result.metrics?.exitCode).toBe(124)
    expect(result.stderr).toContain('Time Limit Exceeded')
  })

  it('supports cancellation while running', async () => {
    const id = mockExecutionService.generateSubmissionId()
    const request: SubmissionRequest = {
      id,
      language: 'cpp',
      sourceCode: 'int main() { return 0; }',
      stdin: '',
      createdAt: new Date().toISOString(),
    }

    const promise = mockExecutionService.executeSubmission(request)
    // Cancel immediately while queued/running
    setTimeout(() => {
      mockExecutionService.cancelSubmission(id)
    }, 100)

    const result = await promise
    expect(result.status).toBe('INFRASTRUCTURE_ERROR')
    expect(result.stderr).toContain('cancelled')
  })
})
