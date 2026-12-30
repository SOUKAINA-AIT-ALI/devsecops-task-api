import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import api from '../services/api'
import keycloak, { initializeKeycloak } from './keycloak'

export type UserProfile = { id: number; fullName: string; email: string; role: string }
type AuthContextValue = { user: UserProfile | null; loading: boolean; login: () => Promise<void>; register: () => Promise<void>; logout: () => void }
const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const logout = useCallback(() => {
    setUser(null)
    void keycloak.logout({ redirectUri: `${window.location.origin}/login` })
  }, [])

  useEffect(() => {
    let active = true
    void initializeKeycloak()
      .then(async authenticated => {
        if (!authenticated) return
        const { data } = await api.get<UserProfile>('/auth/me')
        if (active) setUser(data)
      })
      .catch(() => {
        keycloak.clearToken()
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const login = useCallback(() => keycloak.login({ redirectUri: `${window.location.origin}/dashboard` }), [])
  const register = useCallback(() => keycloak.register({ redirectUri: `${window.location.origin}/dashboard` }), [])
  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value }
