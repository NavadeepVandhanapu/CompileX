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
    <div className="flex flex-col h-full bg-[#0D1117] text-[#E6EDF3] border-t md:border-t-0 md:border-l border-[#30363D] overflow-hidden font-sans">
      {/* Console Tab Navigation Bar */}
      <div className="h-8 flex items-center justify-between px-2 bg-[#161B22] border-b border-[#30363D] text-xs select-none shrink-0">
        <div className="flex items-center gap-0.5 overflow-x-auto h-full py-0.5">
          {/* Stdout Tab */}
          <button
            onClick={() => setActiveTab('output')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'output'
                ? 'bg-[#0D1117] text-[#E6EDF3] border-t-2 border-t-[#2F81F7] border-x border-[#30363D]'
                : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-[#9DA7B3]" />
            <span>Stdout</span>
            {displayStdout && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]" />
            )}
          </button>

          {/* Stderr Tab */}
          <button
            onClick={() => setActiveTab('error')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'error'
                ? 'bg-[#0D1117] text-[#E6EDF3] border-t-2 border-t-[#D29922] border-x border-[#30363D]'
                : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#D29922]" />
            <span>Stderr</span>
            {displayStderr && (
              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#261C14] text-[#D29922] border border-[#D29922]/40">
                !
              </span>
            )}
          </button>

          {/* Compiler Diagnostics Tab */}
          <button
            onClick={() => setActiveTab('compiler')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'compiler'
                ? 'bg-[#0D1117] text-[#E6EDF3] border-t-2 border-t-[#F85149] border-x border-[#30363D]'
                : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D]'
            }`}
          >
            <FileWarning className="w-3.5 h-3.5 text-[#F85149]" />
            <span>Compiler Diagnostics</span>
            {compilerOutput && (
              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#2D1B1F] text-[#F85149] border border-[#F85149]/40">
                1
              </span>
            )}
          </button>

          {/* Telemetry Tab */}
          <button
            onClick={() => setActiveTab('metrics')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'metrics'
                ? 'bg-[#0D1117] text-[#E6EDF3] border-t-2 border-t-[#2F81F7] border-x border-[#30363D]'
                : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D]'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-[#9DA7B3]" />
            <span>Telemetry</span>
          </button>

          {/* AI Explainer Tab */}
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-1.5 px-3 h-full rounded-t text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-[#0D1117] text-[#E6EDF3] border-t-2 border-t-[#2F81F7] border-x border-[#30363D]'
                : 'text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2F81F7]" />
            <span>AI Explainer</span>
          </button>
        </div>

        {/* Action Controls: Copy & Clear */}
        <div className="flex items-center gap-1 py-1 shrink-0">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 h-6 px-2 text-[#9DA7B3] hover:text-[#E6EDF3] rounded hover:bg-[#21262D] transition-colors cursor-pointer text-xs"
            title="Copy current tab content"
            aria-label="Copy Output"
          >
            {isCopied ? (
              <>
                <Check className="w-3 h-3 text-[#3FB950]" />
                <span className="text-[11px] text-[#3FB950]">Copied</span>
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
            className="flex items-center gap-1 h-6 px-2 text-[#9DA7B3] hover:text-[#E6EDF3] rounded hover:bg-[#21262D] transition-colors cursor-pointer text-xs"
            title="Clear console output"
            aria-label="Clear Console"
          >
            <Trash2 className="w-3 h-3" />
            <span className="text-[11px] hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Main Console Content View */}
      <div className="flex-1 p-3.5 overflow-y-auto font-mono text-xs select-text bg-[#0D1117]">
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
              <div className="p-2.5 rounded bg-[#161B22] border border-[#30363D]">
                <div className="flex items-center gap-1.5 text-[#9DA7B3] text-[11px] mb-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-[#2F81F7]" />
                  <span>Execution Time</span>
                </div>
                <div className="text-sm font-semibold text-[#E6EDF3] font-mono">
                  {metrics ? `${metrics.executionTimeMs} ms` : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded bg-[#161B22] border border-[#30363D]">
                <div className="flex items-center gap-1.5 text-[#9DA7B3] text-[11px] mb-1 font-mono">
                  <HardDrive className="w-3.5 h-3.5 text-[#2F81F7]" />
                  <span>Memory Usage</span>
                </div>
                <div className="text-sm font-semibold text-[#E6EDF3] font-mono">
                  {metrics
                    ? `${(metrics.memoryUsedBytes / (1024 * 1024)).toFixed(2)} MB`
                    : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded bg-[#161B22] border border-[#30363D]">
                <div className="flex items-center gap-1.5 text-[#9DA7B3] text-[11px] mb-1 font-mono">
                  <Hash className="w-3.5 h-3.5 text-[#3FB950]" />
                  <span>Exit Code</span>
                </div>
                <div className="text-sm font-semibold text-[#E6EDF3] font-mono">
                  {metrics !== undefined ? metrics.exitCode : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded bg-[#161B22] border border-[#30363D]">
                <div className="flex items-center gap-1.5 text-[#9DA7B3] text-[11px] mb-1 font-mono">
                  <Cpu className="w-3.5 h-3.5 text-[#D29922]" />
                  <span>Sandbox Engine</span>
                </div>
                <div className="text-xs font-semibold text-[#D29922] font-mono">
                  {result?.isSimulation ? 'Mock (Simulated)' : 'Spring Boot Sandbox'}
                </div>
              </div>
            </div>

            {/* Submission Tracking Details */}
            {result?.submissionId && (
              <div className="p-3 rounded bg-[#161B22] border border-[#30363D] text-[11px] text-[#9DA7B3] space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-[#9DA7B3]">Submission Tracking ID:</span>
                  <span className="text-[#E6EDF3] font-semibold">{result.submissionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9DA7B3]">Completed At:</span>
                  <span className="text-[#E6EDF3]">{result.completedAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9DA7B3]">Container Isolation:</span>
                  <span className="text-[#3FB950] font-medium">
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
            <div className="p-3 rounded bg-[#161B22] border border-[#30363D] text-xs space-y-2">
              <div className="flex items-center gap-2 text-[#E6EDF3] font-medium">
                <ShieldCheck className="w-4 h-4 text-[#3FB950]" />
                <span>Privacy-First Code Analysis</span>
              </div>
              <p className="text-[#9DA7B3] text-[11px] leading-relaxed">
                By default, code is analyzed locally using structural heuristics without transmitting code to external services.
              </p>

              <label className="flex items-center gap-2 pt-1 text-[#E6EDF3] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allowExternalAi}
                  onChange={(e) => setAllowExternalAi(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#2F81F7] rounded cursor-pointer"
                />
                <span className="text-[11px] text-[#9DA7B3]">
                  Allow sending code to configured external LLM provider (Groq hosted inference)
                </span>
              </label>
            </div>

            {/* Action Trigger */}
            <button
              onClick={handleFetchAiExplanation}
              disabled={isAiLoading}
              className="w-full py-2 px-3 bg-[#2F81F7] hover:bg-[#388BFD] active:bg-[#1F6FEB] disabled:opacity-50 text-white rounded text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-none"
            >
              {isAiLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>
                    {allowExternalAi ? 'Querying Groq Cloud LLM...' : 'Analyzing Code Patterns Locally...'}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Explain Code & Diagnostics</span>
                </>
              )}
            </button>

            {aiError && (
              <div className="p-3 rounded bg-[#2D1B1F] border border-[#F85149]/40 text-[#F85149] text-xs">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="p-3.5 bg-[#161B22] rounded border border-[#30363D] space-y-3 text-xs">
                {/* Active Provider Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-[#9DA7B3]">Analysis Result</span>
                  {aiResponse.providerName?.toLowerCase().includes('groq') ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#21262D] border border-[#30363D] text-[#2F81F7] text-[10px] font-mono">
                      <Globe className="w-2.5 h-2.5" />
                      Groq AI
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#21262D] border border-[#30363D] text-[#3FB950] text-[10px] font-mono">
                      <CpuLocal className="w-2.5 h-2.5" />
                      Local Pattern Engine
                    </span>
                  )}
                </div>

                {/* Summary */}
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9DA7B3] mb-1 font-mono">
                    Summary
                  </h4>
                  <p className="text-[#E6EDF3] leading-relaxed font-sans">{aiResponse.summary}</p>
                </div>

                {/* Complexity Estimate */}
                {aiResponse.complexityEstimate && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9DA7B3] mb-1 font-mono">
                      Estimated Complexity
                    </h4>
                    <span className="px-2 py-0.5 rounded bg-[#0D1117] border border-[#30363D] text-[#2F81F7] font-mono text-[11px]">
                      {aiResponse.complexityEstimate}
                    </span>
                  </div>
                )}

                {/* Suggested Fixes / Logic Highlights */}
                {aiResponse.suggestedFixes && aiResponse.suggestedFixes.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9DA7B3] mb-1 font-mono flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-[#D29922]" />
                      Key Insights & Suggestions
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-[#E6EDF3] pl-1 font-sans">
                      {aiResponse.suggestedFixes.map((fix, idx) => (
                        <li key={idx} className="leading-relaxed">{fix}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-[#30363D] text-[10px] text-[#9DA7B3] font-mono">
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

