import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('renders Idle when status is null', () => {
    render(<StatusBadge status={null} />)
    expect(screen.getByTestId('status-badge-idle')).toBeInTheDocument()
    expect(screen.getByText('Idle')).toBeInTheDocument()
  })

  it('renders Queued badge', () => {
    render(<StatusBadge status="QUEUED" />)
    expect(screen.getByTestId('status-badge-queued')).toBeInTheDocument()
    expect(screen.getByText('Queued')).toBeInTheDocument()
  })

  it('renders Running badge', () => {
    render(<StatusBadge status="RUNNING" />)
    expect(screen.getByTestId('status-badge-running')).toBeInTheDocument()
    expect(screen.getByText('Running')).toBeInTheDocument()
  })

  it('renders Accepted badge', () => {
    render(<StatusBadge status="ACCEPTED" />)
    expect(screen.getByTestId('status-badge-accepted')).toBeInTheDocument()
    expect(screen.getByText('Accepted (0)')).toBeInTheDocument()
  })

  it('renders Compilation Error badge', () => {
    render(<StatusBadge status="COMPILATION_ERROR" />)
    expect(screen.getByTestId('status-badge-compilation-error')).toBeInTheDocument()
    expect(screen.getByText('Compilation Error')).toBeInTheDocument()
  })

  it('renders Runtime Error badge', () => {
    render(<StatusBadge status="RUNTIME_ERROR" />)
    expect(screen.getByTestId('status-badge-runtime-error')).toBeInTheDocument()
    expect(screen.getByText('Runtime Error')).toBeInTheDocument()
  })

  it('renders Timeout badge', () => {
    render(<StatusBadge status="TIMEOUT" />)
    expect(screen.getByTestId('status-badge-timeout')).toBeInTheDocument()
    expect(screen.getByText('Time Limit Exceeded')).toBeInTheDocument()
  })

  it('renders Resource Limit badge', () => {
    render(<StatusBadge status="RESOURCE_LIMIT_EXCEEDED" />)
    expect(screen.getByTestId('status-badge-resource-limit')).toBeInTheDocument()
    expect(screen.getByText('Resource Limit Exceeded')).toBeInTheDocument()
  })

  it('renders Infrastructure Error badge', () => {
    render(<StatusBadge status="INFRASTRUCTURE_ERROR" />)
    expect(screen.getByTestId('status-badge-infrastructure-error')).toBeInTheDocument()
    expect(screen.getByText('Infrastructure / Aborted')).toBeInTheDocument()
  })
})
