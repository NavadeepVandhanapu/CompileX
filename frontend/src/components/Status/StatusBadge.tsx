import React from 'react'
import type { SubmissionStatus } from '../../types'
import {
  Clock,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TimerOff,
  Flame,
  AlertOctagon,
} from 'lucide-react'

interface StatusBadgeProps {
  status: SubmissionStatus | null
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  if (!status) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800/80 text-slate-400 border border-slate-700/60 ${className}`}
        data-testid="status-badge-idle"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
        Idle
      </span>
    )
  }

  switch (status) {
    case 'QUEUED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 ${className}`}
          data-testid="status-badge-queued"
        >
          <Clock className="w-3.5 h-3.5 animate-pulse" />
          Queued
        </span>
      )
    case 'RUNNING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30 ${className}`}
          data-testid="status-badge-running"
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Running
        </span>
      )
    case 'ACCEPTED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 ${className}`}
          data-testid="status-badge-accepted"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Accepted (0)
        </span>
      )
    case 'COMPILATION_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 ${className}`}
          data-testid="status-badge-compilation-error"
        >
          <XCircle className="w-3.5 h-3.5" />
          Compilation Error
        </span>
      )
    case 'RUNTIME_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/30 ${className}`}
          data-testid="status-badge-runtime-error"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Runtime Error
        </span>
      )
    case 'TIMEOUT':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30 ${className}`}
          data-testid="status-badge-timeout"
        >
          <TimerOff className="w-3.5 h-3.5" />
          Time Limit Exceeded
        </span>
      )
    case 'RESOURCE_LIMIT_EXCEEDED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-pink-500/10 text-pink-400 border border-pink-500/30 ${className}`}
          data-testid="status-badge-resource-limit"
        >
          <Flame className="w-3.5 h-3.5" />
          Resource Limit Exceeded
        </span>
      )
    case 'INFRASTRUCTURE_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30 ${className}`}
          data-testid="status-badge-infrastructure-error"
        >
          <AlertOctagon className="w-3.5 h-3.5" />
          Infrastructure / Aborted
        </span>
      )
  }
}
