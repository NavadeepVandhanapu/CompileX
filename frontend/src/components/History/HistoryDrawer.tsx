import React from 'react'
import type { SubmissionHistoryItem } from '../../types'
import { StatusBadge } from '../Status/StatusBadge'
import {
  History,
  X,
  Trash2,
  ArrowUpRight,
  Clock,
  Code2,
} from 'lucide-react'

interface HistoryDrawerProps {
  isOpen: boolean
  onClose: () => void
  history: SubmissionHistoryItem[]
  onSelectSubmission: (item: SubmissionHistoryItem) => void
  onClearHistory: () => void
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectSubmission,
  onClearHistory,
}) => {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-label="Submission History"
    >
      <div className="w-full max-w-md h-full bg-[#0c1017] border-l border-slate-800/80 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800/80 bg-[#0e131d]">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <History className="w-4 h-4 text-indigo-400" />
            <span>Submission History</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-800/80 text-slate-300 border border-slate-700/60">
              {history.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400 px-2.5 py-1 rounded-md hover:bg-slate-800/60 transition-colors cursor-pointer"
                title="Clear all session history"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
              aria-label="Close History Drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Submission List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#0a0d14]">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500 gap-2.5">
              <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
                <History className="w-6 h-6 text-slate-600" />
              </div>
              <p className="text-xs text-slate-400 font-medium">No Submissions Recorded</p>
              <p className="text-[11px] text-slate-600 text-center max-w-xs leading-relaxed">
                Your code executions in this session will appear here with execution duration, exit code, and code snapshots.
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectSubmission(item)}
                className="p-3 rounded-lg bg-[#10141e] border border-slate-800 hover:border-indigo-500/50 hover:bg-[#131926] cursor-pointer transition-all duration-150 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      {item.languageName}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                </div>

                <div className="text-[11px] font-mono text-slate-300 line-clamp-2 bg-[#0c1017] p-2 rounded border border-slate-800/60 mb-2">
                  {item.sourceCode.slice(0, 120)}...
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-600" />
                    <span>{item.timestamp}</span>
                  </div>
                  {item.executionTimeMs !== undefined && (
                    <div className="flex items-center gap-1 text-slate-400">
                      <Code2 className="w-3 h-3 text-slate-600" />
                      <span>{item.executionTimeMs} ms</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0e131d] text-[11px] text-slate-500 text-center font-mono">
          Click any entry to restore code snapshot into editor.
        </div>
      </div>
    </div>
  )
}
