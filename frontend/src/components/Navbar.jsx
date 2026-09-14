import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'
import api from '../services/api'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()

  const closeMenu = () => setMenuOpen(false)

  // Close drawer on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Fetch user (roles, staff status)
  useEffect(() => {
    const loadUser = async () => {
      if (!isAuthenticated) {
        setUser(null)
        return
      }
      try {
        const res = await api.get('/auth/me/')
        setUser(res.data)
      } catch (err) {
        console.error('Failed to load user:', err)
        setUser(null)
      }
    }
    loadUser()
  }, [isAuthenticated])

  const isSeller = user?.is_seller === true
  const isBuyer = user?.is_buyer === true
  const isStaff = user?.is_staff === true

  // Reusable link style
  const linkClass =
    'block rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white'

  const sectionLabel =
    'px-4 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500'

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="text-2xl font-bold tracking-tight text-white"
          >
            Web<span className="text-indigo-500">Vault</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 md:flex">
            <Link to="/" className="text-sm font-medium text-slate-300 transition hover:text-white">
              Marketplace
            </Link>
            <Link to="/sellers" className="text-sm font-medium text-slate-300 transition hover:text-white">
              Sellers
            </Link>
            <Link to="/how-it-works" className="text-sm font-medium text-slate-300 transition hover:text-white">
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

        {/* ─────────── MOBILE DRAWER ─────────── */}
        {menuOpen && (
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-800 pb-6 md:hidden">

            {/* Public */}
            <div className={sectionLabel}>Explore</div>
            <Link to="/" onClick={closeMenu} className={linkClass}>Marketplace</Link>
            <Link to="/sellers" onClick={closeMenu} className={linkClass}>Sellers</Link>
            <Link to="/how-it-works" onClick={closeMenu} className={linkClass}>How It Works</Link>

            {isAuthenticated ? (
              <>
                {/* Seller section */}
                {isSeller && (
                  <>
                    <div className={sectionLabel}>Seller Dashboard</div>
                    <Link to="/dashboard" onClick={closeMenu} className={linkClass}>
                      Overview
                    </Link>
                    <Link to="/dashboard/websites" onClick={closeMenu} className={linkClass}>
                      My Websites
                    </Link>
                    <Link to="/dashboard/add-website" onClick={closeMenu} className={linkClass}>
                      Add Website
                    </Link>
                    <Link to="/dashboard/earnings" onClick={closeMenu} className={linkClass}>
                      Earnings
                    </Link>
                    <Link to="/dashboard/payouts" onClick={closeMenu} className={linkClass}>
                      Payouts
                    </Link>
                    <Link to="/dashboard/bank-account" onClick={closeMenu} className={linkClass}>
                      Bank Account
                    </Link>
                  </>
                )}

                {/* Buyer section */}
                {isBuyer && (
                  <>
                    <div className={sectionLabel}>
                      {isSeller ? 'Buyer' : 'My Account'}
                    </div>
                    {!isSeller && (
                      <Link to="/buyer/dashboard" onClick={closeMenu} className={linkClass}>
                        Overview
                      </Link>
                    )}
                    <Link to="/buyer/purchases" onClick={closeMenu} className={linkClass}>
                      My Purchases
                    </Link>
                    <Link to="/buyer/rentals" onClick={closeMenu} className={linkClass}>
                      Active Rentals
                    </Link>
                    <Link to="/buyer/installments" onClick={closeMenu} className={linkClass}>
                      Installments
                    </Link>
                    <Link to="/buyer/orders" onClick={closeMenu} className={linkClass}>
                      Order History
                    </Link>
                  </>
                )}

                {/* Admin */}
                {isStaff && (
                  <>
                    <div className={sectionLabel}>Admin</div>
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="mx-4 mt-1 block rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-4 py-2.5 text-center text-sm font-semibold text-yellow-400 transition hover:border-yellow-400 hover:text-yellow-300"
                    >
                      Admin Panel
                    </Link>
                  </>
                )}

                {/* Account */}
                <div className={sectionLabel}>Account</div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium text-slate-300">Notifications</span>
                  <NotificationBell />
                </div>
                <Link to="/dashboard/profile" onClick={closeMenu} className={linkClass}>
                  Profile
                </Link>
                <button
                  onClick={() => {
                    logout()
                    closeMenu()
                  }}
                  className="mt-2 block w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="my-4 border-t border-slate-800" />
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="mt-2 block rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
