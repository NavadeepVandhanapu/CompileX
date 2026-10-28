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

  return (
    <div className="flex flex-col h-full w-full bg-[#1e1e1e] border-r border-slate-800">
      {/* Editor Sub-Header / Breadcrumb */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#181818] border-b border-slate-800 text-xs text-slate-400 select-none">
        <div className="flex items-center gap-2">
          <FileCode2 className="w-3.5 h-3.5 text-sky-400" />
          <span className="font-mono text-slate-200 font-medium">
            {languageConfig.fileName}
          </span>
          <span className="text-[11px] text-slate-500">
            ({languageConfig.monacoLanguage})
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono">
          <span>UTF-8</span>
          <span>Tab: 4</span>
          <span>{code.split('\n').length} lines</span>
        </div>
      </div>

      {/* Monaco Container */}
      <div className="relative flex-1 w-full h-full min-h-[300px]">
        <Editor
          height="100%"
          language={languageConfig.monacoLanguage}
          value={code}
          theme="vs-dark"
          onChange={(val) => onChange(val || '')}
          onMount={handleEditorDidMount}
          loading={
            <div className="flex items-center justify-center h-full text-slate-400 gap-2 bg-[#1e1e1e]">
              <Code2 className="w-5 h-5 animate-pulse text-sky-400" />
              <span className="text-sm font-medium">Loading Monaco Editor...</span>
            </div>
          }
          options={{
            readOnly,
            fontSize: 14,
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
