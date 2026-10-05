import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Hand, 
  AlertTriangle, 
  PlusCircle, 
  Globe, 
  ShoppingBag, 
  Search, 
  Package, 
  Calendar, 
  CheckCircle2, 
  Ban 
} from 'lucide-react'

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

  // Installment defaults (seller)
  const [defaults, setDefaults] = useState([])
  const [defaultsLoading, setDefaultsLoading] = useState(false)

  // ─────────────────────────────────────────────
  // Load user
  // ─────────────────────────────────────────────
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

  // ─────────────────────────────────────────────
  // Load stats
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!user) return

    const loadStats = async () => {
      setLoadingStats(true)
      setStatsError('')

      try {
        const promises = []

        if (user.is_seller) {
          promises.push(
            getDashboardStats().then((data) => setSellerStats(data))
          )
        }

        if (user.is_buyer) {
          promises.push(
            api
              .get('/buyer/dashboard/stats/')
              .then((res) => setBuyerStats(res.data))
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

  // ─────────────────────────────────────────────
  // Load installment defaults (seller only)
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!user?.is_seller) return

    const loadDefaults = async () => {
      setDefaultsLoading(true)
      try {
        const res = await api.get('/seller/installment-defaults/')
        setDefaults(res.data)
      } catch (err) {
        console.error('Failed to load installment defaults:', err)
      } finally {
        setDefaultsLoading(false)
      }
    }
    loadDefaults()
  }, [user])

  // ─────────────────────────────────────────────
  // Currency formatter (USD default)
  // ─────────────────────────────────────────────
  const formatCurrency = (value) => {
    return `$${Number(value || 0).toLocaleString()}`
  }

  // ─────────────────────────────────────────────
  // Loading / Error states
  // ─────────────────────────────────────────────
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

  if (userError) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <h1 className="text-2xl font-bold">Oops</h1>
            <p className="mt-3 text-red-400">{userError}</p>
            <Link
              to="/marketplace"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white"
            >
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isSeller = user?.is_seller || false
  const isBuyer = user?.is_buyer || false

  if (!isSeller && !isBuyer) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Welcome!</h1>
          <p className="mt-3 text-slate-400">
            You don't have any roles assigned yet. Please contact support.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto flex max-w-7xl">
        {/* ═══════════ SIDEBAR (Desktop) ═══════════ */}
        <aside className="hidden min-h-[calc(100vh-4rem)] w-64 border-r border-slate-800 bg-slate-950 p-6 md:block">
          <div className="space-y-2">
            {/* Overview */}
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
              to="/marketplace"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              Browse Marketplace
            </Link>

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

        {/* ═══════════ MAIN CONTENT ═══════════ */}
        <main className="flex-1 p-6 md:p-10">
          {/* Header */}
          <div className="mb-10">
            <p className="text-sm font-medium text-indigo-400">
              WebVault Dashboard
            </p>

            <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold tracking-tight md:text-4xl">
              Welcome back, {user?.username || 'User'} 
              <Hand className="h-8 w-8 text-yellow-400" />
            </h1>

            <p className="mt-2 text-slate-400">
              {isSeller && isBuyer
                ? 'Manage your websites and track your purchases, rentals, and installments.'
                : isSeller
                ? 'Manage your websites and monitor your marketplace activity.'
                : 'Track your purchases, rentals, and installment plans.'}
            </p>
          </div>

          {/* Stats error */}
          {statsError && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{statsError}</p>
            </div>
          )}

          {/* ─────────── PAYMENT ISSUES (seller) ─────────── */}
          {isSeller && defaults.length > 0 && (
            <PaymentIssuesSection
              defaults={defaults}
              setDefaults={setDefaults}
            />
          )}

          {loadingStats && (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading dashboard data...</p>
            </div>
          )}

          {!loadingStats && (
            <>
              {/* ═════════ SELLER STATS ═════════ */}
              {isSeller && sellerStats && (
                <>
                  <h2 className="mb-4 text-2xl font-semibold text-indigo-400">
                    Seller Overview
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <StatCard label="My Websites" value={sellerStats.total_websites ?? 0} />
                    <StatCard
                      label="Available"
                      value={sellerStats.available_websites ?? 0}
                      color="text-green-400"
                    />
                    <StatCard label="Sold" value={sellerStats.sold_websites ?? 0} />
                    <StatCard label="Rented" value={sellerStats.rented_websites ?? 0} />
                    <StatCard
                      label="Installments"
                      value={sellerStats.installment_websites ?? 0}
                    />
                    <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
                      <p className="text-sm text-slate-400">Portfolio Value</p>
                      <p className="mt-3 text-3xl font-bold text-indigo-400">
                        {formatCurrency(sellerStats.portfolio_value)}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* ═════════ BUYER STATS ═════════ */}
              {isBuyer && buyerStats && (
                <>
                  <h2 className="mb-4 mt-10 text-2xl font-semibold text-green-400">
                    Buyer Overview
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <StatCard
                      label="Total Purchases"
                      value={buyerStats.total_purchases ?? 0}
                      color="text-indigo-400"
                    />
                    <StatCard
                      label="Total Spent"
                      value={formatCurrency(buyerStats.total_spent)}
                      color="text-green-400"
                    />
                    <StatCard
                      label="Active Rentals"
                      value={buyerStats.active_rentals ?? 0}
                      color="text-blue-400"
                    />
                    <StatCard
                      label="Active Installments"
                      value={buyerStats.active_installments ?? 0}
                      color="text-yellow-400"
                    />
                    <StatCard
                      label="Total Orders"
                      value={buyerStats.total_orders ?? 0}
                    />
                  </div>
                </>
              )}
            </>
          )}

          {/* ═════════ SELLER QUICK ACTIONS ═════════ */}
          {isSeller && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Seller Quick Actions</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <QuickAction
                  to="/dashboard/add-website"
                  icon={PlusCircle}
                  title="List a Website"
                  body="Add a website to the marketplace."
                />
                <QuickAction
                  to="/dashboard/websites"
                  icon={Globe}
                  title="Manage Websites"
                  body="View and manage your listings."
                />
                <QuickAction
                  to="/marketplace"
                  icon={ShoppingBag}
                  title="Browse Marketplace"
                  body="Explore websites for sale."
                />
              </div>
            </div>
          )}

          {/* ═════════ BUYER QUICK ACTIONS ═════════ */}
          {isBuyer && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Buyer Quick Actions</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <QuickAction
                  to="/marketplace"
                  icon={Search}
                  title="Browse Marketplace"
                  body="Discover websites to buy or rent."
                />
                <QuickAction
                  to="/buyer/purchases"
                  icon={Package}
                  title="My Purchases"
                  body="View your purchased websites."
                />
                <QuickAction
                  to="/buyer/rentals"
                  icon={Calendar}
                  title="Active Rentals"
                  body="Manage your rented websites."
                />
              </div>
            </div>
          )}

          {/* ═════════ GETTING STARTED ═════════ */}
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
                  to="/marketplace"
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

/* ═══════════════════════════════════════════ */
/* PAYMENT ISSUES SECTION                       */
/* ═══════════════════════════════════════════ */

function PaymentIssuesSection({ defaults, setDefaults }) {
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const flash = (msg) => {
    setMessage(msg)
    setTimeout(() => setMessage(''), 3500)
  }

  const handleSuspend = async (defaultCase) => {
    const reason = window.prompt(
      `Suspend access for '${defaultCase.website_name}'?\n\n` +
        `Explain the reason (shown to the buyer):`
    )
    if (!reason || !reason.trim()) return

    setBusyId(defaultCase.id)
    setError('')

    try {
      await api.post(`/installments/${defaultCase.plan_id}/suspend/`, {
        reason: reason.trim(),
      })
      flash(`Access suspended for '${defaultCase.website_name}'.`)

      // Update local state
      setDefaults((prev) =>
        prev.map((d) =>
          d.id === defaultCase.id
            ? {
                ...d,
                status: 'suspended',
                suspended_at: new Date().toISOString(),
              }
            : d
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.error || 'Failed to suspend access.'
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleRestore = async (defaultCase) => {
    if (
      !window.confirm(
        `Restore access for '${defaultCase.website_name}'?\n\nOnly do this if the buyer has resumed payments.`
      )
    ) {
      return
    }

    setBusyId(defaultCase.id)
    setError('')

    try {
      await api.post(`/installments/${defaultCase.plan_id}/restore/`)
      flash(`Access restored for '${defaultCase.website_name}'.`)

      // Remove from list (case is resolved)
      setDefaults((prev) => prev.filter((d) => d.id !== defaultCase.id))
    } catch (err) {
      setError(
        err.response?.data?.error || 'Failed to restore access.'
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mb-10 rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold text-red-400">
            <AlertTriangle className="h-5 w-5" /> Payment Issues
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Buyers have missed payments. Review and act below.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-400">
          {defaults.length} issue{defaults.length === 1 ? '' : 's'}
        </span>
      </div>

      {message && (
        <div className="mt-4 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3">
          <p className="text-sm text-green-400">{message}</p>
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <div className="mt-5 space-y-3">
        {defaults.map((d) => (
          <PaymentIssueRow
            key={d.id}
            data={d}
            busy={busyId === d.id}
            onSuspend={() => handleSuspend(d)}
            onRestore={() => handleRestore(d)}
          />
        ))}
      </div>
    </div>
  )
}

function PaymentIssueRow({ data, busy, onSuspend, onRestore }) {
  const isSuspended = data.status === 'suspended'
  const isGraceExpired = data.status === 'grace_expired'
  const isOverdue = data.status === 'overdue'

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '—'

  const statusStyles = {
    overdue: {
      bg: 'border-yellow-500/30 bg-yellow-500/5',
      badge: 'bg-yellow-500/10 text-yellow-400',
      label: 'Overdue',
    },
    grace_expired: {
      bg: 'border-red-500/40 bg-red-500/10',
      badge: 'bg-red-500/20 text-red-400',
      label: 'Grace Expired',
    },
    suspended: {
      bg: 'border-red-500/50 bg-red-500/10',
      badge: 'bg-red-500/20 text-red-400',
      label: 'Suspended',
    },
  }

  const style = statusStyles[data.status] || statusStyles.overdue

  return (
    <div
      className={`flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between ${style.bg}`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/website/${data.website_id}`}
            className="truncate font-semibold text-white hover:text-indigo-400"
          >
            {data.website_name}
          </Link>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${style.badge}`}
          >
            {style.label}
          </span>
        </div>

        <p className="mt-1 text-sm text-slate-400">
          Buyer: <span className="text-slate-300">{data.buyer_username}</span>
        </p>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          {data.overdue_since && (
            <span>Overdue since {formatDate(data.overdue_since)}</span>
          )}
          {isGraceExpired && data.grace_expires_at && (
            <span>Grace ended {formatDate(data.grace_expires_at)}</span>
          )}
          {isSuspended && data.restoration_deadline && (
            <span className="text-red-400">
              Restore by {formatDate(data.restoration_deadline)}
            </span>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {isSuspended ? (
          <button
            onClick={onRestore}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50 sm:w-auto"
          >
            {busy ? 'Restoring...' : <><CheckCircle2 className="h-4 w-4" /> Restore Access</>}
          </button>
        ) : isGraceExpired ? (
          <button
            onClick={onSuspend}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50 sm:w-auto"
          >
            {busy ? 'Suspending...' : <><Ban className="h-4 w-4" /> Suspend Access</>}
          </button>
        ) : (
          <span className="inline-block text-xs text-slate-500">
            Waiting for grace period to end
          </span>
        )}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* REUSABLE SUBCOMPONENTS                       */
/* ═══════════════════════════════════════════ */

function StatCard({ label, value, color = '' }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-3 text-3xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

// Updated to accept a React Component as the 'icon' prop
function QuickAction({ to, icon: Icon, title, body }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{body}</p>
    </Link>
  )
}

export default Dashboard
