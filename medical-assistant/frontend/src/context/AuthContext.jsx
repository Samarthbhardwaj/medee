import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('medical-assistant-token')
    if (!token) {
      setLoading(false)
      return
    }

    api
      .get('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => {
        localStorage.removeItem('medical-assistant-token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const persistAuth = ({ access_token, user: profile }) => {
    localStorage.setItem('medical-assistant-token', access_token)
    setUser(profile)
  }

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    persistAuth(data)
    return data.user
  }

  const signup = async (payload) => {
    const { data } = await api.post('/auth/signup', payload)
    persistAuth(data)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('medical-assistant-token')
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    setUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
