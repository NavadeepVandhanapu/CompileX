import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SignupPage } from './SignupPage'

describe('SignupPage', () => {
  it('renders registration fields and controls', () => {
    const onNavigate = vi.fn()
    const onSuccess = vi.fn()
    render(<SignupPage onNavigate={onNavigate} onSuccess={onSuccess} />)

    expect(screen.getByText('Create your account')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/e\.g\. dev_coder/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/dev@example\.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/At least 6 characters/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Re-enter your password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument()
  })

  it('validates password mismatch on submit', async () => {
    render(<SignupPage onNavigate={vi.fn()} onSuccess={vi.fn()} />)

    fireEvent.change(screen.getByPlaceholderText(/e\.g\. dev_coder/i), {
      target: { value: 'alice_dev' }
    })
    fireEvent.change(screen.getByPlaceholderText(/dev@example\.com/i), {
      target: { value: 'alice@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText(/At least 6 characters/i), {
      target: { value: 'secret123' }
    })
    fireEvent.change(screen.getByPlaceholderText(/Re-enter your password/i), {
      target: { value: 'different123' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }))

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
  })

  it('navigates to login when clicking sign in link', () => {
    const onNavigate = vi.fn()
    render(<SignupPage onNavigate={onNavigate} onSuccess={vi.fn()} />)

    const signinLink = screen.getByRole('button', { name: /Sign in/i })
    fireEvent.click(signinLink)
    expect(onNavigate).toHaveBeenCalledWith('/login')
  })
})
