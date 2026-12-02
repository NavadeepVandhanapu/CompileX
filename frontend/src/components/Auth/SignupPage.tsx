import React, { useState } from 'react'
import { Terminal, Lock, User, Mail, Eye, EyeOff, AlertCircle, Loader2, ArrowRight } from 'lucide-react'
import { AuthService } from '../../services/authService'
import type { User as UserType } from '../../types'

interface SignupPageProps {
  onSuccess: (user: UserType) => void
  onNavigate: (route: string) => void
}

export const SignupPage: React.FC<SignupPageProps> = ({ onSuccess, onNavigate }) => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    // Frontend validations
    if (trimmedUsername.length < 3 || trimmedUsername.length > 32) {
      setError('Username must be between 3 and 32 characters')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setIsLoading(true)

    try {
      const auth = await AuthService.register(trimmedUsername, trimmedEmail, password)
      onSuccess(auth.user)
      onNavigate('/ide')
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Registration failed. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#0D1117] text-[#E6EDF3] flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none font-sans">
      {/* Top Header */}
      <header className="h-14 px-6 flex items-center justify-between border-b border-[#30363D] bg-[#161B22]">
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 text-[#E6EDF3] hover:text-white cursor-pointer"
        >
          <div className="w-6 h-6 rounded bg-[#21262D] border border-[#30363D] flex items-center justify-center text-[#2F81F7]">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight">CloudCompile</span>
        </button>

        <button
          onClick={() => onNavigate('/ide')}
          className="text-xs text-[#9DA7B3] hover:text-[#E6EDF3] transition-colors flex items-center gap-1 cursor-pointer font-mono"
        >
          <span>Skip to IDE</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Main Registration Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#161B22] border border-[#30363D] rounded-md p-6 my-4">
          <div className="mb-5 text-center">
            <h1 className="text-lg font-semibold text-[#E6EDF3] mb-1">Create your account</h1>
            <p className="text-xs text-[#9DA7B3]">
              Join CloudCompile to save code snippets and retain execution history.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-[#2D1B1F] border border-[#F85149]/40 text-[#F85149] text-xs p-2.5 rounded mb-4">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#F85149] mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block text-[#E6EDF3] font-medium mb-1">Username</label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. dev_coder"
                  minLength={3}
                  maxLength={32}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-3 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#E6EDF3] font-medium mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dev@example.com"
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-3 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#E6EDF3] font-medium mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  minLength={6}
                  maxLength={64}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-9 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-[#9DA7B3] hover:text-[#E6EDF3] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[#E6EDF3] font-medium mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-9 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2.5 top-2.5 text-[#9DA7B3] hover:text-[#E6EDF3] transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2 px-3 bg-[#2F81F7] hover:bg-[#388BFD] active:bg-[#1F6FEB] disabled:opacity-50 text-white font-medium rounded text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-5 pt-4 border-t border-[#30363D] text-center text-xs text-[#9DA7B3]">
            <span>Already have an account? </span>
            <button
              onClick={() => onNavigate('/login')}
              className="text-[#2F81F7] hover:underline font-medium cursor-pointer"
            >
              Sign in
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-10 border-t border-[#30363D] px-6 flex items-center justify-between text-[11px] text-[#9DA7B3] bg-[#161B22] font-mono">
        <span>CloudCompile Sandbox Platform</span>
        <button onClick={() => onNavigate('/')} className="hover:text-[#E6EDF3] cursor-pointer">
          Home
        </button>
      </footer>
    </div>
  )
}
