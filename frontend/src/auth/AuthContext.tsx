import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import axios from 'axios'

export type UserProfile = { id: number; fullName: string; email: string; role: string }
type AuthResponse = { token: string; tokenType: string; expiresIn: number; user: UserProfile }
type AuthContextValue = { user: UserProfile | null; loading: boolean; login: (email: string, password: string) => Promise<void>; register: (fullName: string, email: string, password: string) => Promise<void>; logout: () => void }
const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const authApi = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const logout = useCallback(() => { sessionStorage.removeItem('taskflow_token'); sessionStorage.removeItem('taskflow_user'); setUser(null) }, [])
  useEffect(() => { const token = sessionStorage.getItem('taskflow_token'); const cached = sessionStorage.getItem('taskflow_user'); if (!token || !cached) { setLoading(false); return } authApi.get<UserProfile>('/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => { setUser(data); sessionStorage.setItem('taskflow_user', JSON.stringify(data)) }).catch(logout).finally(() => setLoading(false)) }, [logout])
  const accept = (data: AuthResponse) => { sessionStorage.setItem('taskflow_token', data.token); sessionStorage.setItem('taskflow_user', JSON.stringify(data.user)); setUser(data.user) }
  const login = async (email: string, password: string) => { const { data } = await authApi.post<AuthResponse>('/auth/login', { email, password }); accept(data) }
  const register = async (fullName: string, email: string, password: string) => { const { data } = await authApi.post<AuthResponse>('/auth/register', { fullName, email, password }); accept(data) }
  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value }
