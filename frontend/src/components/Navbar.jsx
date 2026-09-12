import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'
import api from '../services/api'
import Logo from './Logo'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  const { isAuthenticated, logout } = useAuth()

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    const checkStaff = async () => {
      if (!isAuthenticated) {
        setIsStaff(false)
        return
      }
      try {
        const res = await api.get('/auth/me/')
        setIsStaff(res.data.is_staff === true)
      } catch (err) {
        setIsStaff(false)
      }
    }
    checkStaff()
  }, [isAuthenticated])

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
  <Logo size={32} />
  <span className="text-xl font-bold tracking-tight text-white">
    Web<span className="text-indigo-500">Vault</span>
  </span>
</Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 md:flex">
            <Link
              to="/"
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Marketplace
            </Link>

            <Link
              to="/sellers"
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Sellers
            </Link>

            <Link
              to="/how-it-works"
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              How It Works
            </Link>
          </div>

          {/* Desktop Auth */}
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <NotificationBell />

                {isStaff && (
                  <Link
                    to="/admin"
                    className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-4 py-2 text-sm font-medium text-yellow-400 transition hover:border-yellow-400 hover:text-yellow-300"
                  >
                    Admin
                  </Link>
                )}

                <Link
                  to="/dashboard"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  Dashboard
                </Link>

                <button
                  onClick={logout}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="border-t border-slate-800 py-4 md:hidden">
            <div className="flex flex-col gap-2">

              <Link
                to="/"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                Marketplace
              </Link>

              <Link
                to="/sellers"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                Sellers
              </Link>

              <Link
                to="/how-it-works"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                How It Works
              </Link>

              <div className="my-2 border-t border-slate-800" />

              {isAuthenticated ? (
                <>
                  <div className="flex items-center justify-between rounded-lg px-4 py-3">
                    <span className="text-sm font-medium text-slate-300">
                      Notifications
                    </span>
                    <NotificationBell />
                  </div>

                  {isStaff && (
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-4 py-3 text-center text-sm font-semibold text-yellow-400 transition hover:border-yellow-400 hover:text-yellow-300"
                    >
                      Admin Panel
                    </Link>
                  )}

                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
                  >
                    Dashboard
                  </Link>

                  <button
                    onClick={() => {
                      logout()
                      closeMenu()
                    }}
                    className="rounded-lg px-4 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar