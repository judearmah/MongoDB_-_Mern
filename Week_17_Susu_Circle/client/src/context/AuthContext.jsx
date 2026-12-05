import { useCallback, useEffect, useState } from 'react'
import api, {
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth,
  setUnauthorizedHandler,
} from '../api'
import { AuthContext } from './AuthContextObject'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getStoredAuth())

  const logout = useCallback(() => {
    clearStoredAuth()
    setAuth(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post('/auth/login', { email, password })
    setStoredAuth(response.data)
    setAuth(response.data)
    return response.data
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    const response = await api.post('/auth/register', { name, email, password })
    setStoredAuth(response.data)
    setAuth(response.data)
    return response.data
  }, [])

  const value = {
    user: auth?.user ?? null,
    token: auth?.token ?? null,
    isAuthenticated: Boolean(auth?.token && auth?.user),
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
