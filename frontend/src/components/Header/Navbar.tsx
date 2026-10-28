import React from 'react'
import {
  Cloud,
  Code2,
  Cpu,
  History,
  Bookmark,
  User as UserIcon,
  LogOut,
  BarChart2,
  Sparkles,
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
                IEEE Cloud
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Online Compiler & Visual DSA Learning Platform
          </p>
        </div>
      </div>

      {/* Center Navigation Tabs: Code Studio | DSA Visualizer | Trace Stepper */}
      <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
        <button
          onClick={() => onSelectTab('editor')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
            activeTab === 'editor'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Code Studio</span>
        </button>

        <button
          onClick={() => onSelectTab('dsa')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
            activeTab === 'dsa'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          <span>DSA Visualizer</span>
        </button>

        <button
          onClick={() => onSelectTab('trace')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
            activeTab === 'trace'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Execution Tracing</span>
        </button>
      </div>

      {/* Right Controls: Engine Mode + Auth + Saved Programs + History */}
      <div className="flex items-center gap-2">
        {/* Real API vs Simulation Toggle */}
        <button
          onClick={onToggleApiMode}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            useRealApi
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
          }`}
          title={
            useRealApi
              ? 'Real Spring Boot REST API + RabbitMQ + WebSocket active'
              : 'Client-side simulation active'
          }
        >
          <Cpu className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Engine:</span>
          <span className="font-semibold">{useRealApi ? 'Real Backend API' : 'Simulation'}</span>
        </button>

        {/* Saved Programs */}
        {currentUser && (
          <button
            onClick={onOpenSavedPrograms}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-750 transition-colors cursor-pointer"
            title="Saved Programs"
          >
            <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Saved</span>
          </button>
        )}

        {/* History Toggle Button */}
        <button
          onClick={onToggleHistory}
          className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border cursor-pointer ${
            isHistoryOpen
              ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750 hover:text-white'
          }`}
          title="Toggle Submission History"
        >
          <History className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">History</span>
          {historyCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-sky-500 text-white">
              {historyCount}
            </span>
          )}
        </button>

        {/* Auth / Profile Button */}
        {currentUser ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <span className="text-xs font-medium text-slate-300 hidden lg:inline">
              {currentUser.username}
            </span>
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  )
}
