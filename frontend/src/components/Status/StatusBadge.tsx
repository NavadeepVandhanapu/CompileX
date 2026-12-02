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
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#0D1117] text-[#A4B0C0] border border-[#2A3644] ${className}`}
        data-testid="status-badge-idle"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#484F58]" />
        Idle
      </span>
    )
  }

  switch (status) {
    case 'QUEUED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#261C14] text-[#D9A441] border border-[#D9A441]/40 ${className}`}
          data-testid="status-badge-queued"
        >
          <Clock className="w-3 h-3 text-[#D9A441] animate-pulse" />
          Queued
        </span>
      )
    case 'RUNNING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#142338] text-[#4C8DFF] border border-[#4C8DFF]/40 ${className}`}
          data-testid="status-badge-running"
        >
          <Loader2 className="w-3 h-3 text-[#4C8DFF] animate-spin" />
          Running
        </span>
      )
    case 'ACCEPTED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#132B1C] text-[#3FB950] border border-[#3FB950]/40 ${className}`}
          data-testid="status-badge-accepted"
        >
          <CheckCircle2 className="w-3 h-3 text-[#3FB950]" />
          Accepted (0)
        </span>
      )
    case 'COMPILATION_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#2D1B1F] text-[#F85149] border border-[#F85149]/40 ${className}`}
          data-testid="status-badge-compilation-error"
        >
          <XCircle className="w-3 h-3 text-[#F85149]" />
          Compilation Error
        </span>
      )
    case 'RUNTIME_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#2D1B1F] text-[#F85149] border border-[#F85149]/40 ${className}`}
          data-testid="status-badge-runtime-error"
        >
          <AlertTriangle className="w-3 h-3 text-[#F85149]" />
          Runtime Error
        </span>
      )
    case 'TIMEOUT':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#261C14] text-[#D9A441] border border-[#D9A441]/40 ${className}`}
          data-testid="status-badge-timeout"
        >
          <TimerOff className="w-3 h-3 text-[#D9A441]" />
          Time Limit Exceeded
        </span>
      )
    case 'RESOURCE_LIMIT_EXCEEDED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#261C14] text-[#D9A441] border border-[#D9A441]/40 ${className}`}
          data-testid="status-badge-resource-limit"
        >
          <Flame className="w-3 h-3 text-[#D9A441]" />
          Resource Limit Exceeded
        </span>
      )
    case 'INFRASTRUCTURE_ERROR':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-[#2D1B1F] text-[#F85149] border border-[#F85149]/40 ${className}`}
          data-testid="status-badge-infrastructure-error"
        >
          <AlertOctagon className="w-3 h-3 text-[#F85149]" />
          Infrastructure / Aborted
        </span>
      )
    default:
      return null
  }
}
