import React, { useState } from 'react'
import type { ConsoleTab, ExecutionResult, SubmissionStatus } from '../../types'
import {
  Terminal,
  AlertTriangle,
  FileWarning,
  Activity,
  Copy,
  Check,
  Trash2,
  Cpu,
  Clock,
  HardDrive,
  Hash,
  Sparkles,
} from 'lucide-react'

interface OutputConsoleProps {
  result: ExecutionResult | null
  status: SubmissionStatus | null
  stdoutLogs: string
  stderrLogs: string
  onClear: () => void
}

export const OutputConsole: React.FC<OutputConsoleProps> = ({
  result,
  stdoutLogs,
  stderrLogs,
  onClear,
}) => {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('output')
  const [isCopied, setIsCopied] = useState(false)

  const compilerOutput = result?.compilerOutput || ''
  const displayStdout = stdoutLogs || result?.stdout || ''
  const displayStderr = stderrLogs || result?.stderr || ''
  const metrics = result?.metrics

  const handleCopy = async () => {
    let contentToCopy = ''
    switch (activeTab) {
      case 'output':
        contentToCopy = displayStdout
        break
      case 'error':
        contentToCopy = displayStderr
        break
      case 'compiler':
        contentToCopy = compilerOutput
        break
      case 'metrics':
        contentToCopy = JSON.stringify(metrics, null, 2)
        break
    }
    if (contentToCopy) {
      await navigator.clipboard.writeText(contentToCopy)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 1800)
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#14161d] text-slate-200 border-t md:border-t-0 md:border-l border-slate-800">
      {/* Console Tab Navigation */}
      <div className="flex items-center justify-between px-2 bg-slate-950/90 border-b border-slate-800 text-xs select-none">
        <div className="flex items-center gap-1 overflow-x-auto py-1">
          <button
            onClick={() => setActiveTab('output')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'output'
                ? 'bg-slate-800 text-sky-400 border border-slate-700/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Stdout</span>
            {displayStdout && (
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('error')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'error'
                ? 'bg-slate-800 text-orange-400 border border-slate-700/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Stderr</span>
            {displayStderr && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                !
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('compiler')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'compiler'
                ? 'bg-slate-800 text-rose-400 border border-slate-700/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <FileWarning className="w-3.5 h-3.5" />
            <span>Compiler Diagnostics</span>
            {compilerOutput && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                1
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('metrics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'metrics'
                ? 'bg-slate-800 text-cyan-400 border border-slate-700/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetry</span>
          </button>

          {/* Extensible Future Feature Tab: Visualization / Explainer */}
          <button
            onClick={() => setActiveTab('visualization')}
            className={`hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'visualization'
                ? 'bg-indigo-950/70 text-indigo-300 border border-indigo-700/60'
                : 'text-slate-500 hover:text-indigo-400 hover:bg-slate-900/60'
            }`}
            title="Step-by-step execution visualization (Milestone extension)"
          >
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>Visualization (Upcoming)</span>
          </button>
        </div>

        {/* Console Action Buttons */}
        <div className="flex items-center gap-1 py-1">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors"
            title="Copy current tab content"
            aria-label="Copy Output"
          >
            {isCopied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-[11px] text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span className="text-[11px] hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          <button
            onClick={onClear}
            className="flex items-center gap-1 px-2 py-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors"
            title="Clear console output"
            aria-label="Clear Console"
          >
            <Trash2 className="w-3 h-3" />
            <span className="text-[11px] hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Console Tab Content Area */}
      <div className="flex-1 p-3 overflow-y-auto font-mono text-xs select-text">
        {activeTab === 'output' && (
          <div>
            {displayStdout ? (
              <pre className="text-emerald-300/90 whitespace-pre-wrap leading-relaxed">
                {displayStdout}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-slate-500 gap-2">
                <Terminal className="w-8 h-8 text-slate-700" />
                <p>No standard output yet. Click 'Run' to compile and execute.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'error' && (
          <div>
            {displayStderr ? (
              <pre className="text-orange-300 whitespace-pre-wrap leading-relaxed">
                {displayStderr}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-slate-500 gap-2">
                <AlertTriangle className="w-8 h-8 text-slate-700" />
                <p>No standard error output generated.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'compiler' && (
          <div>
            {compilerOutput ? (
              <pre className="text-rose-300 whitespace-pre-wrap leading-relaxed">
                {compilerOutput}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-slate-500 gap-2">
                <FileWarning className="w-8 h-8 text-slate-700" />
                <p>No compiler diagnostics or build errors.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>Execution Time</span>
                </div>
                <div className="text-sm font-bold text-white">
                  {metrics ? `${metrics.executionTimeMs} ms` : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Memory Usage</span>
                </div>
                <div className="text-sm font-bold text-white">
                  {metrics
                    ? `${(metrics.memoryUsedBytes / (1024 * 1024)).toFixed(2)} MB`
                    : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <Hash className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Exit Code</span>
                </div>
                <div className="text-sm font-bold text-white">
                  {metrics !== undefined ? metrics.exitCode : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <Cpu className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sandbox Engine</span>
                </div>
                <div className="text-xs font-semibold text-amber-300">
                  {result?.isSimulation ? 'Mock (Simulated)' : 'Docker Container'}
                </div>
              </div>
            </div>

            {/* Submission ID & Tracking */}
            {result?.submissionId && (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Submission Tracking ID:</span>
                  <span className="font-mono text-slate-300 font-semibold">{result.submissionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Completed At:</span>
                  <span className="font-mono text-slate-300">{result.completedAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Isolation Layer:</span>
                  <span className="text-amber-400/90 font-medium">Stage A Mock Worker (Virtual Sandbox)</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'visualization' && (
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300 space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Step-by-Step Code Visualization & Explainer Roadmap</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              In future milestones following backend and container sandbox verification, CloudCompile will support:
            </p>
            <ul className="list-disc list-inside text-xs text-slate-400 space-y-1 pl-1">
              <li>Interactive step-by-step AST execution stepping.</li>
              <li>Data structure animations (arrays, linked lists, trees, graphs).</li>
              <li>Integrated debug state inspections with variable watchlists.</li>
              <li>AI-powered code explainers and algorithmic complexity analysis.</li>
            </ul>
          </div>
        )}
      </div>

      {/* Telemetry Bar at Console Bottom */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono">
        <div className="flex items-center gap-3">
          <span>
            Duration: <strong className="text-slate-300">{metrics ? `${metrics.executionTimeMs}ms` : '0ms'}</strong>
          </span>
          <span>
            Memory: <strong className="text-slate-300">{metrics ? `${(metrics.memoryUsedBytes / (1024 * 1024)).toFixed(1)}MB` : '0MB'}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-amber-400/90">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <span>Stage A: Mock Sandbox</span>
        </div>
      </div>
    </div>
  )
}
