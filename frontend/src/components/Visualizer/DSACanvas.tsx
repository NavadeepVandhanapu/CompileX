import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Shuffle, Search, BarChart3 } from 'lucide-react'
import type { DsaAlgorithmType, DsaStep } from '../../types'
import { DsaEngine } from '../../services/dsaEngine'

const ALGORITHMS: { id: DsaAlgorithmType; name: string; description: string }[] = [
  { id: 'BUBBLE_SORT', name: 'Bubble Sort', description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if in wrong order.' },
  { id: 'SELECTION_SORT', name: 'Selection Sort', description: 'Finds the minimum element from the unsorted part and puts it at the beginning.' },
  { id: 'INSERTION_SORT', name: 'Insertion Sort', description: 'Builds the final sorted array one item at a time by inserting into proper position.' },
  { id: 'BINARY_SEARCH', name: 'Binary Search', description: 'Search a sorted array by repeatedly dividing the search interval in half.' },
]

export const DSACanvas: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<DsaAlgorithmType>('BUBBLE_SORT')
  const [inputArrayStr, setInputArrayStr] = useState('25, 12, 89, 45, 6, 33, 71, 18')
  const [targetValue, setTargetValue] = useState<number>(33)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState(1) // 1x default

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Parse user input array
  const parsedArray = useMemo(() => {
    return inputArrayStr
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n))
  }, [inputArrayStr])

  // Generate deterministic steps
  const steps: DsaStep[] = useMemo(() => {
    return DsaEngine.generateSteps(algorithm, parsedArray, targetValue)
  }, [algorithm, parsedArray, targetValue])

  // Reset step index when algorithm or input changes
  useEffect(() => {
    setCurrentStepIndex(0)
    setIsPlaying(false)
  }, [algorithm, parsedArray, targetValue])

  const currentStep: DsaStep | undefined = steps[currentStepIndex] || steps[0]

  // Playback timer loop
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(100, Math.floor(1000 / playbackSpeed))
      timerRef.current = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false)
            return prev
          }
          return prev + 1
        })
      }, intervalMs)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isPlaying, playbackSpeed, steps.length])

  const handlePlayPause = () => {
    if (currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(0)
    }
    setIsPlaying(!isPlaying)
  }

  const handleStepForward = () => {
    setIsPlaying(false)
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1)
    }
  }

  const handleStepBackward = () => {
    setIsPlaying(false)
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1)
    }
  }

  const handleReset = () => {
    setIsPlaying(false)
    setCurrentStepIndex(0)
  }

  const generateRandomArray = () => {
    const size = 8
    const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10)
    setInputArrayStr(arr.join(', '))
    if (algorithm === 'BINARY_SEARCH') {
      setTargetValue(arr[Math.floor(Math.random() * arr.length)])
    }
  }

  // Calculate maximum value for bar height scaling
  const maxValue = useMemo(() => {
    if (!currentStep || currentStep.array.length === 0) return 100
    return Math.max(...currentStep.array, 10)
  }, [currentStep])

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-lg overflow-hidden p-4">
      {/* Header & Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <h2 className="text-sm font-semibold text-slate-100">Interactive DSA Visualizer</h2>
        </div>

        {/* Algorithm Select */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Algorithm:</label>
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as DsaAlgorithmType)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            {ALGORITHMS.map((algo) => (
              <option key={algo.id} value={algo.id}>
                {algo.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Input Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 py-3 border-b border-slate-800 text-xs">
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-slate-400 flex items-center justify-between">
            <span>Array Elements (comma separated):</span>
            <button
              onClick={generateRandomArray}
              className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[11px]"
            >
              <Shuffle className="w-3 h-3" /> Randomize
            </button>
          </label>
          <input
            type="text"
            value={inputArrayStr}
            onChange={(e) => setInputArrayStr(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            placeholder="e.g. 25, 12, 89, 45, 6"
          />
        </div>

        {algorithm === 'BINARY_SEARCH' && (
          <div className="flex flex-col gap-1">
            <label className="text-slate-400 flex items-center gap-1">
              <Search className="w-3 h-3 text-cyan-400" /> Target Value:
            </label>
            <input
              type="number"
              value={targetValue}
              onChange={(e) => setTargetValue(parseInt(e.target.value, 10) || 0)}
              className="bg-slate-800 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:outline-none focus:border-cyan-500"
            />
          </div>
        )}
      </div>

      {/* Visual Canvas */}
      <div className="flex-1 flex flex-col justify-end items-center p-6 bg-slate-950/70 rounded-lg my-3 min-h-[220px]">
        {currentStep && currentStep.array.length > 0 ? (
          <div className="flex items-end justify-center gap-3 w-full max-w-2xl h-44 pb-4">
            {currentStep.array.map((val, idx) => {
              const isComparing = currentStep.eventType === 'COMPARE' && currentStep.indices.includes(idx)
              const isSwapping = currentStep.eventType === 'SWAP' && currentStep.indices.includes(idx)
              const isVisiting = currentStep.eventType === 'VISIT' && currentStep.indices.includes(idx)
              const isFound = currentStep.eventType === 'FOUND' && currentStep.indices.includes(idx)
              const isSorted = currentStep.eventType === 'SORTED' && currentStep.indices.includes(idx)

              // Binary search range check
              const inSearchRange =
                currentStep.searchRange == null ||
                (idx >= currentStep.searchRange[0] && idx <= currentStep.searchRange[1])

              let barColor = 'bg-slate-700'
              if (isFound) {
                barColor = 'bg-emerald-500 shadow-lg shadow-emerald-500/30'
              } else if (isSwapping) {
                barColor = 'bg-purple-500 shadow-lg shadow-purple-500/30'
              } else if (isComparing) {
                barColor = 'bg-amber-500 shadow-lg shadow-amber-500/30'
              } else if (isVisiting) {
                barColor = 'bg-cyan-500 shadow-lg shadow-cyan-500/30'
              } else if (isSorted) {
                barColor = 'bg-teal-500/80'
              }

              const heightPercent = Math.max(15, Math.min(100, (val / maxValue) * 100))

              return (
                <div
                  key={idx}
                  className={`flex flex-col items-center transition-all duration-200 flex-1 max-w-[50px] ${
                    inSearchRange ? 'opacity-100' : 'opacity-25'
                  }`}
                >
                  <span className="text-[11px] font-mono text-slate-300 mb-1">{val}</span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-md transition-all duration-200 ${barColor}`}
                  />
                  <span className="text-[10px] font-mono text-slate-500 mt-1">[{idx}]</span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-slate-500 text-xs">No elements to display.</div>
        )}

        {/* Step Explanation Banner */}
        <div className="w-full bg-slate-900/90 border border-slate-800 rounded-md p-2.5 text-center mt-2">
          <p className="text-xs text-indigo-200 font-medium">
            {currentStep?.description || 'Select an algorithm to begin.'}
          </p>
        </div>
      </div>

      {/* Control Bar: Stepper & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-300">
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReset}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleStepBackward}
            disabled={currentStepIndex === 0}
            className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent"
            title="Step Backward"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handlePlayPause}
            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium flex items-center gap-1"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={handleStepForward}
            disabled={currentStepIndex >= steps.length - 1}
            className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent"
            title="Step Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-[11px] text-slate-400">
            Step {currentStepIndex + 1} / {steps.length}
          </span>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Speed:</span>
            <input
              type="range"
              min="0.25"
              max="3"
              step="0.25"
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className="w-20 accent-indigo-500 cursor-pointer"
            />
            <span className="text-[11px] font-mono text-slate-300 w-8">{playbackSpeed}x</span>
          </div>
        </div>
      </div>
    </div>
  )
}
