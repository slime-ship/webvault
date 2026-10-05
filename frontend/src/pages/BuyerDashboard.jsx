import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Hand, 
  Search, 
  Package, 
  Calendar, 
  ArrowRight 
} from 'lucide-react'

import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function BuyerDashboard() {
  const { logout } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await api.get('/buyer/dashboard/stats/')
        setStats(response.data)
      } catch (err) {
        console.error('Failed to load buyer stats:', err)
        setError('Unable to load your dashboard.')
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  // USD as default currency
  const formatCurrency = (value) => {
    return `$${Number(value || 0).toLocaleString()}`
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="hidden min-h-[calc(100vh-4rem)] w-64 border-r border-slate-800 bg-slate-950 p-6 md:block">
          <div className="space-y-2">
            <Link
              to="/buyer/dashboard"
              className="block rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white"
            >
              Overview
            </Link>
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

            <div className="my-4 border-t border-slate-800" />
            
            <Link
              to="/"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              Browse Marketplace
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
          <div className="mb-10">
            <p className="text-sm font-medium text-indigo-400">Buyer Dashboard</p>
            {/* Replaced 👋 with Hand SVG */}
            <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold tracking-tight md:text-4xl">
              Welcome back <Hand className="h-8 w-8 text-yellow-400" />
            </h1>
            <p className="mt-2 text-slate-400">
              Manage your purchases, rentals, and installments.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading your dashboard...</p>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm text-slate-400">Total Purchases</p>
                  <p className="mt-3 text-3xl font-bold text-indigo-400">
                    {stats?.total_purchases ?? 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm text-slate-400">Total Spent</p>
                  <p className="mt-3 text-3xl font-bold text-green-400">
                    {formatCurrency(stats?.total_spent)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm text-slate-400">Active Rentals</p>
                  <p className="mt-3 text-3xl font-bold text-blue-400">
                    {stats?.active_rentals ?? 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm text-slate-400">Active Installments</p>
                  <p className="mt-3 text-3xl font-bold text-yellow-400">
                    {stats?.active_installments ?? 0}
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-10">
                <h2 className="text-xl font-semibold">Quick Actions</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <Link
                    to="/"
                    className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                      {/* Replaced 🔍 with Search SVG */}
                      <Search className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">Browse Marketplace</h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Discover websites available for purchase.
                    </p>
                  </Link>
                  <Link
                    to="/buyer/purchases"
                    className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                      {/* Replaced 📦 with Package SVG */}
                      <Package className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">View Purchases</h3>
                    <p className="mt-2 text-sm text-slate-400">
                      See all websites you've purchased.
                    </p>
                  </Link>
                  <Link
                    to="/buyer/rentals"
                    className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                      {/* Replaced 📅 with Calendar SVG */}
                      <Calendar className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">Active Rentals</h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Manage your rented websites.
                    </p>
                  </Link>
                </div>
              </div>

              {/* Recent Orders Preview */}
              <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Recent Orders</h2>
                  <Link
                    to="/buyer/orders"
                    className="group flex items-center gap-1.5 text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
                  >
                    View all
                    {/* Added ArrowRight SVG for consistency with Home.jsx */}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  Your recent orders and their status.
                </p>
                <div className="mt-6 rounded-xl bg-slate-950 p-4 text-center">
                  <p className="text-sm text-slate-500">
                    Click "Order History" to see all your orders.
                  </p>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default BuyerDashboard
