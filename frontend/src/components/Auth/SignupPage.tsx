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
    <div className="min-h-screen w-full bg-[#0a0d14] text-slate-100 flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none">
      {/* Top Header */}
      <header className="h-14 px-6 flex items-center justify-between border-b border-slate-800/80 bg-[#0c1017]">
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity cursor-pointer"
        >
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-xs border border-indigo-400/30">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight">CloudCompile</span>
        </button>

        <button
          onClick={() => onNavigate('/ide')}
          className="text-xs text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <span>Skip to IDE</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Main Registration Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#0c1017] border border-slate-800/80 rounded-xl shadow-2xl p-7 my-4">
          <div className="mb-6 text-center">
            <h1 className="text-xl font-bold text-white mb-1.5">Create your account</h1>
            <p className="text-xs text-slate-400">
              Join CloudCompile to save code snippets, trace executions, and access your history anywhere.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs p-3 rounded-lg mb-5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. dev_coder"
                  minLength={3}
                  maxLength={32}
                  className="w-full bg-[#10141e] border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">3–32 characters, letters, numbers, underscores</p>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dev@example.com"
                  className="w-full bg-[#10141e] border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  minLength={6}
                  maxLength={64}
                  className="w-full bg-[#10141e] border border-slate-800 rounded-lg pl-9 pr-10 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full bg-[#10141e] border border-slate-800 rounded-lg pl-9 pr-10 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{' '}
              <button
                onClick={() => onNavigate('/login')}
                className="text-indigo-400 hover:text-indigo-300 font-medium underline-offset-2 hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="h-12 border-t border-slate-800/60 px-6 flex items-center justify-between text-[11px] text-slate-500 bg-[#0c1017]">
        <span>© {new Date().getFullYear()} CloudCompile. Real sandbox execution engine.</span>
        <div className="flex gap-4">
          <button onClick={() => onNavigate('/')} className="hover:text-slate-400 cursor-pointer">
            Home
          </button>
          <button onClick={() => onNavigate('/ide')} className="hover:text-slate-400 cursor-pointer">
            Code Studio
          </button>
        </div>
      </footer>
    </div>
  )
}
