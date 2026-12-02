import React from 'react'
import type { SubmissionHistoryItem } from '../../types'
import { StatusBadge } from '../Status/StatusBadge'
import {
  History,
  X,
  Trash2,
  ArrowUpRight,
  Clock,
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
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="Submission History"
    >
      <div className="w-full max-w-md h-full bg-[#161B22] border-l border-[#30363D] flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#30363D] bg-[#1C2128]">
          <div className="flex items-center gap-2 text-[#E6EDF3] font-semibold text-sm">
            <History className="w-4 h-4 text-[#2F81F7]" />
            <span>Submission History</span>
            <span className="px-2 py-0.5 rounded text-xs font-mono bg-[#0D1117] text-[#9DA7B3] border border-[#30363D]">
              {history.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="flex items-center gap-1 text-xs text-[#9DA7B3] hover:text-[#F85149] px-2.5 py-1 rounded hover:bg-[#21262D] transition-colors cursor-pointer"
                title="Clear all session history"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D] transition-colors cursor-pointer"
              title="Close drawer"
              aria-label="Close Drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Submissions List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#0D1117]">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-[#9DA7B3] gap-2.5 text-center">
              <History className="w-8 h-8 text-[#484F58]" />
              <p className="text-sm font-medium text-[#E6EDF3]">No executions recorded yet</p>
              <p className="text-xs text-[#9DA7B3] max-w-xs">
                Run any program in the workspace to view real-time compilation telemetry and execution status logs.
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectSubmission(item)}
                className="group p-3 rounded bg-[#161B22] border border-[#30363D] hover:border-[#484F58] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium uppercase tracking-wider bg-[#21262D] text-[#9DA7B3] border border-[#30363D]">
                      {item.language}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-[#9DA7B3] font-mono">
                      <Clock className="w-3 h-3" />
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <StatusBadge status={item.status} className="scale-90" />
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#9DA7B3] group-hover:text-[#2F81F7] transition-colors" />
                  </div>
                </div>

                {/* Code Preview Snippet */}
                <div className="bg-[#0D1117] rounded p-2 border border-[#30363D] font-mono text-[11px] text-[#9DA7B3] line-clamp-2 overflow-hidden mb-2">
                  {item.sourceCode}
                </div>

                {/* Telemetry Footer */}
                {item.executionTimeMs !== undefined && (
                  <div className="flex items-center justify-between text-[11px] text-[#9DA7B3] font-mono pt-1 border-t border-[#30363D]">
                    <span>Time: {item.executionTimeMs}ms</span>
                    <span>{item.languageName}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
