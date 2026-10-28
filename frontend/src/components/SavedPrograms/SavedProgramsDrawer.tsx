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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-100">Saved Programs</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {error && (
            <div className="flex items-start gap-2 bg-red-950/60 border border-red-800 text-red-300 text-xs p-3 rounded-md">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action button to save current code */}
          {!showSaveForm ? (
            <button
              onClick={() => setShowSaveForm(true)}
              className="w-full py-2 px-3 border border-dashed border-indigo-500/50 hover:border-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Save Current Code Snippet
            </button>
          ) : (
            <form onSubmit={handleSaveCurrent} className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-3 text-xs">
              <h3 className="font-medium text-slate-200">Save Current Program</h3>
              <div>
                <label className="block text-slate-400 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Binary Search Tree Implementation"
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Description (optional)</label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Notes about algorithm or complexity"
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSaveForm(false)}
                  className="px-3 py-1 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          )}

          {/* List of saved programs */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading saved programs...
            </div>
          ) : programs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No saved programs yet. Save your current editor code to access it anytime!
            </div>
          ) : (
            <div className="space-y-2">
              {programs.map((prog) => (
                <div
                  key={prog.id}
                  className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg flex flex-col gap-2 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{prog.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-mono text-indigo-400 uppercase">
                          {prog.language}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(prog.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(prog.id)}
                        className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-slate-900"
                        title="Delete Program"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          onLoadProgram(prog)
                          onClose()
                        }}
                        className="flex items-center gap-1 px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-[11px] rounded transition-colors"
                        title="Load into Editor"
                      >
                        <span>Load</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {prog.description && (
                    <p className="text-[11px] text-slate-400 line-clamp-2">{prog.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
