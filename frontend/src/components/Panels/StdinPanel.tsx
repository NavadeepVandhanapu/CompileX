import React from 'react'
import { Terminal, RotateCcw, Trash2, X } from 'lucide-react'

interface StdinPanelProps {
  stdin: string
  onChange: (value: string) => void
  onClear: () => void
  onLoadSample: () => void
  onClose: () => void
  isOpen: boolean
}

export const StdinPanel: React.FC<StdinPanelProps> = ({
  stdin,
  onChange,
  onClear,
  onLoadSample,
  onClose,
  isOpen,
}) => {
  if (!isOpen) return null

  const byteCount = new Blob([stdin]).size
  const maxBytes = 256 * 1024 // 256 KB reference limit

  return (
    <div className="flex flex-col h-40 bg-[#0D1117] border-t border-[#30363D] text-[#E6EDF3] shrink-0 select-none font-sans">
      {/* Stdin Header */}
      <div className="h-8 flex items-center justify-between px-3 bg-[#161B22] border-b border-[#30363D] text-xs shrink-0">
        <div className="flex items-center gap-2 text-[#E6EDF3] font-medium">
          <Terminal className="w-3.5 h-3.5 text-[#2F81F7]" />
          <span>Standard Input (stdin)</span>
          <span className="text-[10px] font-mono text-[#9DA7B3] px-1.5 py-0.2 rounded bg-[#0D1117] border border-[#30363D]">
            {byteCount} / {maxBytes / 1024} KB
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1 text-[11px] font-mono text-[#E6EDF3] bg-[#21262D] hover:bg-[#30363D] px-2 py-0.5 rounded border border-[#30363D] transition-colors cursor-pointer"
            title="Load sample input for active language"
          >
            <RotateCcw className="w-2.5 h-2.5 text-[#9DA7B3]" />
            <span>Load Sample</span>
          </button>

          <button
            onClick={onClear}
            disabled={!stdin}
            className="flex items-center gap-1 text-[11px] font-mono text-[#9DA7B3] hover:text-[#E6EDF3] px-2 py-0.5 rounded hover:bg-[#21262D] transition-colors disabled:opacity-40 cursor-pointer"
            title="Clear stdin content"
          >
            <Trash2 className="w-2.5 h-2.5" />
            <span>Clear</span>
          </button>

          <button
            onClick={onClose}
            className="p-1 rounded text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D] transition-colors cursor-pointer"
            title="Close stdin panel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stdin Textarea */}
      <textarea
        value={stdin}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter standard input passed to your program at runtime..."
        className="flex-1 w-full p-3 bg-[#0D1117] text-[#E6EDF3] font-mono text-xs resize-none focus:outline-none placeholder:text-[#484F58] leading-relaxed selection:bg-[#2F81F7]/30"
      />
    </div>
  )
}
