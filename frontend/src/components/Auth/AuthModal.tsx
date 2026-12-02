import React, { useState } from 'react'
import { X, Lock, Mail, User, AlertCircle, Loader2 } from 'lucide-react'
import { AuthService } from '../../services/authService'
import type { User as UserType } from '../../types'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (user: UserType) => void
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      if (isRegister) {
        if (!email) {
          throw new Error('Email is required for registration')
        }
        const auth = await AuthService.register(username, email, password)
        onSuccess(auth.user)
        onClose()
      } else {
        const auth = await AuthService.login(username, password)
        onSuccess(auth.user)
        onClose()
      }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 font-sans">
      <div className="relative w-full max-w-sm bg-[#161B22] border border-[#30363D] rounded-md shadow-2xl p-6 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#9DA7B3] hover:text-[#E6EDF3] p-1.5 rounded hover:bg-[#21262D] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title & Tab Switch */}
        <div className="mb-5">
          <h2 className="text-base font-semibold text-[#E6EDF3] mb-1">
            {isRegister ? 'Create Your Account' : 'Welcome to CloudCompile'}
          </h2>
          <p className="text-xs text-[#9DA7B3] mb-3 leading-relaxed">
            {isRegister
              ? 'Register to save code snippets and retain execution history.'
              : 'Sign in to access your saved programs and execution history.'}
          </p>

          <div className="flex border-b border-[#30363D]">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false)
                setError(null)
              }}
              className={`pb-2 text-xs font-medium px-3 border-b-2 transition-colors cursor-pointer ${
                !isRegister
                  ? 'border-[#2F81F7] text-[#2F81F7]'
                  : 'border-transparent text-[#9DA7B3] hover:text-[#E6EDF3]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true)
                setError(null)
              }}
              className={`pb-2 text-xs font-medium px-3 border-b-2 transition-colors cursor-pointer ${
                isRegister
                  ? 'border-[#2F81F7] text-[#2F81F7]'
                  : 'border-transparent text-[#9DA7B3] hover:text-[#E6EDF3]'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="flex items-start gap-2 bg-[#2D1B1F] border border-[#F85149]/40 text-[#F85149] text-xs p-2.5 rounded mb-3">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#F85149] mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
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
                placeholder="developer123"
                className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-3 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
              />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-[#E6EDF3] font-medium mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dev@cloudcompile.com"
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-3 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[#E6EDF3] font-medium mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#9DA7B3]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-8 pr-3 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-2 px-3 bg-[#2F81F7] hover:bg-[#388BFD] active:bg-[#1F6FEB] disabled:opacity-50 text-white rounded text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                <span>{isRegister ? 'Creating Account...' : 'Signing In...'}</span>
              </>
            ) : (
              <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
