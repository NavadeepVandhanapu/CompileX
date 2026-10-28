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
    <div className="flex flex-col h-44 bg-slate-900 border-t border-slate-800 text-slate-200">
      {/* Stdin Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950/80 border-b border-slate-800 text-xs select-none">
        <div className="flex items-center gap-2 text-slate-300 font-medium">
          <Terminal className="w-3.5 h-3.5 text-sky-400" />
          <span>Standard Input (stdin)</span>
          <span className="text-[11px] text-slate-500">
            {byteCount} / {maxBytes / 1024} KB
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-2 py-0.5 rounded border border-sky-500/20 transition-colors"
            title="Load sample input for active language"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Load Sample</span>
          </button>

          <button
            onClick={onClear}
            disabled={!stdin}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded hover:bg-slate-800 transition-colors disabled:opacity-40"
            title="Clear stdin content"
          >
            <Trash2 className="w-2.5 h-2.5" />
            <span>Clear</span>
          </button>

          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Collapse standard input drawer"
            aria-label="Close Stdin Drawer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stdin Textarea */}
      <div className="flex-1 p-2">
        <textarea
          value={stdin}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter input to be passed to standard input (cin, Scanner, sys.stdin, scanf)..."
          aria-label="Standard input data"
          className="w-full h-full p-2.5 bg-slate-950 text-slate-100 font-mono text-xs rounded-md border border-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 resize-none placeholder:text-slate-600 leading-relaxed"
        />
      </div>
    </div>
  )
}
