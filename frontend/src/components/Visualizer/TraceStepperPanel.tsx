import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, AlertTriangle, Layers, Database, Code2 } from 'lucide-react'
import type { ExecutionTrace, TraceStep } from '../../types'

interface TraceStepperPanelProps {
  trace?: ExecutionTrace
  onLineChange?: (line: number) => void
}

export const TraceStepperPanel: React.FC<TraceStepperPanelProps> = ({ trace, onLineChange }) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0)

  if (!trace || !trace.steps || trace.steps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[#0c1017] border border-slate-800/80 rounded-lg">
        <div className="w-12 h-12 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center mb-3">
          <Code2 className="w-6 h-6 text-slate-600" />
        </div>
        <h3 className="text-sm font-semibold text-slate-200 mb-1">No Execution Trace Captured</h3>
        <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
          To inspect step-by-step variables, function calls, and line-by-line execution, check{' '}
          <span className="text-indigo-400 font-medium">"Capture Trace"</span> in the toolbar before running your code.
        </p>
      </div>
    )
  }

  const steps = trace.steps
  const currentStep: TraceStep = steps[currentStepIdx] || steps[0]

  const handleStepForward = () => {
    if (currentStepIdx < steps.length - 1) {
      const nextIdx = currentStepIdx + 1
      setCurrentStepIdx(nextIdx)
      onLineChange?.(steps[nextIdx].lineNumber)
    }
  }

  const handleStepBackward = () => {
    if (currentStepIdx > 0) {
      const prevIdx = currentStepIdx - 1
      setCurrentStepIdx(prevIdx)
      onLineChange?.(steps[prevIdx].lineNumber)
    }
  }

  const handleReset = () => {
    setCurrentStepIdx(0)
    onLineChange?.(steps[0].lineNumber)
  }

  return (
    <div className="flex flex-col h-full bg-[#0c1017] border border-slate-800/80 rounded-lg overflow-hidden p-4">
      {/* Truncation Notice */}
      {trace.isTruncated && (
        <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-800/80 text-amber-300 text-xs px-3 py-2 rounded-md mb-3">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Trace was truncated at {steps.length} steps to respect execution safety and memory limits.
          </span>
        </div>
      )}

      {/* Header and Step Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 rounded">
            Line {currentStep.lineNumber}
          </span>
          <span className="text-xs text-slate-300 font-medium">
            Event: <span className="text-indigo-300 font-mono">{currentStep.event}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReset}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
            title="Reset to Start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleStepBackward}
            disabled={currentStepIdx === 0}
            className="p-1 rounded-md hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent text-slate-300 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
            title="Step Back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono text-[11px] text-slate-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
            {currentStepIdx + 1} / {steps.length}
          </span>
          <button
            onClick={handleStepForward}
            disabled={currentStepIdx >= steps.length - 1}
            className="p-1 rounded-md hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent text-slate-300 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
            title="Step Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Inspection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 overflow-y-auto mt-3">
        {/* Variables Inspector */}
        <div className="flex flex-col bg-[#10141e] border border-slate-800/80 rounded-md p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2 border-b border-slate-800/80 pb-1.5">
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span>Variables Snapshot</span>
          </div>

          {currentStep.variables && currentStep.variables.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-800">
                    <th className="pb-1.5 font-normal">Name</th>
                    <th className="pb-1.5 font-normal">Type</th>
                    <th className="pb-1.5 font-normal">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {currentStep.variables.map((v, i) => (
                    <tr key={i} className="hover:bg-slate-900/50">
                      <td className="py-1 text-indigo-300 font-medium">{v.name}</td>
                      <td className="py-1 text-slate-400 text-[11px]">{v.type || 'unknown'}</td>
                      <td className="py-1 text-emerald-400 max-w-[150px] truncate" title={v.value}>
                        {v.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <span className="text-slate-500 text-xs italic my-auto text-center">No local variables active</span>
          )}
        </div>

        {/* Call Stack & Context */}
        <div className="flex flex-col bg-[#10141e] border border-slate-800/80 rounded-md p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2 border-b border-slate-800/80 pb-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Call Stack Frames</span>
          </div>

          {currentStep.callStack && currentStep.callStack.length > 0 ? (
            <div className="space-y-1.5 overflow-y-auto">
              {currentStep.callStack.map((frame, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs font-mono p-1.5 rounded bg-[#121824] border border-slate-800"
                >
                  <span className="text-slate-200">{frame.functionName}()</span>
                  <span className="text-slate-500 text-[11px]">line {frame.lineNumber}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs font-mono p-2 rounded bg-[#121824] border border-slate-800 text-slate-400">
              Function: <span className="text-slate-200 font-medium">{currentStep.functionName || '<module/main>'}</span>
            </div>
          )}

          {currentStep.output && (
            <div className="mt-3 pt-2 border-t border-slate-800/80">
              <span className="text-[11px] text-slate-400 block mb-1">Standard Output at this step:</span>
              <pre className="text-xs font-mono text-emerald-300 bg-[#121824] p-2 rounded max-h-20 overflow-y-auto">
                {currentStep.output}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

