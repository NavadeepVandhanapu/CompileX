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
    <div className="flex flex-col h-40 bg-[#0c1017] border-t border-slate-800/80 text-slate-200 shrink-0 select-none">
      {/* Stdin Header */}
      <div className="h-8 flex items-center justify-between px-3 bg-[#0e131d] border-b border-slate-800/80 text-xs shrink-0">
        <div className="flex items-center gap-2 text-slate-300 font-medium">
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span>Standard Input (stdin)</span>
          <span className="text-[10px] font-mono text-slate-500 px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800">
            {byteCount} / {maxBytes / 1024} KB
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1 text-[11px] font-medium text-indigo-300 hover:text-indigo-200 bg-indigo-950/40 hover:bg-indigo-900/50 px-2 py-0.5 rounded border border-indigo-500/30 transition-colors cursor-pointer"
            title="Load sample input for active language"
          >
            <RotateCcw className="w-2.5 h-2.5 text-indigo-400" />
            <span>Load Sample</span>
          </button>

          <button
            onClick={onClear}
            disabled={!stdin}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded hover:bg-slate-800 transition-colors disabled:opacity-40 cursor-pointer"
            title="Clear stdin content"
          >
            <Trash2 className="w-2.5 h-2.5" />
            <span>Clear</span>
          </button>

          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Collapse standard input drawer"
            aria-label="Close Stdin Drawer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stdin Textarea */}
      <div className="flex-1 p-2 bg-[#0c1017]">
        <textarea
          value={stdin}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter input to pass to standard input (Scanner, sys.stdin, cin, scanf)..."
          aria-label="Standard input data"
          className="w-full h-full p-2 bg-[#10141e] text-slate-100 font-mono text-xs rounded border border-slate-800/90 focus:outline-none focus:border-indigo-500/70 resize-none placeholder:text-slate-600 leading-relaxed"
        />
      </div>
    </div>
  )
}

