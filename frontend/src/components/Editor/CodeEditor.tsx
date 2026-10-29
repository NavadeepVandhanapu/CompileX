import React from 'react'
import Editor, { type OnMount } from '@monaco-editor/react'
import type { LanguageConfig } from '../../types'
import { FileCode2, Code2 } from 'lucide-react'

interface CodeEditorProps {
  code: string
  onChange: (value: string) => void
  languageConfig: LanguageConfig
  onRunShortcut?: () => void
  readOnly?: boolean
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  languageConfig,
  onRunShortcut,
  readOnly = false,
}) => {
  const handleEditorDidMount: OnMount = (editor, monaco) => {
    // Bind Ctrl+Enter or Cmd+Enter to execute code
    if (onRunShortcut) {
      editor.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
        () => {
          onRunShortcut()
        }
      )
    }

    // Set accessibility attributes
    const editorDomNode = editor.getDomNode()
    if (editorDomNode) {
      editorDomNode.setAttribute('aria-label', `Code Editor for ${languageConfig.name}`)
    }
  }

  const lineCount = code.split('\n').length

  return (
    <div className="flex flex-col h-full w-full bg-[#10141e] border-r border-slate-800/80 overflow-hidden">
      {/* Editor Tab Bar */}
      <div className="h-8 flex items-center justify-between px-2 bg-[#0c1017] border-b border-slate-800/80 text-xs select-none shrink-0">
        <div className="flex items-center">
          {/* Active File Tab */}
          <div className="flex items-center gap-2 px-3 py-1 bg-[#10141e] border-t-2 border-t-indigo-500 border-x border-slate-800/80 rounded-t text-xs font-mono font-medium text-slate-100">
            <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>{languageConfig.fileName}</span>
            <span className="text-[10px] text-slate-500">
              ({languageConfig.monacoLanguage})
            </span>
          </div>
        </div>

        {/* File Stats / Status */}
        <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono pr-2">
          <span className="hidden sm:inline">UTF-8</span>
          <span className="hidden sm:inline">Spaces: 4</span>
          <span>{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
        </div>
      </div>

      {/* Monaco Container */}
      <div className="relative flex-1 w-full h-full min-h-0 overflow-hidden">
        <Editor
          height="100%"
          language={languageConfig.monacoLanguage}
          value={code}
          theme="vs-dark"
          onChange={(val) => onChange(val || '')}
          onMount={handleEditorDidMount}
          loading={
            <div className="flex items-center justify-center h-full text-slate-400 gap-2 bg-[#10141e]">
              <Code2 className="w-5 h-5 animate-pulse text-indigo-400" />
              <span className="text-sm font-medium">Initializing Monaco Editor...</span>
            </div>
          }
          options={{
            readOnly,
            fontSize: 13.5,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
            minimap: { enabled: true, maxColumn: 80 },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            formatOnPaste: true,
            formatOnType: true,
            bracketPairColorization: { enabled: true },
            lineNumbers: 'on',
            lineDecorationsWidth: 10,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'all',
          }}
        />
      </div>
    </div>
  )
}

