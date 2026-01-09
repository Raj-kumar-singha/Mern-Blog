import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import authService from '../services/auth.service'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Check for stored tokens on mount
    const token = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')

    if (token && refreshToken) {
      // Verify token and get user
      authService.getCurrentUser()
        .then((userData) => {
          setUser(userData)
        })
        .catch(() => {
          // Token invalid, clear storage
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password)
      // Response structure: { success: true, message: "...", data: { user, accessToken, refreshToken } }
      const { user, accessToken, refreshToken } = response.data.data

      if (!accessToken || !refreshToken) {
        throw new Error('Tokens not received from server')
      }

      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      setUser(user)
      toast.success('Login successful!')
      navigate('/')
      return { success: true }
    } catch (error) {
      // Extract error message from response
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Login failed'
      
      console.error('[AUTH] Login error details:', {
        status: error.response?.status,
        message: errorMessage,
        fullError: error.response?.data
      })
      
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const register = async (username, email, password) => {
    try {
      const response = await authService.register(username, email, password)
      // Response structure: { success: true, message: "...", data: { user, accessToken, refreshToken } }
      const { user, accessToken, refreshToken } = response.data.data

      if (!accessToken || !refreshToken) {
        throw new Error('Tokens not received from server')
      }

      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      setUser(user)
      toast.success('Registration successful!')
      navigate('/')
      return { success: true }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed'
      toast.error(errorMessage)
      console.error('Registration error:', error)
      return { success: false, error: errorMessage }
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      setUser(null)
      toast.success('Logged out successfully')
      navigate('/')
    }
  }

  const handleOAuthCallback = (token, refreshToken) => {
    localStorage.setItem('accessToken', token)
    localStorage.setItem('refreshToken', refreshToken)

    authService.getCurrentUser()
      .then((userData) => {
        setUser(userData)
        toast.success('Login successful!')
        navigate('/')
      })
      .catch(() => {
        toast.error('Failed to get user data')
      })
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    handleOAuthCallback,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN'
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

