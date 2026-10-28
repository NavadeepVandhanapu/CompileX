import React from 'react'
import type { LanguageId, SubmissionStatus } from '../../types'
import { LANGUAGE_LIST, SUPPORTED_LANGUAGES } from '../../constants/languages'
import { StatusBadge } from '../Status/StatusBadge'
import {
  Play,
  Square,
  RotateCcw,
  Terminal,
  ChevronDown,
  Trash2,
  Sparkles,
} from 'lucide-react'

interface ActionToolbarProps {
  selectedLanguage: LanguageId
  onSelectLanguage: (language: LanguageId) => void
  onRun: () => void
  onStop: () => void
  onResetCode: () => void
  onClearConsole: () => void
  onToggleStdin: () => void
  isStdinOpen: boolean
  status: SubmissionStatus | null
  isRunning: boolean
  isTraceRequested: boolean
  onToggleTrace: () => void
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({
  selectedLanguage,
  onSelectLanguage,
  onRun,
  onStop,
  onResetCode,
  onClearConsole,
  onToggleStdin,
  isStdinOpen,
  status,
  isRunning,
  isTraceRequested,
  onToggleTrace,
}) => {
  const currentLang = SUPPORTED_LANGUAGES[selectedLanguage]

  return (
    <div className="bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Language Selection & Starter Template */}
      <div className="flex items-center gap-2">
        <div className="relative inline-block">
          <select
            value={selectedLanguage}
            onChange={(e) => onSelectLanguage(e.target.value as LanguageId)}
            disabled={isRunning}
            aria-label="Select Programming Language"
            className="appearance-none bg-slate-800 hover:bg-slate-750 text-slate-100 text-xs font-semibold py-1.5 pl-3 pr-8 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {LANGUAGE_LIST.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} ({lang.version})
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono text-slate-400 bg-slate-800/60 border border-slate-700/40">
          {currentLang.compiler}
        </span>

        <button
          onClick={onResetCode}
          disabled={isRunning}
          title="Reset to starter boilerplate"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 transition-colors disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          onClick={onToggleStdin}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            isStdinOpen
              ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
              : 'bg-slate-800/70 hover:bg-slate-800 border-slate-700/70 text-slate-300 hover:text-white'
          }`}
          title="Toggle Standard Input Drawer"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Stdin</span>
        </button>

        {/* Tracing Checkbox Toggle */}
        <label
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer select-none ${
            isTraceRequested
              ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
              : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
          }`}
          title="Record step-by-step variables and stack frame trace (Java & Python)"
        >
          <input
            type="checkbox"
            checked={isTraceRequested}
            onChange={onToggleTrace}
            disabled={isRunning}
            className="w-3.5 h-3.5 accent-indigo-500 rounded cursor-pointer"
          />
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>Capture Trace</span>
        </label>
      </div>

      {/* Center: Live Status Badge */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 hidden xl:inline">Status:</span>
        <StatusBadge status={status} />
      </div>

      {/* Right: Execution Actions (Run, Stop, Clear) */}
      <div className="flex items-center gap-2">
        <button
          onClick={onClearConsole}
          title="Clear console output"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-colors cursor-pointer"
          aria-label="Clear Console"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Stop Button: Enabled ONLY when execution is currently running */}
        <button
          onClick={onStop}
          disabled={!isRunning}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 ${
            isRunning
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30 cursor-pointer shadow-sm shadow-rose-900/30'
              : 'bg-slate-800/40 text-slate-600 border-slate-800 cursor-not-allowed opacity-50'
          }`}
          title={isRunning ? 'Cancel active execution' : 'Stop enabled only while running'}
          aria-label="Stop Execution"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
          <span>Stop</span>
        </button>

        {/* Run Button */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold text-white shadow-md transition-all duration-150 ${
            isRunning
              ? 'bg-slate-700 cursor-not-allowed opacity-60'
              : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 active:scale-95 shadow-sky-900/30 cursor-pointer'
          }`}
          title="Execute program (Ctrl+Enter / Cmd+Enter)"
          aria-label="Run Code"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{isRunning ? 'Running...' : 'Run'}</span>
          <span className="hidden md:inline-block ml-1 text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/25 text-sky-100">
            Ctrl+↵
          </span>
        </button>
      </div>
    </div>
  )
}
