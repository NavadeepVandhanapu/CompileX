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
    <div className="flex flex-col h-full bg-[#14161d] text-slate-200 border-t md:border-t-0 md:border-l border-slate-800">
      {/* Console Tab Navigation */}
      <div className="flex items-center justify-between px-2 bg-slate-950/90 border-b border-slate-800 text-xs select-none">
        <div className="flex items-center gap-1 overflow-x-auto py-1">
          <button
            onClick={() => setActiveTab('output')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'metrics'
                ? 'bg-slate-800 text-cyan-400 border border-slate-700/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetry</span>
          </button>

          {/* Privacy-First AI Code Explainer Tab */}
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-700/60 shadow-sm'
                : 'text-indigo-400/80 hover:text-indigo-300 hover:bg-indigo-950/30'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Explainer</span>
          </button>
        </div>

        {/* Console Action Buttons */}
        <div className="flex items-center gap-1 py-1">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors cursor-pointer"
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
            className="flex items-center gap-1 px-2 py-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors cursor-pointer"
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
                  {result?.isSimulation ? 'Mock (Simulated)' : 'Spring Boot Sandbox'}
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
                  <span className="text-emerald-400/90 font-medium">
                    {result.metrics?.sandboxed ? 'Enforced Linux Container' : 'Development Virtual Sandbox'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Explainer Panel */}
        {activeTab === 'ai' && (
          <div className="p-3 space-y-3 font-sans">
            {/* Privacy Notice Banner */}
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Privacy-First AI Architecture</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                External AI providers are disabled by default. CloudCompile analyzes syntax, loops, and heuristics
                locally without transmitting your code to third parties.
              </p>

              <label className="flex items-center gap-2 pt-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowExternalAi}
                  onChange={(e) => setAllowExternalAi(e.target.checked)}
                  className="w-3.5 h-3.5 accent-indigo-500 rounded cursor-pointer"
                />
                <span className="text-[11px]">Allow sending code to configured external LLM provider</span>
              </label>
            </div>

            {/* Action Trigger */}
            <button
              onClick={handleFetchAiExplanation}
              disabled={isAiLoading}
              className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              {isAiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {allowExternalAi ? 'Sending to Groq AI...' : 'Analyzing Code Structure...'}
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
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-xs">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-3 text-xs">
                {/* Provider Badge */}
                <div className="flex items-center gap-1.5">
                  {aiResponse.providerName?.toLowerCase().includes('groq') ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-950/70 border border-violet-700/60 text-violet-300 text-[10px] font-semibold">
                      <Globe className="w-2.5 h-2.5" />
                      Groq AI
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-[10px] font-semibold">
                      <CpuLocal className="w-2.5 h-2.5" />
                      Local Heuristic
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 mb-1">
                    Summary
                  </h4>
                  <p className="text-slate-200 leading-relaxed font-sans">{aiResponse.summary}</p>
                </div>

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

                {aiResponse.suggestedFixes && aiResponse.suggestedFixes.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                      Suggestions & Analysis
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1 font-sans">
                      {aiResponse.suggestedFixes.map((fix, idx) => (
                        <li key={idx}>{fix}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono">
                  Engine: {aiResponse.providerName || 'Deterministic Pattern Analyzer'}
                </div>
              </div>
            )}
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
        <div className="flex items-center gap-1.5 text-emerald-400/90">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Stage 6-8: CloudCompile Engine</span>
        </div>
      </div>
    </div>
  )
}
