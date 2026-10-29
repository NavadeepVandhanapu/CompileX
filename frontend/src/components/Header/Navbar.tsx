import React from 'react'
import {
  Code2,
  Cpu,
  History,
  Bookmark,
  User as UserIcon,
  LogOut,
  BarChart2,
  Layers,
  Terminal,
} from 'lucide-react'
import type { User } from '../../types'

export type ActiveStudioTab = 'editor' | 'dsa' | 'trace'

interface NavbarProps {
  onToggleHistory: () => void
  historyCount: number
  isHistoryOpen: boolean
  activeTab: ActiveStudioTab
  onSelectTab: (tab: ActiveStudioTab) => void
  useRealApi: boolean
  onToggleApiMode: () => void
  currentUser: User | null
  onOpenAuth: () => void
  onOpenSavedPrograms: () => void
  onLogout: () => void
  onNavigate?: (path: string) => void
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleHistory,
  historyCount,
  isHistoryOpen,
  activeTab,
  onSelectTab,
  useRealApi,
  onToggleApiMode,
  currentUser,
  onOpenAuth,
  onOpenSavedPrograms,
  onLogout,
  onNavigate,
}) => {
  return (
    <header className="h-12 bg-[#0c1017] border-b border-slate-800/80 text-slate-200 px-3.5 flex items-center justify-between gap-3 select-none shrink-0 z-30">
      {/* Brand Identity */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={() => onNavigate?.('/')}
          className="flex items-center gap-2.5 hover:opacity-90 transition-opacity cursor-pointer text-left"
          title="Back to Landing Page"
        >
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-xs border border-indigo-400/30 shrink-0">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-semibold tracking-tight text-white flex items-center gap-1.5 whitespace-nowrap">
              CloudCompile
            </span>
            <span className="text-[10px] font-mono font-medium uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-700/60 hidden sm:inline-block">
              IEEE Cloud
            </span>
          </div>
        </button>
      </div>

      {/* Center Navigation Tabs: Code Studio | DSA Visualizer | Trace Stepper */}
      <nav aria-label="Primary Navigation" className="flex items-center bg-[#131924] p-0.5 rounded-lg border border-slate-800/90 text-xs">
        <button
          onClick={() => onSelectTab('editor')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all duration-150 cursor-pointer ${
            activeTab === 'editor'
              ? 'bg-slate-800 text-white shadow-xs border border-slate-700/70 font-semibold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
          aria-label="Code Studio Tab"
        >
          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Code Studio</span>
        </button>

        <button
          onClick={() => onSelectTab('dsa')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all duration-150 cursor-pointer ${
            activeTab === 'dsa'
              ? 'bg-slate-800 text-white shadow-xs border border-slate-700/70 font-semibold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
          aria-label="DSA Visualizer Tab"
        >
          <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>DSA Visualizer</span>
        </button>

        <button
          onClick={() => onSelectTab('trace')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all duration-150 cursor-pointer ${
            activeTab === 'trace'
              ? 'bg-slate-800 text-white shadow-xs border border-slate-700/70 font-semibold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
          aria-label="Execution Tracing Tab"
        >
          <Layers className="w-3.5 h-3.5 text-violet-400" />
          <span>Execution Tracing</span>
        </button>
      </nav>

      {/* Right Controls: Engine Mode + Auth + Saved Programs + History */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Real API vs Simulation Toggle */}
        <button
          onClick={onToggleApiMode}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            useRealApi
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300 hover:bg-emerald-950/60'
              : 'bg-amber-950/40 border-amber-500/30 text-amber-300 hover:bg-amber-950/60'
          }`}
          title={
            useRealApi
              ? 'Connected to live Spring Boot API + RabbitMQ + Docker sandbox (Click to switch to simulation)'
              : 'Client-side simulation active (Click to connect to live backend)'
          }
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              useRealApi ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <Cpu className="w-3 h-3 text-slate-400" />
          <span className="hidden lg:inline text-slate-400">Engine:</span>
          <span className="font-medium">{useRealApi ? 'Live API' : 'Simulation'}</span>
        </button>

        {/* Saved Programs */}
        {currentUser && (
          <button
            onClick={onOpenSavedPrograms}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Saved Programs"
          >
            <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Saved</span>
          </button>
        )}

        {/* History Toggle Button */}
        <button
          onClick={onToggleHistory}
          className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors border cursor-pointer ${
            isHistoryOpen
              ? 'bg-indigo-950/50 border-indigo-500/40 text-indigo-300'
              : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800/60 hover:text-white hover:border-slate-700'
          }`}
          title="Toggle Submission History"
        >
          <History className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">History</span>
          {historyCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {historyCount}
            </span>
          )}
        </button>

        {/* Auth / Profile Button */}
        {currentUser ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <span className="text-xs font-medium text-slate-300 hidden xl:inline font-mono">
              {currentUser.username}
            </span>
            <button
              onClick={onLogout}
              className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              if (onNavigate) {
                onNavigate('/login')
              } else {
                onOpenAuth()
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-all cursor-pointer"
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  )
}

