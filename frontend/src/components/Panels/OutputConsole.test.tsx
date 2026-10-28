import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { OutputConsole } from './OutputConsole'
import type { ExecutionResult } from '../../types'

describe('OutputConsole', () => {
  const sampleResult: ExecutionResult = {
    submissionId: 'sim-1234',
    status: 'ACCEPTED',
    stdout: 'Hello from CloudCompile stdout',
    stderr: '',
    completedAt: '2026-10-28T12:00:00Z',
    isSimulation: true,
    metrics: {
      executionTimeMs: 125,
      memoryUsedBytes: 20971520, // 20 MB
      exitCode: 0,
      sandboxed: false,
    },
  }

  it('renders stdout content under the Stdout tab', () => {
    render(
      <OutputConsole
        result={sampleResult}
        status="ACCEPTED"
        stdoutLogs=""
        stderrLogs=""
        onClear={vi.fn()}
      />
    )
    expect(screen.getByText(/Hello from CloudCompile stdout/i)).toBeInTheDocument()
  })

  it('switches to telemetry tab and displays execution time and memory', () => {
    render(
      <OutputConsole
        result={sampleResult}
        status="ACCEPTED"
        stdoutLogs=""
        stderrLogs=""
        onClear={vi.fn()}
      />
    )

    const telemetryTab = screen.getByRole('button', { name: /telemetry/i })
    fireEvent.click(telemetryTab)

    expect(screen.getByText('125 ms')).toBeInTheDocument()
    expect(screen.getByText('20.00 MB')).toBeInTheDocument()
    expect(screen.getByText('sim-1234')).toBeInTheDocument()
  })

  it('triggers onClear callback when Clear button is clicked', () => {
    const onClear = vi.fn()
    render(
      <OutputConsole
        result={sampleResult}
        status="ACCEPTED"
        stdoutLogs=""
        stderrLogs=""
        onClear={onClear}
      />
    )

    const clearButton = screen.getByLabelText(/clear console/i)
    fireEvent.click(clearButton)
    expect(onClear).toHaveBeenCalled()
  })
})
