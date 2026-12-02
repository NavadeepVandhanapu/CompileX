import React, { useState } from 'react'
import { Terminal, Lock, User, Eye, EyeOff, AlertCircle, Loader2, ArrowRight } from 'lucide-react'
import { AuthService } from '../../services/authService'
import type { User as UserType } from '../../types'

interface LoginPageProps {
  onSuccess: (user: UserType) => void
  onNavigate: (route: string) => void
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onNavigate }) => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const auth = await AuthService.login(usernameOrEmail.trim(), password)
      onSuccess(auth.user)
      onNavigate('/ide')
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Authentication request failed')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#0D1117] text-[#E6EDF3] flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none font-sans">
      {/* Top Simple Header */}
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

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#161B22] border border-[#30363D] rounded-md p-6">
          <div className="mb-5 text-center">
            <h1 className="text-lg font-semibold text-[#E6EDF3] mb-1">Welcome Back</h1>
            <p className="text-xs text-[#9DA7B3]">
              Sign in to your account to access your saved programs and execution history.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-[#2D1B1F] border border-[#F85149]/40 text-[#F85149] text-xs p-2.5 rounded mb-4">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#F85149] mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-[#E6EDF3] font-medium mb-1">Username or Email</label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
                <input
                  type="text"
                  required
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  placeholder="developer or dev@example.com"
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
                  placeholder="••••••••"
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-9 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-[#9DA7B3] hover:text-[#E6EDF3] transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2 px-3 bg-[#2F81F7] hover:bg-[#388BFD] active:bg-[#1F6FEB] disabled:opacity-50 text-white font-medium rounded text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#30363D] text-center text-xs text-[#9DA7B3]">
            <span>Don't have an account? </span>
            <button
              onClick={() => onNavigate('/signup')}
              className="text-[#2F81F7] hover:underline font-medium cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="h-10 border-t border-[#30363D] px-6 flex items-center justify-between text-[11px] text-[#9DA7B3] bg-[#161B22] font-mono">
        <span>CloudCompile Sandbox Platform</span>
        <button onClick={() => onNavigate('/')} className="hover:text-[#E6EDF3] cursor-pointer">
          Home
        </button>
      </footer>
    </div>
  )
}
