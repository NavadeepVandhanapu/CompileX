import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('renders login form with inputs and action buttons', () => {
    const onNavigate = vi.fn()
    const onSuccess = vi.fn()
    render(<LoginPage onNavigate={onNavigate} onSuccess={onSuccess} />)

    expect(screen.getByText('Welcome Back')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/developer or dev@example.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Sign In$/i })).toBeInTheDocument()
  })

  it('navigates to signup when clicking create account link', () => {
    const onNavigate = vi.fn()
    render(<LoginPage onNavigate={onNavigate} onSuccess={vi.fn()} />)

    const signupLink = screen.getByRole('button', { name: /^Create Account$/i })
    fireEvent.click(signupLink)
    expect(onNavigate).toHaveBeenCalledWith('/signup')
  })

  it('navigates to ide when Skip to IDE is clicked', () => {
    const onNavigate = vi.fn()
    render(<LoginPage onNavigate={onNavigate} onSuccess={vi.fn()} />)

    const skipBtn = screen.getByText(/Skip to IDE/i)
    fireEvent.click(skipBtn)
    expect(onNavigate).toHaveBeenCalledWith('/ide')
  })
})
