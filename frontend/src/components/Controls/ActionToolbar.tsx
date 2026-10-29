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
  Layers,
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
    <div className="h-11 bg-[#0e131d] border-b border-slate-800/80 px-3.5 flex items-center justify-between gap-2 select-none shrink-0 z-20">
      {/* Left: Language Selection & Environment Details */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Language Selector */}
        <div className="relative inline-flex items-center">
          <select
            value={selectedLanguage}
            onChange={(e) => onSelectLanguage(e.target.value as LanguageId)}
            disabled={isRunning}
            aria-label="Select Programming Language"
            className="appearance-none bg-slate-900 hover:bg-slate-850 text-slate-100 text-xs font-medium h-7 pl-2.5 pr-7 rounded-md border border-slate-700/80 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {LANGUAGE_LIST.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} ({lang.version})
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Compiler Version Badge */}
        <span className="hidden sm:inline-flex items-center h-7 px-2 rounded-md text-[11px] font-mono text-slate-400 bg-slate-900/60 border border-slate-800">
          {currentLang.compiler}
        </span>

        {/* Reset Boilerplate */}
        <button
          onClick={onResetCode}
          disabled={isRunning}
          title="Reset to starter boilerplate"
          className="flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-colors disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-slate-400" />
          <span className="hidden md:inline">Reset</span>
        </button>

        {/* Stdin Toggle */}
        <button
          onClick={onToggleStdin}
          className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            isStdinOpen
              ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-300'
              : 'bg-slate-900/60 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
          }`}
          title="Toggle Standard Input (stdin) Panel"
        >
          <Terminal className="w-3.5 h-3.5 text-slate-400" />
          <span>Stdin</span>
          {isStdinOpen && (
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
          )}
        </button>

        {/* Tracing Checkbox Toggle */}
        <label
          className={`hidden lg:flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer select-none ${
            isTraceRequested
              ? 'bg-violet-950/40 border-violet-500/40 text-violet-300'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
          title="Record step-by-step variables and stack frame trace (Java & Python)"
        >
          <input
            type="checkbox"
            checked={isTraceRequested}
            onChange={onToggleTrace}
            disabled={isRunning}
            className="w-3.5 h-3.5 accent-violet-500 rounded cursor-pointer"
          />
          <Layers className="w-3 h-3 text-violet-400" />
          <span>Capture Trace</span>
        </label>
      </div>

      {/* Center: Live Status Badge */}
      <div className="flex items-center gap-2">
        <StatusBadge status={status} />
      </div>

      {/* Right: Execution Actions (Clear, Stop, Primary Run) */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onClearConsole}
          title="Clear console output"
          className="h-7 w-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-200 bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
          aria-label="Clear Console"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Stop Button: Enabled ONLY when execution is currently running */}
        <button
          onClick={onStop}
          disabled={!isRunning}
          className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium border transition-colors ${
            isRunning
              ? 'bg-rose-950/40 text-rose-300 border-rose-500/40 hover:bg-rose-900/50 cursor-pointer shadow-xs'
              : 'bg-slate-900/40 text-slate-600 border-slate-800/60 cursor-not-allowed opacity-50'
          }`}
          title={isRunning ? 'Cancel active execution' : 'Stop enabled only while running'}
          aria-label="Stop Execution"
        >
          <Square className="w-3 h-3 fill-current" />
          <span>Stop</span>
        </button>

        {/* Primary Run Button */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className={`flex items-center gap-2 h-7 px-3.5 rounded-md text-xs font-semibold text-white transition-all shadow-xs ${
            isRunning
              ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
              : 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 hover:shadow-indigo-500/20 border border-indigo-500/50 cursor-pointer'
          }`}
          title="Execute program (Ctrl+Enter / Cmd+Enter)"
          aria-label="Run Code"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>{isRunning ? 'Running...' : 'Run'}</span>
          <span className="hidden sm:inline-block ml-0.5 text-[10px] font-mono px-1 py-0.2 rounded bg-indigo-900/60 text-indigo-200 border border-indigo-400/20">
            Ctrl+↵
          </span>
        </button>
      </div>
    </div>
  )
}

