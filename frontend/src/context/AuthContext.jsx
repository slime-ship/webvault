import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(
      localStorage.getItem('access_token') &&
      localStorage.getItem('refresh_token')
    )
  })

  const [loading, setLoading] = useState(true)

  /*
  |--------------------------------------------------------------------------
  | LOGIN
  |--------------------------------------------------------------------------
  */

  const login = (accessToken, refreshToken) => {
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)

    setIsAuthenticated(true)
  }

  /*
  |--------------------------------------------------------------------------
  | LOGOUT
  |--------------------------------------------------------------------------
  */

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')

    setIsAuthenticated(false)
  }

  /*
  |--------------------------------------------------------------------------
  | CHECK AUTHENTICATION ON APP LOAD
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const accessToken = localStorage.getItem('access_token')
    const refreshToken = localStorage.getItem('refresh_token')

    if (accessToken && refreshToken) {
      setIsAuthenticated(true)
    } else {
      setIsAuthenticated(false)
    }

    setLoading(false)
  }, [])

  /*
  |--------------------------------------------------------------------------
  | LISTEN FOR STORAGE CHANGES
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const handleStorageChange = () => {
      const accessToken = localStorage.getItem('access_token')
      const refreshToken = localStorage.getItem('refresh_token')

      setIsAuthenticated(
        Boolean(accessToken && refreshToken)
      )
    }

    window.addEventListener(
      'storage',
      handleStorageChange
    )

    return () => {
      window.removeEventListener(
        'storage',
        handleStorageChange
      )
    }
  }, [])

  /*
  |--------------------------------------------------------------------------
  | LISTEN FOR AUTOMATIC AUTH LOGOUT
  |--------------------------------------------------------------------------
  |
  | api.js dispatches "auth:logout" when the refresh token
  | has expired or is invalid.
  |
  */

  useEffect(() => {
    const handleAuthLogout = () => {
      setIsAuthenticated(false)
    }

    window.addEventListener(
      'auth:logout',
      handleAuthLogout
    )

    return () => {
      window.removeEventListener(
        'auth:logout',
        handleAuthLogout
      )
    }
  }, [])

  /*
  |--------------------------------------------------------------------------
  | AUTH CONTEXT VALUE
  |--------------------------------------------------------------------------
  */

  const value = {
    isAuthenticated,
    loading,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

/*
|--------------------------------------------------------------------------
| USE AUTH HOOK
|--------------------------------------------------------------------------
*/

export function useAuth() {
  return useContext(AuthContext)
}