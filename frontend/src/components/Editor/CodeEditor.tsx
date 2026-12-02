import React from 'react'
import Editor, { type OnMount } from '@monaco-editor/react'
import type { LanguageConfig } from '../../types'
import { FileCode2 } from 'lucide-react'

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
    <div className="flex flex-col h-full w-full bg-[#0D1117] border-r border-[#30363D] overflow-hidden">
      {/* Editor Tab Bar */}
      <div className="h-8 flex items-center justify-between px-2 bg-[#161B22] border-b border-[#30363D] text-xs select-none shrink-0 font-sans">
        <div className="flex items-center">
          {/* Active File Tab */}
          <div className="flex items-center gap-2 px-3 py-1 bg-[#0D1117] border-t-2 border-t-[#2F81F7] border-x border-[#30363D] rounded-t text-xs font-mono font-medium text-[#E6EDF3]">
            <FileCode2 className="w-3.5 h-3.5 text-[#2F81F7]" />
            <span>{languageConfig.fileName}</span>
            <span className="text-[10px] text-[#9DA7B3]">
              ({languageConfig.monacoLanguage})
            </span>
          </div>
        </div>

        {/* File Stats / Status */}
        <div className="flex items-center gap-3 text-[11px] text-[#9DA7B3] font-mono pr-2">
          <span className="hidden sm:inline">UTF-8</span>
          <span className="hidden sm:inline">Spaces: 4</span>
          <span>{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
        </div>
      </div>

      {/* Monaco Container */}
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={languageConfig.monacoLanguage}
          value={code}
          onChange={(val) => onChange(val || '')}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            readOnly,
            fontSize: 13,
            fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            lineNumbers: 'on',
            renderWhitespace: 'selection',
            tabSize: 4,
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: true,
          }}
        />
      </div>
    </div>
  )
}
