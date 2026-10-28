import React from 'react'
import {
  Cloud,
  Code2,
  Cpu,
  History,
  BookOpen,
  Sparkles,
  GitBranch,
} from 'lucide-react'

interface NavbarProps {
  onToggleHistory: () => void
  historyCount: number
  isHistoryOpen: boolean
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleHistory,
  historyCount,
  isHistoryOpen,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none">
      {/* Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sky-600 via-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-sky-500/20 ring-1 ring-white/10 relative">
          <Cloud className="w-5 h-5 text-white/90" />
          <Code2 className="w-3 h-3 text-cyan-200 absolute -bottom-0.5 -right-0.5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
              CloudCompile
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30">
                IEEE Prototype
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Online Compiler as a Cloud Service • <span className="text-slate-300 italic">Write Anywhere. Compile in the Cloud.</span>
          </p>
        </div>
      </div>

      {/* Center: Prominent Simulation Mode Banner */}
      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
        <Cpu className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>Execution Engine:</span>
        <span className="font-semibold text-amber-200">Mock Worker Adapter (Dev Mode / No Docker)</span>
      </div>

      {/* Action Controls & Future Extensions */}
      <div className="flex items-center gap-2">
        {/* Placeholder tag for future AI Explainer & DSA Visualizer */}
        <div
          title="Step-by-step code visualization, DSA animations, and AI explainer planned for upcoming milestones"
          className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800/80 text-slate-400 border border-slate-700/50 cursor-help"
        >
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>Visualizer / AI (Planned)</span>
        </div>

        {/* History Toggle Button */}
        <button
          onClick={onToggleHistory}
          className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border ${
            isHistoryOpen
              ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750 hover:text-white'
          }`}
          title="Toggle Submission History"
          aria-label="Toggle Submission History"
        >
          <History className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">History</span>
          {historyCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-sky-500 text-white">
              {historyCount}
            </span>
          )}
        </button>

        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-colors"
          title="Repository & Research Docs"
          aria-label="Repository"
        >
          <GitBranch className="w-4 h-4" />
        </a>

        <div
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
          title="Architecture Documentation"
        >
          <BookOpen className="w-4 h-4" />
        </div>
      </div>
    </header>
  )
}
