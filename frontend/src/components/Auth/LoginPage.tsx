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
    <div className="min-h-screen w-full bg-[#0a0d14] text-slate-100 flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none">
      {/* Top Simple Header */}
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

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#0c1017] border border-slate-800/80 rounded-xl shadow-2xl p-7">
          <div className="mb-6 text-center">
            <h1 className="text-xl font-bold text-white mb-1.5">Welcome Back</h1>
            <p className="text-xs text-slate-400">
              Sign in to your CloudCompile account to access saved programs and execution history.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs p-3 rounded-lg mb-5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Username or Email</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  placeholder="developer or dev@example.com"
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
                  placeholder="••••••••"
                  className="w-full bg-[#10141e] border border-slate-800 rounded-lg pl-9 pr-10 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-lg flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400">
            <span>Don't have an account? </span>
            <button
              onClick={() => onNavigate('/signup')}
              className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="h-12 flex items-center justify-center text-[11px] text-slate-600 font-mono border-t border-slate-800/60">
        CloudCompile — Online Compiler & Visual Learning Platform
      </footer>
    </div>
  )
}
