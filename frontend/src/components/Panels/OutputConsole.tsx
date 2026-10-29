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
  ShieldCheck,
  Loader2,
  Globe,
  Cpu as CpuLocal,
  Lightbulb,
} from 'lucide-react'

interface OutputConsoleProps {
  result: ExecutionResult | null
  status: SubmissionStatus | null
  stdoutLogs: string
  stderrLogs: string
  onClear: () => void
  currentLanguage?: string
  currentSourceCode?: string
}

export const OutputConsole: React.FC<OutputConsoleProps> = ({
  result,
  stdoutLogs,
  stderrLogs,
  onClear,
  currentLanguage = 'java',
  currentSourceCode = '',
}) => {
  const [activeTab, setActiveTab] = useState<ConsoleTab | 'ai'>('output')
  const [isCopied, setIsCopied] = useState(false)

  // AI Explainer State
  const [allowExternalAi, setAllowExternalAi] = useState(false)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [aiResponse, setAiResponse] = useState<{
    summary: string
    complexityEstimate?: string
    suggestedFixes?: string[]
    providerName?: string
  } | null>(null)
  const [aiError, setAiError] = useState<string | null>(null)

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
      case 'ai':
        contentToCopy = aiResponse ? JSON.stringify(aiResponse, null, 2) : ''
      break
    }
    if (contentToCopy) {
      await navigator.clipboard.writeText(contentToCopy)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 1800)
    }
  }

  const handleFetchAiExplanation = async () => {
    if (!currentSourceCode.trim()) {
      setAiError('Editor has no code to analyze.')
      return
    }

    setIsAiLoading(true)
    setAiError(null)

    try {
      const res = await fetch('/api/v1/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: currentLanguage.toUpperCase(),
          sourceCode: currentSourceCode,
          compilerOutput: compilerOutput || displayStderr || undefined,
          allowExternalAi: allowExternalAi,
        }),
      })

      if (!res.ok) {
        throw new Error(`AI explainer service returned status ${res.status}`)
      }

      const data = await res.json()
      setAiResponse(data)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setAiError(err.message)
      } else {
        setAiError('Failed to fetch explanation.')
      }
    } finally {
      setIsAiLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#0c1017] text-slate-200 border-t md:border-t-0 md:border-l border-slate-800/80 overflow-hidden">
      {/* Console Tab Navigation Bar */}
      <div className="h-8 flex items-center justify-between px-2 bg-[#0c1017] border-b border-slate-800/80 text-xs select-none shrink-0">
        <div className="flex items-center gap-0.5 overflow-x-auto h-full py-0.5">
          {/* Stdout Tab */}
          <button
            onClick={() => setActiveTab('output')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'output'
                ? 'bg-[#10141e] text-slate-100 border-t-2 border-t-indigo-500 border-x border-slate-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-slate-400" />
            <span>Stdout</span>
            {displayStdout && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          {/* Stderr Tab */}
          <button
            onClick={() => setActiveTab('error')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'error'
                ? 'bg-[#10141e] text-slate-100 border-t-2 border-t-amber-500 border-x border-slate-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Stderr</span>
            {displayStderr && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                !
              </span>
            )}
          </button>

          {/* Compiler Diagnostics Tab */}
          <button
            onClick={() => setActiveTab('compiler')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'compiler'
                ? 'bg-[#10141e] text-slate-100 border-t-2 border-t-rose-500 border-x border-slate-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <FileWarning className="w-3.5 h-3.5 text-rose-400" />
            <span>Compiler Diagnostics</span>
            {compilerOutput && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                1
              </span>
            )}
          </button>

          {/* Telemetry Tab */}
          <button
            onClick={() => setActiveTab('metrics')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'metrics'
                ? 'bg-[#10141e] text-slate-100 border-t-2 border-t-cyan-500 border-x border-slate-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Telemetry</span>
          </button>

          {/* AI Explainer Tab */}
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-[#10141e] text-slate-100 border-t-2 border-t-violet-500 border-x border-slate-800/80 font-semibold'
                : 'text-slate-400 hover:text-violet-300 hover:bg-slate-900/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>AI Explainer</span>
          </button>
        </div>

        {/* Action Controls: Copy & Clear */}
        <div className="flex items-center gap-1 py-1 shrink-0">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 h-6 px-2 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors cursor-pointer text-xs"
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
            className="flex items-center gap-1 h-6 px-2 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors cursor-pointer text-xs"
            title="Clear console output"
            aria-label="Clear Console"
          >
            <Trash2 className="w-3 h-3" />
            <span className="text-[11px] hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Main Console Content View */}
      <div className="flex-1 p-3.5 overflow-y-auto font-mono text-xs select-text bg-[#0e131d]">
        {/* 1. STDOUT */}
        {activeTab === 'output' && (
          <div>
            {displayStdout ? (
              <pre className="text-emerald-300/90 whitespace-pre-wrap leading-relaxed font-mono">
                {displayStdout}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-52 text-slate-500 gap-2.5 font-sans">
                <div className="w-10 h-10 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center">
                  <Terminal className="w-5 h-5 text-slate-600" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs text-slate-400 font-medium">Ready for Execution</p>
                  <p className="text-[11px] text-slate-600">
                    Click <strong className="text-slate-400">Run</strong> or press{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[10px]">
                      Ctrl+↵
                    </kbd>{' '}
                    to compile and execute in sandbox.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. STDERR */}
        {activeTab === 'error' && (
          <div>
            {displayStderr ? (
              <pre className="text-amber-300 whitespace-pre-wrap leading-relaxed font-mono">
                {displayStderr}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-52 text-slate-500 gap-2 font-sans">
                <AlertTriangle className="w-7 h-7 text-slate-700" />
                <p className="text-xs text-slate-500">No runtime error or standard error generated.</p>
              </div>
            )}
          </div>
        )}

        {/* 3. COMPILER DIAGNOSTICS */}
        {activeTab === 'compiler' && (
          <div>
            {compilerOutput ? (
              <pre className="text-rose-300 whitespace-pre-wrap leading-relaxed font-mono">
                {compilerOutput}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-52 text-slate-500 gap-2 font-sans">
                <FileWarning className="w-7 h-7 text-slate-700" />
                <p className="text-xs text-slate-500">No compiler diagnostics or build errors.</p>
              </div>
            )}
          </div>
        )}

        {/* 4. TELEMETRY & RUNTIME METRICS */}
        {activeTab === 'metrics' && (
          <div className="space-y-3 font-sans">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-lg bg-[#121824] border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Execution Time</span>
                </div>
                <div className="text-sm font-bold text-white font-mono">
                  {metrics ? `${metrics.executionTimeMs} ms` : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#121824] border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Memory Usage</span>
                </div>
                <div className="text-sm font-bold text-white font-mono">
                  {metrics
                    ? `${(metrics.memoryUsedBytes / (1024 * 1024)).toFixed(2)} MB`
                    : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#121824] border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <Hash className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Exit Code</span>
                </div>
                <div className="text-sm font-bold text-white font-mono">
                  {metrics !== undefined ? metrics.exitCode : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#121824] border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                  <Cpu className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sandbox Engine</span>
                </div>
                <div className="text-xs font-semibold text-amber-300">
                  {result?.isSimulation ? 'Mock (Simulated)' : 'Spring Boot Sandbox'}
                </div>
              </div>
            </div>

            {/* Submission Tracking Details */}
            {result?.submissionId && (
              <div className="p-3 rounded-lg bg-[#121824] border border-slate-800 text-[11px] text-slate-400 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Submission Tracking ID:</span>
                  <span className="font-mono text-slate-300 font-semibold">{result.submissionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Completed At:</span>
                  <span className="font-mono text-slate-300">{result.completedAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Container Isolation:</span>
                  <span className="text-emerald-400 font-medium">
                    {result.metrics?.sandboxed ? 'Enforced Linux Container' : 'Development Virtual Sandbox'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. PRIVACY-FIRST AI EXPLAINER */}
        {activeTab === 'ai' && (
          <div className="space-y-3 font-sans">
            {/* Privacy Notice Banner */}
            <div className="p-3 rounded-lg bg-[#121824] border border-slate-800 text-xs space-y-2">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Privacy-First AI Architecture</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                By default, code is analyzed locally on this system using syntax patterns and heuristics without
                transmitting your code to third parties.
              </p>

              <label className="flex items-center gap-2 pt-1 text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allowExternalAi}
                  onChange={(e) => setAllowExternalAi(e.target.checked)}
                  className="w-3.5 h-3.5 accent-indigo-500 rounded cursor-pointer"
                />
                <span className="text-[11px] text-slate-300">
                  Allow sending code to configured external LLM provider (Groq)
                </span>
              </label>
            </div>

            {/* Action Trigger */}
            <button
              onClick={handleFetchAiExplanation}
              disabled={isAiLoading}
              className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {isAiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>
                    {allowExternalAi ? 'Querying Groq Cloud LLM...' : 'Analyzing Code Patterns Locally...'}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Explain Code & Diagnostics</span>
                </>
              )}
            </button>

            {aiError && (
              <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="p-3.5 bg-[#121824] rounded-lg border border-slate-800 space-y-3 text-xs">
                {/* Active Provider Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Analysis Result</span>
                  {aiResponse.providerName?.toLowerCase().includes('groq') ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-950/60 border border-violet-700/60 text-violet-300 text-[10px] font-semibold">
                      <Globe className="w-2.5 h-2.5" />
                      ⚡ Groq AI (LLM)
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-[10px] font-semibold">
                      <CpuLocal className="w-2.5 h-2.5" />
                      🔧 Local Heuristic Engine
                    </span>
                  )}
                </div>

                {/* Summary */}
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 mb-1 flex items-center gap-1.5">
                    Summary
                  </h4>
                  <p className="text-slate-200 leading-relaxed font-sans">{aiResponse.summary}</p>
                </div>

                {/* Complexity Estimate */}
                {aiResponse.complexityEstimate && (
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 mb-1">
                      Estimated Complexity
                    </h4>
                    <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-800/80 text-cyan-300 font-mono text-[11px]">
                      {aiResponse.complexityEstimate}
                    </span>
                  </div>
                )}

                {/* Suggested Fixes / Logic Highlights */}
                {aiResponse.suggestedFixes && aiResponse.suggestedFixes.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                      Key Insights & Suggestions
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1 font-sans">
                      {aiResponse.suggestedFixes.map((fix, idx) => (
                        <li key={idx} className="leading-relaxed">{fix}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono">
                  Engine: {aiResponse.providerName || 'Local Pattern Engine'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compact Status Strip at Console Bottom */}
      <div className="h-6 flex items-center justify-between px-3 bg-[#0a0d14] border-t border-slate-800/80 text-[11px] text-slate-500 font-mono shrink-0 select-none">
        <div className="flex items-center gap-3">
          <span>
            Duration: <strong className="text-slate-300">{metrics ? `${metrics.executionTimeMs}ms` : '0ms'}</strong>
          </span>
          <span>
            Memory: <strong className="text-slate-300">{metrics ? `${(metrics.memoryUsedBytes / (1024 * 1024)).toFixed(1)}MB` : '0MB'}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400/90">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="hidden sm:inline">Engine: CloudCompile Virtual Sandbox</span>
        </div>
      </div>
    </div>
  )
}

