import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ActionToolbar } from './ActionToolbar'

describe('ActionToolbar', () => {
  const defaultProps = {
    selectedLanguage: 'java' as const,
    onSelectLanguage: vi.fn(),
    onRun: vi.fn(),
    onStop: vi.fn(),
    onResetCode: vi.fn(),
    onClearConsole: vi.fn(),
    onToggleStdin: vi.fn(),
    isStdinOpen: true,
    status: null,
    isRunning: false,
  }

  it('renders language selector with Java, Python, C, C++', () => {
    render(<ActionToolbar {...defaultProps} />)
    const select = screen.getByLabelText(/select programming language/i)
    expect(select).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /java/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /python/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /^c /i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /c\+\+/i })).toBeInTheDocument()
  })

  it('calls onSelectLanguage when language selection changes', () => {
    const onSelectLanguage = vi.fn()
    render(<ActionToolbar {...defaultProps} onSelectLanguage={onSelectLanguage} />)
    const select = screen.getByLabelText(/select programming language/i)
    fireEvent.change(select, { target: { value: 'python' } })
    expect(onSelectLanguage).toHaveBeenCalledWith('python')
  })

  it('disables Stop button when isRunning is false', () => {
    render(<ActionToolbar {...defaultProps} isRunning={false} />)
    const stopButton = screen.getByLabelText(/stop execution/i)
    expect(stopButton).toBeDisabled()
  })

  it('enables Stop button when isRunning is true and triggers onStop', () => {
    const onStop = vi.fn()
    render(<ActionToolbar {...defaultProps} isRunning={true} onStop={onStop} />)
    const stopButton = screen.getByLabelText(/stop execution/i)
    expect(stopButton).toBeEnabled()
    fireEvent.click(stopButton)
    expect(onStop).toHaveBeenCalled()
  })

  it('triggers onRun when Run button is clicked', () => {
    const onRun = vi.fn()
    render(<ActionToolbar {...defaultProps} onRun={onRun} />)
    const runButton = screen.getByLabelText(/run code/i)
    fireEvent.click(runButton)
    expect(onRun).toHaveBeenCalled()
  })
})
