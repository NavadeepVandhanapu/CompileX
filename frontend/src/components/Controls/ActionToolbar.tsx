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
    <div className="h-10 bg-[#161B22] border-b border-[#30363D] px-3.5 flex items-center justify-between gap-2 select-none shrink-0 z-20 font-sans">
      {/* Left: Language Selection & Environment Details */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Language Selector */}
        <div className="relative inline-flex items-center">
          <select
            value={selectedLanguage}
            onChange={(e) => onSelectLanguage(e.target.value as LanguageId)}
            disabled={isRunning}
            aria-label="Select Programming Language"
            className="appearance-none bg-[#0D1117] hover:bg-[#1C2128] text-[#E6EDF3] text-xs font-mono h-7 pl-2.5 pr-7 rounded border border-[#30363D] focus:outline-none focus:border-[#2F81F7] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {LANGUAGE_LIST.map((lang) => (
              <option key={lang.id} value={lang.id} className="bg-[#161B22] text-[#E6EDF3]">
                {lang.name} ({lang.version})
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#9DA7B3] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Compiler Version Badge */}
        <span className="hidden sm:inline-flex items-center h-7 px-2 rounded text-[11px] font-mono text-[#9DA7B3] bg-[#0D1117] border border-[#30363D]">
          {currentLang.compiler}
        </span>

        {/* Reset Boilerplate */}
        <button
          onClick={onResetCode}
          disabled={isRunning}
          title="Reset to starter boilerplate"
          className="flex items-center gap-1.5 h-7 px-2 rounded text-xs font-medium text-[#9DA7B3] hover:text-[#E6EDF3] bg-[#0D1117] hover:bg-[#21262D] border border-[#30363D] transition-colors disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#9DA7B3]" />
          <span className="hidden md:inline">Reset</span>
        </button>

        {/* Stdin Toggle */}
        <button
          onClick={onToggleStdin}
          className={`flex items-center gap-1.5 h-7 px-2.5 rounded text-xs font-medium border transition-colors cursor-pointer ${
            isStdinOpen
              ? 'bg-[#21262D] border-[#30363D] text-[#E6EDF3]'
              : 'bg-[#0D1117] hover:bg-[#21262D] border-[#30363D] text-[#9DA7B3] hover:text-[#E6EDF3]'
          }`}
          title="Toggle Standard Input (stdin) Panel"
        >
          <Terminal className="w-3.5 h-3.5 text-[#9DA7B3]" />
          <span>Stdin</span>
          {isStdinOpen && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#2F81F7]" />
          )}
        </button>

        {/* Tracing Checkbox Toggle */}
        <label
          className={`hidden lg:flex items-center gap-1.5 h-7 px-2.5 rounded text-xs font-medium border transition-colors cursor-pointer select-none ${
            isTraceRequested
              ? 'bg-[#21262D] border-[#30363D] text-[#E6EDF3]'
              : 'bg-[#0D1117] border-[#30363D] text-[#9DA7B3] hover:text-[#E6EDF3]'
          }`}
          title="Record step-by-step variables and stack frame trace (Java & Python)"
        >
          <input
            type="checkbox"
            checked={isTraceRequested}
            onChange={onToggleTrace}
            disabled={isRunning}
            className="w-3.5 h-3.5 accent-[#2F81F7] rounded cursor-pointer"
          />
          <Layers className="w-3 h-3 text-[#9DA7B3]" />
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
          className="h-7 w-7 rounded flex items-center justify-center text-[#9DA7B3] hover:text-[#E6EDF3] bg-[#0D1117] hover:bg-[#21262D] border border-[#30363D] transition-colors cursor-pointer"
          aria-label="Clear Console"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Stop Button: Enabled ONLY when execution is currently running */}
        <button
          onClick={onStop}
          disabled={!isRunning}
          className={`flex items-center gap-1.5 h-7 px-2.5 rounded text-xs font-medium border transition-colors ${
            isRunning
              ? 'bg-[#2D1B1F] text-[#F85149] border-[#F85149]/50 hover:bg-[#3D2328] cursor-pointer'
              : 'bg-[#0D1117] text-[#484F58] border-[#30363D]/60 cursor-not-allowed opacity-50'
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
          className={`flex items-center gap-2 h-7 px-3 rounded text-xs font-medium text-white transition-colors cursor-pointer shadow-none ${
            isRunning
              ? 'bg-[#21262D] text-[#484F58] cursor-not-allowed border border-[#30363D]'
              : 'bg-[#2F81F7] hover:bg-[#388BFD] active:bg-[#1F6FEB] border-0'
          }`}
          title="Execute program (Ctrl+Enter / Cmd+Enter)"
          aria-label="Run Code"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>{isRunning ? 'Running...' : 'Run'}</span>
          <span className="hidden sm:inline-block ml-0.5 text-[10px] font-mono px-1 py-0.2 rounded bg-white/20 text-white">
            Ctrl+↵
          </span>
        </button>
      </div>
    </div>
  )
}
