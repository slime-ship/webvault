import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function AdminRoute() {
  const { isAuthenticated } = useAuth()
  const [checking, setChecking] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const check = async () => {
      if (!isAuthenticated) {
        setChecking(false)
        return
      }
      try {
        const res = await api.get('/auth/me/')
        setIsAdmin(res.data.is_staff === true)
      } catch (err) {
        console.error('Admin check failed:', err)
      } finally {
        setChecking(false)
      }
    }
    check()
  }, [isAuthenticated])

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-slate-400">Checking access...</p>
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default AdminRoute