import { useState, useEffect, useCallback, useTransition } from 'react'
import type {
  ExecutionResult,
  LanguageId,
  SubmissionHistoryItem,
  SubmissionRequest,
  SubmissionStatus,
} from './types'
import { SUPPORTED_LANGUAGES } from './constants/languages'
import { mockExecutionService } from './services/mockExecutionService'
import { Navbar } from './components/Header/Navbar'
import { ActionToolbar } from './components/Controls/ActionToolbar'
import { CodeEditor } from './components/Editor/CodeEditor'
import { StdinPanel } from './components/Panels/StdinPanel'
import { OutputConsole } from './components/Panels/OutputConsole'
import { HistoryDrawer } from './components/History/HistoryDrawer'

export function App() {
  const [, startTransition] = useTransition()
  // Active Language & Code
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageId>('java')
  const [code, setCode] = useState<string>(
    SUPPORTED_LANGUAGES.java.starterCode
  )
  const [stdin, setStdin] = useState<string>(
    SUPPORTED_LANGUAGES.java.sampleStdin || ''
  )

  // Layout & Drawers
  const [isStdinOpen, setIsStdinOpen] = useState<boolean>(true)
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false)

  // Execution & Logs
  const [status, setStatus] = useState<SubmissionStatus | null>(null)
  const [currentSubmissionId, setCurrentSubmissionId] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null)
  const [stdoutLogs, setStdoutLogs] = useState<string>('')
  const [stderrLogs, setStderrLogs] = useState<string>('')

  // History State
  const [history, setHistory] = useState<SubmissionHistoryItem[]>([])

  // Language Change Handler
  const handleSelectLanguage = (newLang: LanguageId) => {
    setSelectedLanguage(newLang)
    setCode(SUPPORTED_LANGUAGES[newLang].starterCode)
    setStdin(SUPPORTED_LANGUAGES[newLang].sampleStdin || '')
    // Reset output when switching language
    setStatus(null)
    setExecutionResult(null)
    setStdoutLogs('')
    setStderrLogs('')
  }

  // Reset to Active Language Boilerplate
  const handleResetCode = () => {
    setCode(SUPPORTED_LANGUAGES[selectedLanguage].starterCode)
  }

  // Clear Console Outputs
  const handleClearConsole = () => {
    setExecutionResult(null)
    setStdoutLogs('')
    setStderrLogs('')
    setStatus(null)
  }

  // Stop / Cancel Execution
  const handleStop = () => {
    if (currentSubmissionId) {
      mockExecutionService.cancelSubmission(currentSubmissionId)
      setIsRunning(false)
      setStatus('INFRASTRUCTURE_ERROR')
    }
  }

  // Run Submission
  const handleRun = useCallback(async () => {
    if (isRunning) return

    const submissionId = mockExecutionService.generateSubmissionId()
    setCurrentSubmissionId(submissionId)
    setIsRunning(true)
    setStatus('QUEUED')
    setExecutionResult(null)
    setStdoutLogs('')
    setStderrLogs('')

    const request: SubmissionRequest = {
      id: submissionId,
      language: selectedLanguage,
      sourceCode: code,
      stdin: stdin,
      limits: {
        timeoutSeconds: 5,
        memoryMb: 256,
        maxOutputBytes: 524288,
      },
      createdAt: new Date().toISOString(),
    }

    try {
      const result = await mockExecutionService.executeSubmission(request, {
        onStatusChange: (newStatus) => {
          setStatus(newStatus)
        },
        onStdoutChunk: (chunk) => {
          setStdoutLogs((prev) => prev + chunk)
        },
        onStderrChunk: (chunk) => {
          setStderrLogs((prev) => prev + chunk)
        },
      })

      setExecutionResult(result)
      setStatus(result.status)

      // Add to Session History
      const historyEntry: SubmissionHistoryItem = {
        id: result.submissionId,
        language: selectedLanguage,
        languageName: SUPPORTED_LANGUAGES[selectedLanguage].name,
        status: result.status,
        sourceCode: code,
        stdin: stdin,
        stdout: result.stdout,
        stderr: result.stderr,
        compilerOutput: result.compilerOutput,
        executionTimeMs: result.metrics?.executionTimeMs,
        timestamp: new Date().toLocaleTimeString(),
      }
      setHistory((prev) => [historyEntry, ...prev.slice(0, 19)]) // Retain up to 20 past runs
    } catch (err: unknown) {
      console.error('Execution invocation error:', err)
      setStatus('INFRASTRUCTURE_ERROR')
    } finally {
      setIsRunning(false)
    }
  }, [isRunning, selectedLanguage, code, stdin])

  // Restore Submission from History
  const handleSelectHistorySubmission = (item: SubmissionHistoryItem) => {
    setSelectedLanguage(item.language)
    setCode(item.sourceCode)
    setStdin(item.stdin)
    setStatus(item.status)
    setExecutionResult({
      submissionId: item.id,
      status: item.status,
      stdout: item.stdout,
      stderr: item.stderr,
      compilerOutput: item.compilerOutput,
      completedAt: item.timestamp,
      isSimulation: true,
      metrics: item.executionTimeMs
        ? {
            executionTimeMs: item.executionTimeMs,
            memoryUsedBytes: 20 * 1024 * 1024,
            exitCode: item.status === 'ACCEPTED' ? 0 : 1,
            sandboxed: false,
          }
        : undefined,
    })
    setIsHistoryOpen(false)
  }

  // Keyboard shortcut (Escape to close history drawer)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isHistoryOpen) {
        setIsHistoryOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isHistoryOpen])

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* 1. Global Header with Simulation Banner */}
      <Navbar
        onToggleHistory={() => startTransition(() => setIsHistoryOpen((prev) => !prev))}
        historyCount={history.length}
        isHistoryOpen={isHistoryOpen}
      />

      {/* 2. Action Controls Toolbar */}
      <ActionToolbar
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
        onRun={handleRun}
        onStop={handleStop}
        onResetCode={handleResetCode}
        onClearConsole={handleClearConsole}
        onToggleStdin={() => setIsStdinOpen((prev) => !prev)}
        isStdinOpen={isStdinOpen}
        status={status}
        isRunning={isRunning}
      />

      {/* 3. Main Workspace: Split Pane (Editor + Stdin vs Output Console) */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Left Side: Code Editor & Optional Stdin Drawer */}
        <section
          className="flex-1 flex flex-col min-w-0 h-1/2 md:h-full overflow-hidden"
          aria-label="Code Editor Panel"
        >
          <div className="flex-1 overflow-hidden relative">
            <CodeEditor
              code={code}
              onChange={setCode}
              languageConfig={SUPPORTED_LANGUAGES[selectedLanguage]}
              onRunShortcut={handleRun}
              readOnly={isRunning}
            />
          </div>

          {/* Stdin Drawer */}
          <StdinPanel
            stdin={stdin}
            onChange={setStdin}
            onClear={() => setStdin('')}
            onLoadSample={() =>
              setStdin(SUPPORTED_LANGUAGES[selectedLanguage].sampleStdin || '')
            }
            onClose={() => setIsStdinOpen(false)}
            isOpen={isStdinOpen}
          />
        </section>

        {/* Right Side: Output & Diagnostics Console */}
        <section
          className="w-full md:w-[45%] lg:w-[40%] xl:w-[38%] h-1/2 md:h-full flex flex-col overflow-hidden"
          aria-label="Output & Diagnostics Panel"
        >
          <OutputConsole
            result={executionResult}
            status={status}
            stdoutLogs={stdoutLogs}
            stderrLogs={stderrLogs}
            onClear={handleClearConsole}
          />
        </section>
      </main>

      {/* 4. Sliding History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectSubmission={handleSelectHistorySubmission}
        onClearHistory={() => setHistory([])}
      />
    </div>
  )
}

export default App
