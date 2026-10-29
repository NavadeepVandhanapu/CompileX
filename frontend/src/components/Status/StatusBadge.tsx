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
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-900/80 text-slate-400 border border-slate-800 ${className}`}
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
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-950/40 text-amber-300 border border-amber-500/30 ${className}`}
          data-testid="status-badge-queued"
        >
          <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
          Queued
        </span>
      )
    case 'RUNNING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-950/40 text-sky-300 border border-sky-500/30 ${className}`}
          data-testid="status-badge-running"
        >
          <Loader2 className="w-3 h-3 text-sky-400 animate-spin" />
          Running
        </span>
      )
    case 'ACCEPTED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 ${className}`}
          data-testid="status-badge-accepted"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          Accepted (0)
        </span>
      )
    case 'COMPILATION_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-950/40 text-rose-300 border border-rose-500/30 ${className}`}
          data-testid="status-badge-compilation-error"
        >
          <XCircle className="w-3 h-3 text-rose-400" />
          Compilation Error
        </span>
      )
    case 'RUNTIME_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-orange-950/40 text-orange-300 border border-orange-500/30 ${className}`}
          data-testid="status-badge-runtime-error"
        >
          <AlertTriangle className="w-3 h-3 text-orange-400" />
          Runtime Error
        </span>
      )
    case 'TIMEOUT':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-950/40 text-purple-300 border border-purple-500/30 ${className}`}
          data-testid="status-badge-timeout"
        >
          <TimerOff className="w-3 h-3 text-purple-400" />
          Time Limit Exceeded
        </span>
      )
    case 'RESOURCE_LIMIT_EXCEEDED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-pink-950/40 text-pink-300 border border-pink-500/30 ${className}`}
          data-testid="status-badge-resource-limit"
        >
          <Flame className="w-3 h-3 text-pink-400" />
          Resource Limit Exceeded
        </span>
      )
    case 'INFRASTRUCTURE_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-red-950/40 text-red-300 border border-red-500/30 ${className}`}
          data-testid="status-badge-infrastructure-error"
        >
          <AlertOctagon className="w-3 h-3 text-red-400" />
          Infrastructure / Aborted
        </span>
      )
  }
}

