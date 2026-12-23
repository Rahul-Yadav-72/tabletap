import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, tokenStore } from '../api/client'
import type { ApiResponse, TokenResponse, UserInfo } from '../types/auth'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(() => tokenStore.getUser())
  const [loading, setLoading] = useState<boolean>(() => tokenStore.getAccess() !== null)

  // On page load: if a token exists, ask the backend who we are (also refreshes if expired)
  useEffect(() => {
    if (!tokenStore.getAccess()) return
    api
      .get<ApiResponse<UserInfo>>('/api/auth/me')
      .then((res) => setUser(res.data.data))
      .catch(() => {
        tokenStore.clear()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  // The API client fires this event when a refresh fails
  useEffect(() => {
    const onForcedLogout = () => {
      tokenStore.clear()
      setUser(null)
    }
    window.addEventListener('auth:logout', onForcedLogout)
    return () => window.removeEventListener('auth:logout', onForcedLogout)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<ApiResponse<TokenResponse>>('/api/auth/login', {
      email,
      password,
    })
    tokenStore.save(res.data.data)
    setUser(res.data.data.user)
    return res.data.data.user
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefresh()
    try {
      if (refreshToken) {
        await api.post('/api/auth/logout', { refreshToken })
      }
    } catch {
      // Even if the server call fails we still log out locally
    }
    tokenStore.clear()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}