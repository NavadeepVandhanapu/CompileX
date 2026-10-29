import React from 'react'
import type { LanguageConfig, SubmissionStatus, ExecutionMetrics } from '../../types'
import { StatusBadge } from './StatusBadge'
import { Terminal, Cpu, HardDrive, Clock } from 'lucide-react'

interface StatusBarProps {
  languageConfig: LanguageConfig
  status: SubmissionStatus | null
  isRunning: boolean
  metrics?: ExecutionMetrics
  useRealApi: boolean
  lineCount: number
}

export const StatusBar: React.FC<StatusBarProps> = ({
  languageConfig,
  status,
  isRunning,
  metrics,
  useRealApi,
  lineCount,
}) => {
  return (
    <footer className="h-6 bg-[#090c13] border-t border-slate-800/80 text-slate-400 text-[11px] font-mono px-3 flex items-center justify-between select-none shrink-0 z-30">
      {/* Left section: Language & Editor Attributes */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Terminal className="w-3 h-3 text-indigo-400" />
          <span className="font-medium">{languageConfig.name}</span>
          <span className="text-slate-500 hidden sm:inline">({languageConfig.version})</span>
        </div>

        <span className="text-slate-700 hidden sm:inline">|</span>

        <div className="hidden md:flex items-center gap-2 text-slate-500">
          <span>UTF-8</span>
          <span>Spaces: 4</span>
          <span>{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
        </div>
      </div>

      {/* Center section: Execution State & Metrics */}
      <div className="flex items-center gap-3">
        <StatusBadge status={status} className="scale-90" />
        {isRunning && (
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" title="Active execution in progress" />
        )}

        {metrics && (
          <div className="hidden sm:flex items-center gap-3 text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{metrics.executionTimeMs} ms</span>
            </span>
            <span className="flex items-center gap-1">
              <HardDrive className="w-3 h-3 text-slate-500" />
              <span>{(metrics.memoryUsedBytes / (1024 * 1024)).toFixed(1)} MB</span>
            </span>
          </div>
        )}
      </div>

      {/* Right section: Backend Connection State & Execution Engine */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              useRealApi ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <span className="hidden sm:inline text-slate-400">
            {useRealApi ? 'Live Backend API' : 'Client Simulation'}
          </span>
        </div>

        <span className="text-slate-700 hidden md:inline">|</span>

        <div className="hidden lg:flex items-center gap-1.5 text-slate-500">
          <Cpu className="w-3 h-3 text-slate-500" />
          <span>Docker Sandbox Engine</span>
        </div>

        <div className="hidden xl:flex items-center gap-1 text-[10px] text-slate-600 bg-slate-900/80 px-1.5 py-0.2 rounded border border-slate-800">
          <span>Run:</span>
          <kbd className="text-slate-400 font-bold">Ctrl+↵</kbd>
        </div>
      </div>
    </footer>
  )
}
