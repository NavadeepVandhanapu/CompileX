import type { AuthResponse, User } from '../types'

const TOKEN_KEY = 'cloudcompile_token'
const USER_KEY = 'cloudcompile_user'

export class AuthService {
  private static baseUrl = '/api/v1/auth'

  public static async register(username: string, email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${this.baseUrl}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.message || 'Registration failed')
    }

    const data: AuthResponse = await res.json()
    this.saveSession(data)
    return data
  }

  public static async login(username: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${this.baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      if (res.status === 429) {
        throw new Error('Too many failed login attempts. Account temporarily locked for 60 seconds.')
      }
      throw new Error(err.message || 'Invalid username or password')
    }

    const data: AuthResponse = await res.json()
    this.saveSession(data)
    return data
  }

  public static logout(): void {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  public static getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  }

  public static getCurrentUser(): User | null {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as User
    } catch {
      return null
    }
  }

  public static isAuthenticated(): boolean {
    return !!this.getToken()
  }

  public static getAuthHeader(): Record<string, string> {
    const token = this.getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  private static saveSession(data: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  }
}
