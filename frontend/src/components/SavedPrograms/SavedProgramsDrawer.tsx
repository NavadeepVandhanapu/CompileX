import React, { useState, useEffect } from 'react'
import { X, Bookmark, Plus, Trash2, ArrowUpRight, Loader2, AlertCircle } from 'lucide-react'
import type { SavedProgram } from '../../types'
import { SavedProgramService } from '../../services/savedProgramService'

interface SavedProgramsDrawerProps {
  isOpen: boolean
  onClose: () => void
  currentLanguage: string
  currentSourceCode: string
  onLoadProgram: (program: SavedProgram) => void
}

export const SavedProgramsDrawer: React.FC<SavedProgramsDrawerProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  currentSourceCode,
  onLoadProgram,
}) => {
  const [programs, setPrograms] = useState<SavedProgram[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Save new program state
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadPrograms()
    }
  }, [isOpen])

  const loadPrograms = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await SavedProgramService.getSavedPrograms()
      setPrograms(data)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to load saved programs')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveCurrent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    setIsSaving(true)
    setError(null)
    try {
      const saved = await SavedProgramService.createSavedProgram(
        newTitle.trim(),
        currentLanguage,
        currentSourceCode,
        newDescription.trim()
      )
      setPrograms([saved, ...programs])
      setNewTitle('')
      setNewDescription('')
      setShowSaveForm(false)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to save program')
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await SavedProgramService.deleteSavedProgram(id)
      setPrograms(programs.filter((p) => p.id !== id))
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      }
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs font-sans">
      <div className="relative w-full max-w-md bg-[#161B22] border-l border-[#30363D] shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#30363D] bg-[#1C2128]">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#2F81F7]" />
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Saved Programs</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-[#9DA7B3] hover:text-[#E6EDF3] hover:bg-[#21262D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0D1117]">
          {error && (
            <div className="flex items-start gap-2 bg-[#2D1B1F] border border-[#F85149]/40 text-[#F85149] text-xs p-3 rounded">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#F85149] mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action button to save current code */}
          {!showSaveForm ? (
            <button
              onClick={() => setShowSaveForm(true)}
              className="w-full py-2 px-3 border border-dashed border-[#30363D] hover:border-[#484F58] bg-[#161B22] hover:bg-[#21262D] text-[#E6EDF3] text-xs font-medium rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#2F81F7]" /> Save Current Code Snippet
            </button>
          ) : (
            <form onSubmit={handleSaveCurrent} className="p-3.5 bg-[#161B22] border border-[#30363D] rounded space-y-3 text-xs">
              <h3 className="font-semibold text-[#E6EDF3]">Save Program to Cloud</h3>
              <div>
                <label className="block text-[#9DA7B3] mb-1 font-mono text-[11px]">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Binary Search Tree Implementation"
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded px-2.5 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
              </div>
              <div>
                <label className="block text-[#9DA7B3] mb-1 font-mono text-[11px]">Description (optional)</label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Notes about algorithm or complexity"
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded px-2.5 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#2F81F7] font-sans"
                />
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowSaveForm(false)}
                  className="px-3 py-1.5 text-xs text-[#9DA7B3] hover:text-[#E6EDF3] rounded hover:bg-[#21262D] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3 py-1.5 bg-[#2F81F7] hover:bg-[#388BFD] disabled:opacity-50 text-white rounded text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-none"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save to Account</span>
                </button>
              </div>
            </form>
          )}

          {/* List of saved programs */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-[#9DA7B3] gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#2F81F7]" />
              <span className="text-xs font-mono">Loading saved programs...</span>
            </div>
          ) : programs.length === 0 ? (
            <div className="text-center py-10 text-[#9DA7B3]">
              <Bookmark className="w-8 h-8 text-[#484F58] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#E6EDF3]">No saved programs found</p>
              <p className="text-xs text-[#9DA7B3] mt-1 max-w-xs mx-auto">
                Save your current editor code above to preserve and reload snippets anytime.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {programs.map((prog) => (
                <div
                  key={prog.id}
                  className="group p-3 rounded bg-[#161B22] border border-[#30363D] hover:border-[#484F58] transition-all"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-xs text-[#E6EDF3] group-hover:text-[#2F81F7] transition-colors line-clamp-1">
                      {prog.title}
                    </h4>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#21262D] text-[#9DA7B3] border border-[#30363D] shrink-0 uppercase">
                      {prog.language}
                    </span>
                  </div>

                  {prog.description && (
                    <p className="text-xs text-[#9DA7B3] line-clamp-2 mb-2 leading-relaxed">
                      {prog.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-[#30363D] text-[11px]">
                    <span className="text-[#9DA7B3] font-mono">
                      {new Date(prog.updatedAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleDelete(prog.id)}
                        className="p-1 rounded text-[#9DA7B3] hover:text-[#F85149] hover:bg-[#21262D] transition-colors cursor-pointer"
                        title="Delete saved program"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          onLoadProgram(prog)
                          onClose()
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 bg-[#21262D] hover:bg-[#30363D] text-[#E6EDF3] rounded font-medium transition-colors cursor-pointer"
                        title="Load into workspace"
                      >
                        <span>Load</span>
                        <ArrowUpRight className="w-3 h-3 text-[#2F81F7]" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
