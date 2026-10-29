import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LandingPage } from './LandingPage'

describe('LandingPage', () => {
  it('renders hero title and supporting text', () => {
    const onNavigate = vi.fn()
    render(<LandingPage user={null} onNavigate={onNavigate} />)

    expect(screen.getByText(/Write Code\./i)).toBeInTheDocument()
    expect(screen.getByText(/See It Run\./i)).toBeInTheDocument()
    expect(screen.getByText(/Understand Why\./i)).toBeInTheDocument()
    expect(
      screen.getByText(/An online coding workspace to compile programs/i)
    ).toBeInTheDocument()
  })

  it('navigates to /ide when Start Coding Free is clicked', () => {
    const onNavigate = vi.fn()
    render(<LandingPage user={null} onNavigate={onNavigate} />)

    const startBtn = screen.getByText(/Start Coding Free/i)
    fireEvent.click(startBtn)
    expect(onNavigate).toHaveBeenCalledWith('/ide')
  })

  it('renders all core feature items', () => {
    render(<LandingPage user={null} onNavigate={vi.fn()} />)

    expect(screen.getByText('Online Code Compiler')).toBeInTheDocument()
    expect(screen.getByText('Secure Container Sandboxing')).toBeInTheDocument()
    expect(screen.getAllByText('DSA Visualizer').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Execution Tracing').length).toBeGreaterThan(0)
    expect(screen.getByText('Groq AI Code Explainer')).toBeInTheDocument()
    expect(screen.getByText('Saved Programs & History')).toBeInTheDocument()
  })

  it('renders authenticated user bar when user is logged in', () => {
    const mockUser = { id: 'u-1', username: 'alice', email: 'alice@example.com' }
    const onLogout = vi.fn()
    render(<LandingPage user={mockUser} onNavigate={vi.fn()} onLogout={onLogout} />)

    expect(screen.getByText('alice')).toBeInTheDocument()
    const logoutBtn = screen.getByText('Logout')
    fireEvent.click(logoutBtn)
    expect(onLogout).toHaveBeenCalled()
  })
})
