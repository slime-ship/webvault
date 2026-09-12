import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { getDashboardStats } from '../services/websiteService'
import api from '../services/api'

function Dashboard() {
  const { logout } = useAuth()

  // User info (roles)
  const [user, setUser] = useState(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [userError, setUserError] = useState('')

  // Stats
  const [sellerStats, setSellerStats] = useState(null)
  const [buyerStats, setBuyerStats] = useState(null)
  const [loadingStats, setLoadingStats] = useState(true)
  const [statsError, setStatsError] = useState('')

  // Fetch user profile on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get('/auth/me/')
        setUser(response.data)
      } catch (err) {
        console.error('Failed to load user profile:', err)
        setUserError('Unable to load user information.')
      } finally {
        setLoadingUser(false)
      }
    }
    loadUser()
  }, [])

  // Fetch stats when user is loaded
  useEffect(() => {
    if (!user) return

    const loadStats = async () => {
      setLoadingStats(true)
      setStatsError('')

      try {
        const promises = []

        if (user.is_seller) {
          promises.push(
            getDashboardStats().then(data => setSellerStats(data))
          )
        }

        if (user.is_buyer) {
          promises.push(
            api.get('/buyer/dashboard/stats/').then(res => setBuyerStats(res.data))
          )
        }

        await Promise.all(promises)
      } catch (err) {
        console.error('Failed to load stats:', err)
        setStatsError('Unable to load dashboard statistics.')
      } finally {
        setLoadingStats(false)
      }
    }

    loadStats()
  }, [user])

  // ✅ USD as default currency
  const formatCurrency = (value) => {
    return `$${Number(value || 0).toLocaleString()}`
  }

  // If user is still loading
  if (loadingUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="flex items-center justify-center py-24">
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // If user error (e.g., no token or network issue), show error
  if (userError) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <h1 className="text-2xl font-bold">Oops</h1>
            <p className="mt-3 text-red-400">{userError}</p>
            <Link to="/" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Determine if user has roles
  const isSeller = user?.is_seller || false
  const isBuyer = user?.is_buyer || false

  // If user has no roles (shouldn't happen), show a message
  if (!isSeller && !isBuyer) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Welcome!</h1>
          <p className="mt-3 text-slate-400">You don't have any roles assigned yet. Please contact support.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="hidden min-h-[calc(100vh-4rem)] w-64 border-r border-slate-800 bg-slate-950 p-6 md:block">
          <div className="space-y-2">
            {/* Dashboard overview (always visible) */}
            <Link
              to="/dashboard"
              className="block rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white"
            >
              Overview
            </Link>

            {/* Seller links */}
            {isSeller && (
              <>
                <Link
                  to="/dashboard/websites"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  My Websites
                </Link>

                <Link
                  to="/dashboard/add-website"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  Add Website
                </Link>

                <Link
                  to="/dashboard/earnings"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  Earnings
                </Link>
               {/* ─────────── NEW: Payout links ─────────── */}
    <Link
      to="/dashboard/payouts"
      className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
    >
      Payouts
    </Link>

    <Link
      to="/dashboard/bank-account"
      className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
    >
      Bank Account
    </Link>
  </>
            )}

            {/* Buyer links */}
            {isBuyer && (
              <>
                <Link
                  to="/buyer/purchases"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  My Purchases
                </Link>

                <Link
                  to="/buyer/rentals"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  Active Rentals
                </Link>

                <Link
                  to="/buyer/installments"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  Installments
                </Link>

                <Link
                  to="/buyer/orders"
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
                >
                  Order History
                </Link>
              </>
            )}

            <div className="my-4 border-t border-slate-800" />

            <Link
              to="/"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              Browse Marketplace
            </Link>

            {/* Notifications Link */}
            <Link
              to="/dashboard/notifications"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              Notifications
            </Link>

            <Link
              to="/dashboard/profile"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              Profile
            </Link>

            <button
              onClick={logout}
              className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10">
          {/* Header */}
          <div className="mb-10">
            <p className="text-sm font-medium text-indigo-400">
              WebVault Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Welcome back, {user?.username || 'User'} 👋
            </h1>

            <p className="mt-2 text-slate-400">
              {isSeller && isBuyer
                ? 'Manage your websites and track your purchases, rentals, and installments.'
                : isSeller
                ? 'Manage your websites and monitor your marketplace activity.'
                : 'Track your purchases, rentals, and installment plans.'}
            </p>
          </div>

          {/* Error */}
          {statsError && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{statsError}</p>
            </div>
          )}

          {loadingStats && (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading dashboard data...</p>
            </div>
          )}

          {!loadingStats && (
            <>
              {/* Seller Stats */}
              {isSeller && sellerStats && (
                <>
                  <h2 className="mb-4 text-2xl font-semibold text-indigo-400">Seller Overview</h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">My Websites</p>
                      <p className="mt-3 text-3xl font-bold">{sellerStats.total_websites ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Available</p>
                      <p className="mt-3 text-3xl font-bold text-green-400">{sellerStats.available_websites ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Sold</p>
                      <p className="mt-3 text-3xl font-bold">{sellerStats.sold_websites ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Rented</p>
                      <p className="mt-3 text-3xl font-bold">{sellerStats.rented_websites ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Installments</p>
                      <p className="mt-3 text-3xl font-bold">{sellerStats.installment_websites ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
                      <p className="text-sm text-slate-400">Portfolio Value</p>
                      <p className="mt-3 text-3xl font-bold text-indigo-400">
                        {formatCurrency(sellerStats.portfolio_value)}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* Buyer Stats */}
              {isBuyer && buyerStats && (
                <>
                  <h2 className="mb-4 mt-10 text-2xl font-semibold text-green-400">Buyer Overview</h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Total Purchases</p>
                      <p className="mt-3 text-3xl font-bold text-indigo-400">{buyerStats.total_purchases ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Total Spent</p>
                      <p className="mt-3 text-3xl font-bold text-green-400">
                        {formatCurrency(buyerStats.total_spent)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Active Rentals</p>
                      <p className="mt-3 text-3xl font-bold text-blue-400">{buyerStats.active_rentals ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Active Installments</p>
                      <p className="mt-3 text-3xl font-bold text-yellow-400">{buyerStats.active_installments ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                      <p className="text-sm text-slate-400">Total Orders</p>
                      <p className="mt-3 text-3xl font-bold">{buyerStats.total_orders ?? 0}</p>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Quick Actions (Seller) */}
          {isSeller && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Seller Quick Actions</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <Link
                  to="/dashboard/add-website"
                  className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-xl text-indigo-400">
                    +
                  </div>
                  <h3 className="font-semibold">List a Website</h3>
                  <p className="mt-2 text-sm text-slate-400">Add a website to the marketplace.</p>
                </Link>

                <Link
                  to="/dashboard/websites"
                  className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-xl text-indigo-400">
                    ◈
                  </div>
                  <h3 className="font-semibold">Manage Websites</h3>
                  <p className="mt-2 text-sm text-slate-400">View and manage your listings.</p>
                </Link>

                <Link
                  to="/"
                  className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-xl text-indigo-400">
                    ↗
                  </div>
                  <h3 className="font-semibold">Browse Marketplace</h3>
                  <p className="mt-2 text-sm text-slate-400">Explore websites for sale.</p>
                </Link>
              </div>
            </div>
          )}

          {/* Quick Actions (Buyer) */}
          {isBuyer && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Buyer Quick Actions</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <Link
                  to="/"
                  className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-xl text-indigo-400">
                    🔍
                  </div>
                  <h3 className="font-semibold">Browse Marketplace</h3>
                  <p className="mt-2 text-sm text-slate-400">Discover websites to buy or rent.</p>
                </Link>

                <Link
                  to="/buyer/purchases"
                  className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-xl text-indigo-400">
                    📦
                  </div>
                  <h3 className="font-semibold">My Purchases</h3>
                  <p className="mt-2 text-sm text-slate-400">View your purchased websites.</p>
                </Link>

                <Link
                  to="/buyer/rentals"
                  className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-xl text-indigo-400">
                    📅
                  </div>
                  <h3 className="font-semibold">Active Rentals</h3>
                  <p className="mt-2 text-sm text-slate-400">Manage your rented websites.</p>
                </Link>
              </div>
            </div>
          )}

          {/* Getting Started (if both or only seller) */}
          {(isSeller || isBuyer) && (
            <div className="mt-10 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
              <h2 className="text-lg font-semibold">
                {isSeller && isBuyer
                  ? 'Get started with WebVault'
                  : isSeller
                  ? 'Get started as a seller'
                  : 'Get started as a buyer'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {isSeller && isBuyer
                  ? 'List your websites and discover new ones to buy, rent, or pay in installments.'
                  : isSeller
                  ? 'List your websites on WebVault and reach buyers worldwide.'
                  : 'Explore the marketplace and find the perfect website for your needs.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {isSeller && (
                  <Link
                    to="/dashboard/add-website"
                    className="inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    List a Website
                  </Link>
                )}
                <Link
                  to="/"
                  className="inline-flex rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
                >
                  Explore Marketplace
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Dashboard