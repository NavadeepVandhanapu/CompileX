import { useState, useEffect, useCallback, useTransition } from 'react'
import type {
  ExecutionResult,
  LanguageId,
  SavedProgram,
  SubmissionHistoryItem,
  SubmissionRequest,
  SubmissionStatus,
  User,
} from './types'
import { SUPPORTED_LANGUAGES } from './constants/languages'
import { mockExecutionService } from './services/mockExecutionService'
import { ApiExecutionService } from './services/apiExecutionService'
import { AuthService } from './services/authService'
import { Navbar } from './components/Header/Navbar'
import type { ActiveStudioTab } from './components/Header/Navbar'
import { ActionToolbar } from './components/Controls/ActionToolbar'
import { CodeEditor } from './components/Editor/CodeEditor'
import { StdinPanel } from './components/Panels/StdinPanel'
import { OutputConsole } from './components/Panels/OutputConsole'
import { HistoryDrawer } from './components/History/HistoryDrawer'
import { DSACanvas } from './components/Visualizer/DSACanvas'
import { TraceStepperPanel } from './components/Visualizer/TraceStepperPanel'
import { AuthModal } from './components/Auth/AuthModal'
import { SavedProgramsDrawer } from './components/SavedPrograms/SavedProgramsDrawer'
import { StatusBar } from './components/Status/StatusBar'
import { LandingPage } from './components/Landing/LandingPage'
import { LoginPage } from './components/Auth/LoginPage'
import { SignupPage } from './components/Auth/SignupPage'

export function App() {
  const [, startTransition] = useTransition()

  // Routing State: '/' | '/login' | '/signup' | '/ide'
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const path = window.location.pathname.toLowerCase()
    if (path === '/login' || path === '/signup' || path === '/ide') {
      return path
    }
    return '/'
  })

  // Navigation & View Mode
  const [activeTab, setActiveTab] = useState<ActiveStudioTab>('editor')
  const [useRealApi, setUseRealApi] = useState<boolean>(true)

  // Split-pane sizing for desktop
  const [editorWidthPercent, setEditorWidthPercent] = useState<number>(58)
  const [isDraggingSplitter, setIsDraggingSplitter] = useState<boolean>(false)

  // User & Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(() => AuthService.getCurrentUser())
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isSavedProgramsOpen, setIsSavedProgramsOpen] = useState(false)

  // Session verification on mount
  useEffect(() => {
    AuthService.fetchMe().then((user) => {
      if (user) {
        setCurrentUser(user)
      }
    })
  }, [])

  // Browser History popstate listener
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase()
      if (path === '/login' || path === '/signup' || path === '/ide') {
        setCurrentPath(path)
      } else {
        setCurrentPath('/')
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Navigation handler
  const navigate = useCallback(
    (path: string) => {
      let targetTab: ActiveStudioTab | null = null
      let normalizedPath = path

      if (path.includes('dsa')) {
        targetTab = 'dsa'
        normalizedPath = '/ide'
      } else if (path.includes('trace')) {
        targetTab = 'trace'
        normalizedPath = '/ide'
      } else if (path === '/ide') {
        targetTab = 'editor'
      }

      if (targetTab) {
        setActiveTab(targetTab)
      }

      if (window.location.pathname !== normalizedPath) {
        window.history.pushState({}, '', normalizedPath)
      }
      startTransition(() => {
        setCurrentPath(normalizedPath)
      })
    },
    [startTransition]
  )

  const handleLogout = useCallback(() => {
    AuthService.logout()
    setCurrentUser(null)
    navigate('/')
  }, [navigate])

  // Active Language & Code
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageId>('java')
  const [code, setCode] = useState<string>(SUPPORTED_LANGUAGES.java.starterCode)
  const [stdin, setStdin] = useState<string>(SUPPORTED_LANGUAGES.java.sampleStdin || '')
  const [isTraceRequested, setIsTraceRequested] = useState<boolean>(false)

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

  // Splitter mouse drag handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingSplitter) return
      const containerWidth = window.innerWidth
      const newPercent = Math.min(80, Math.max(25, (e.clientX / containerWidth) * 100))
      setEditorWidthPercent(newPercent)
    }

    const handleMouseUp = () => {
      if (isDraggingSplitter) {
        setIsDraggingSplitter(false)
      }
    }

    if (isDraggingSplitter) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDraggingSplitter])

  // Language Change Handler
  const handleSelectLanguage = (newLang: LanguageId) => {
    setSelectedLanguage(newLang)
    setCode(SUPPORTED_LANGUAGES[newLang].starterCode)
    setStdin(SUPPORTED_LANGUAGES[newLang].sampleStdin || '')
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
      if (!useRealApi) {
        mockExecutionService.cancelSubmission(currentSubmissionId)
      }
      setIsRunning(false)
      setStatus('INFRASTRUCTURE_ERROR')
    }
  }

  // Run Submission
  const handleRun = useCallback(async () => {
    if (isRunning) return

    setIsRunning(true)
    setStatus('QUEUED')
    setExecutionResult(null)
    setStdoutLogs('')
    setStderrLogs('')

    const subId = mockExecutionService.generateSubmissionId()
    setCurrentSubmissionId(subId)

    const request: SubmissionRequest = {
      id: subId,
      language: selectedLanguage,
      sourceCode: code,
      stdin: stdin,
      traceRequested: isTraceRequested,
      limits: {
        timeoutSeconds: 5,
        memoryMb: 256,
        maxOutputBytes: 524288,
      },
      createdAt: new Date().toISOString(),
    }

    try {
      let result: ExecutionResult

      if (useRealApi) {
        // Real Spring Boot REST API + RabbitMQ + WebSocket
        result = await ApiExecutionService.execute(
          request,
          (newStatus) => setStatus(newStatus),
          (chunk) => setStdoutLogs((prev) => prev + chunk)
        )
      } else {
        // Fallback Client Simulation
        const subId = mockExecutionService.generateSubmissionId()
        request.id = subId
        result = await mockExecutionService.executeSubmission(request, {
          onStatusChange: (newStatus) => setStatus(newStatus),
          onStdoutChunk: (chunk) => setStdoutLogs((prev) => prev + chunk),
          onStderrChunk: (chunk) => setStderrLogs((prev) => prev + chunk),
        })
      }

      setCurrentSubmissionId(result.submissionId)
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
      setHistory((prev) => [historyEntry, ...prev.slice(0, 19)])

      // If a trace was requested and captured, switch or notify
      if (result.trace) {
        setActiveTab('trace')
      }
    } catch (err: unknown) {
      console.error('Execution invocation error:', err)
      setStatus('INFRASTRUCTURE_ERROR')
      setStderrLogs((prev) => prev + (err instanceof Error ? err.message : 'Unknown execution failure'))
    } finally {
      setIsRunning(false)
    }
  }, [isRunning, useRealApi, selectedLanguage, code, stdin, isTraceRequested])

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
      isSimulation: !useRealApi,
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

  // Restore Saved Program
  const handleLoadSavedProgram = (prog: SavedProgram) => {
    const langKey = prog.language.toLowerCase() as LanguageId
    if (SUPPORTED_LANGUAGES[langKey]) {
      setSelectedLanguage(langKey)
    }
    setCode(prog.sourceCode)
    setStatus(null)
    setExecutionResult(null)
    setStdoutLogs('')
    setStderrLogs('')
  }

  // Keyboard shortcut (Escape to close modals)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isHistoryOpen) setIsHistoryOpen(false)
        if (isAuthOpen) setIsAuthOpen(false)
        if (isSavedProgramsOpen) setIsSavedProgramsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isHistoryOpen, isAuthOpen, isSavedProgramsOpen])

  // Route-based rendering for Landing, Login, and Signup
  if (currentPath === '/') {
    return (
      <LandingPage
        user={currentUser}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
    )
  }

  if (currentPath === '/login') {
    return (
      <LoginPage
        onSuccess={(user) => {
          setCurrentUser(user)
        }}
        onNavigate={navigate}
      />
    )
  }

  if (currentPath === '/signup') {
    return (
      <SignupPage
        onSuccess={(user) => {
          setCurrentUser(user)
        }}
        onNavigate={navigate}
      />
    )
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0d14] text-slate-100 overflow-hidden font-sans select-none">
      {/* 1. Global Header with Navigation & Authentication */}
      <Navbar
        onToggleHistory={() => startTransition(() => setIsHistoryOpen((prev) => !prev))}
        historyCount={history.length}
        isHistoryOpen={isHistoryOpen}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        useRealApi={useRealApi}
        onToggleApiMode={() => setUseRealApi((prev) => !prev)}
        currentUser={currentUser}
        onOpenAuth={() => navigate('/login')}
        onOpenSavedPrograms={() => setIsSavedProgramsOpen(true)}
        onLogout={handleLogout}
        onNavigate={navigate}
      />

      {/* 2. Action Controls Toolbar (only when in Code Studio or Trace mode) */}
      {activeTab !== 'dsa' && (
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
          isTraceRequested={isTraceRequested}
          onToggleTrace={() => setIsTraceRequested((prev) => !prev)}
        />
      )}

      {/* 3. Main Workspace Display depending on Active Studio Tab */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {activeTab === 'editor' && (
          <>
            {/* Desktop Resizable View / Mobile Stacked View */}
            <div className="flex-1 flex flex-col md:flex-row h-full w-full overflow-hidden">
              {/* Left Side: Code Editor & Stdin Drawer */}
              <section
                style={{ width: window.innerWidth >= 768 ? `${editorWidthPercent}%` : '100%' }}
                className="flex flex-col min-w-0 h-1/2 md:h-full overflow-hidden"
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

              {/* Draggable Vertical Splitter Divider on Desktop */}
              <div
                onMouseDown={() => setIsDraggingSplitter(true)}
                className="hidden md:flex items-center justify-center w-1.5 hover:w-2 bg-[#0c1017] hover:bg-indigo-600/80 cursor-col-resize transition-all select-none z-10 border-x border-slate-800/80 group"
                title="Drag to resize editor and console"
              >
                <div className="w-0.5 h-6 rounded-full bg-slate-700 group-hover:bg-white transition-colors" />
              </div>

              {/* Right Side: Output & Diagnostics Console */}
              <section
                style={{ width: window.innerWidth >= 768 ? `calc(100% - ${editorWidthPercent}% - 6px)` : '100%' }}
                className="h-1/2 md:h-full flex flex-col overflow-hidden min-w-0"
                aria-label="Output & Diagnostics Panel"
              >
                <OutputConsole
                  result={executionResult}
                  status={status}
                  stdoutLogs={stdoutLogs}
                  stderrLogs={stderrLogs}
                  onClear={handleClearConsole}
                  currentLanguage={selectedLanguage}
                  currentSourceCode={code}
                />
              </section>
            </div>
          </>
        )}

        {/* DSA Visualizer Workspace */}
        {activeTab === 'dsa' && (
          <section className="flex-1 h-full p-3 md:p-4 overflow-hidden" aria-label="DSA Visualizer Panel">
            <DSACanvas />
          </section>
        )}

        {/* Execution Tracing Workspace */}
        {activeTab === 'trace' && (
          <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
            <section className="flex-1 h-1/2 md:h-full overflow-hidden" aria-label="Code Editor Preview">
              <CodeEditor
                code={code}
                onChange={setCode}
                languageConfig={SUPPORTED_LANGUAGES[selectedLanguage]}
                readOnly={true}
              />
            </section>
            <section className="w-full md:w-[50%] h-1/2 md:h-full overflow-hidden p-3" aria-label="Trace Stepper Panel">
              <TraceStepperPanel trace={executionResult?.trace} />
            </section>
          </div>
        )}
      </main>

      {/* 4. Sliding History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectSubmission={handleSelectHistorySubmission}
        onClearHistory={() => setHistory([])}
      />

      {/* 5. User Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {/* 6. Saved Programs Drawer */}
      <SavedProgramsDrawer
        isOpen={isSavedProgramsOpen}
        onClose={() => setIsSavedProgramsOpen(false)}
        currentLanguage={selectedLanguage}
        currentSourceCode={code}
        onLoadProgram={handleLoadSavedProgram}
      />

      {/* 7. Bottom IDE Status Bar */}
      <StatusBar
        languageConfig={SUPPORTED_LANGUAGES[selectedLanguage]}
        status={status}
        isRunning={isRunning}
        metrics={executionResult?.metrics}
        useRealApi={useRealApi}
        lineCount={code.split('\n').length}
      />
    </div>
  )
}

export default App

