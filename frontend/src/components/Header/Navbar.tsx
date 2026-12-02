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
    <header className="h-12 bg-[#161B22] border-b border-[#30363D] text-[#E6EDF3] px-3.5 flex items-center justify-between gap-3 select-none shrink-0 z-30 font-sans">
      {/* Brand Identity */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={() => onNavigate?.('/')}
          className="flex items-center gap-2 text-[#E6EDF3] hover:text-white transition-colors cursor-pointer text-left"
          title="Back to Landing Page"
        >
          <div className="w-6 h-6 rounded bg-[#21262D] border border-[#30363D] flex items-center justify-center text-[#2F81F7] shrink-0">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-semibold tracking-tight">CloudCompile</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#21262D] text-[#9DA7B3] border border-[#30363D] hidden sm:inline-block">
              Workspace
            </span>
          </div>
        </button>
      </div>

      {/* Center Navigation Tabs */}
      <nav aria-label="Primary Navigation" className="flex items-center bg-[#0D1117] p-0.5 rounded border border-[#30363D] text-xs">
        <button
          onClick={() => onSelectTab('editor')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs transition-colors cursor-pointer ${
            activeTab === 'editor'
              ? 'bg-[#21262D] text-[#E6EDF3] border border-[#30363D] font-medium'
              : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#161B22]'
          }`}
          aria-label="Code Studio Tab"
        >
          <Code2 className="w-3.5 h-3.5 text-[#2F81F7]" />
          <span>Code Studio</span>
        </button>

        <button
          onClick={() => onSelectTab('dsa')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs transition-colors cursor-pointer ${
            activeTab === 'dsa'
              ? 'bg-[#21262D] text-[#E6EDF3] border border-[#30363D] font-medium'
              : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#161B22]'
          }`}
          aria-label="DSA Visualizer Tab"
        >
          <BarChart2 className="w-3.5 h-3.5 text-[#9DA7B3]" />
          <span>DSA Visualizer</span>
        </button>

        <button
          onClick={() => onSelectTab('trace')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs transition-colors cursor-pointer ${
            activeTab === 'trace'
              ? 'bg-[#21262D] text-[#E6EDF3] border border-[#30363D] font-medium'
              : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#161B22]'
          }`}
          aria-label="Execution Tracing Tab"
        >
          <Layers className="w-3.5 h-3.5 text-[#9DA7B3]" />
          <span>Execution Tracing</span>
        </button>
      </nav>

      {/* Right Controls: Engine Mode + Auth + Saved Programs + History */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Real API vs Simulation Toggle */}
        <button
          onClick={onToggleApiMode}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono bg-[#161B22] border border-[#30363D] text-[#9DA7B3] hover:text-[#E6EDF3] transition-colors cursor-pointer"
          title={
            useRealApi
              ? 'Connected to live Spring Boot API + RabbitMQ + Docker sandbox (Click to switch to simulation)'
              : 'Client-side simulation active (Click to connect to live backend)'
          }
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              useRealApi ? 'bg-[#3FB950]' : 'bg-[#D29922]'
            }`}
          />
          <Cpu className="w-3 h-3 text-[#9DA7B3]" />
          <span className="hidden lg:inline text-[#9DA7B3]">Engine:</span>
          <span className={`font-medium ${useRealApi ? 'text-[#3FB950]' : 'text-[#D29922]'}`}>
            {useRealApi ? 'Live API' : 'Simulation'}
          </span>
        </button>

        {/* Saved Programs */}
        {currentUser && (
          <button
            onClick={onOpenSavedPrograms}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#161B22] border border-[#30363D] text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D] transition-colors cursor-pointer"
            title="Saved Programs"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#9DA7B3]" />
            <span className="hidden sm:inline">Saved</span>
          </button>
        )}

        {/* History Toggle Button */}
        <button
          onClick={onToggleHistory}
          className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors border cursor-pointer ${
            isHistoryOpen
              ? 'bg-[#21262D] border-[#30363D] text-[#E6EDF3]'
              : 'bg-[#161B22] border-[#30363D] text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D]'
          }`}
          title="Toggle Submission History"
        >
          <History className="w-3.5 h-3.5 text-[#9DA7B3]" />
          <span className="hidden sm:inline">History</span>
          {historyCount > 0 && (
            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#21262D] text-[#9DA7B3] border border-[#30363D]">
              {historyCount}
            </span>
          )}
        </button>

        {/* Auth / Profile Button */}
        {currentUser ? (
          <div className="flex items-center gap-2 pl-2 border-l border-[#30363D]">
            <span className="text-xs font-mono text-[#9DA7B3] hidden xl:inline">
              {currentUser.username}
            </span>
            <button
              onClick={onLogout}
              className="p-1 rounded text-[#9DA7B3] hover:text-[#F85149] hover:bg-[#21262D] transition-colors cursor-pointer"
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
            className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium bg-[#2F81F7] hover:bg-[#388BFD] text-white transition-colors cursor-pointer shadow-none"
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  )
}
