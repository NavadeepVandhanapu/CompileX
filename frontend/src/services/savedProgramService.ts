import type { SavedProgram } from '../types'
import { AuthService } from './authService'

export class SavedProgramService {
  private static baseUrl = '/api/v1/saved-programs'

  public static async getSavedPrograms(): Promise<SavedProgram[]> {
    const res = await fetch(this.baseUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...AuthService.getAuthHeader(),
      },
    })

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        throw new Error('Please log in to view your saved programs.')
      }
      throw new Error('Failed to fetch saved programs')
    }

    return await res.json()
  }

  public static async createSavedProgram(
    title: string,
    language: string,
    sourceCode: string,
    description?: string
  ): Promise<SavedProgram> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...AuthService.getAuthHeader(),
      },
      body: JSON.stringify({
        title,
        language: language.toUpperCase(),
        sourceCode,
        description: description || '',
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.message || 'Failed to save program')
    }

    return await res.json()
  }

  public static async updateSavedProgram(
    id: string,
    title: string,
    sourceCode: string,
    description?: string
  ): Promise<SavedProgram> {
    const res = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...AuthService.getAuthHeader(),
      },
      body: JSON.stringify({
        title,
        sourceCode,
        description: description || '',
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.message || 'Failed to update program')
    }

    return await res.json()
  }

  public static async deleteSavedProgram(id: string): Promise<void> {
    const res = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
      headers: {
        ...AuthService.getAuthHeader(),
      },
    })

    if (!res.ok) {
      throw new Error('Failed to delete saved program')
    }
  }
}
