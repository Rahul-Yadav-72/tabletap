import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import type { ApiResponse, TokenResponse, UserInfo } from '../types/auth'

const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

const ACCESS_KEY = 'tt_access_token'
const REFRESH_KEY = 'tt_refresh_token'
const USER_KEY = 'tt_user'

export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  getUser: (): UserInfo | null => {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as UserInfo
    } catch {
      return null
    }
  },
  save: (tokens: TokenResponse) => {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken)
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
    localStorage.setItem(USER_KEY, JSON.stringify(tokens.user))
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

export const api = axios.create({ baseURL: API_URL })

// 1. Attach the access token to every request
api.interceptors.request.use((config) => {
  const token = tokenStore.getAccess()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 2. If the access token expired (401), refresh it once and retry the request
let refreshInFlight: Promise<string | null> | null = null

async function refreshTokens(): Promise<string | null> {
  const refreshToken = tokenStore.getRefresh()
  if (!refreshToken) return null
  try {
    const res = await axios.post<ApiResponse<TokenResponse>>(
      `${API_URL}/api/auth/refresh`,
      { refreshToken },
    )
    tokenStore.save(res.data.data)
    return res.data.data.accessToken
  } catch {
    tokenStore.clear()
    return null
  }
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined
    const url = original?.url ?? ''
    const isLoginOrRefresh =
      url.includes('/api/auth/login') || url.includes('/api/auth/refresh')

    if (error.response?.status === 401 && original && !original._retry && !isLoginOrRefresh) {
      original._retry = true

      // Many requests may fail together. They all share ONE refresh call, because
      // the backend rotates refresh tokens and a second call would be rejected.
      refreshInFlight ??= refreshTokens().finally(() => {
        refreshInFlight = null
      })
      const newToken = await refreshInFlight

      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      }
      window.dispatchEvent(new Event('auth:logout'))
    }
    return Promise.reject(error)
  },
)