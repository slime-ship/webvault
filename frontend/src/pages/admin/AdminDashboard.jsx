import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/admin/overview/')
        setData(res.data)
      } catch (err) {
        console.error(err)
        setError('Unable to load admin overview.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const money = (v) => `$${Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  if (loading) return <p className="text-slate-400">Loading overview...</p>
  if (error) return <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">{error}</div>

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-indigo-400">Admin Panel</p>
        <h1 className="mt-2 text-3xl font-bold">Platform Overview</h1>
        <p className="mt-2 text-slate-400">Monitor activity and health of the WebVault marketplace.</p>
      </div>

      {/* Revenue */}
      <h2 className="mb-4 text-xl font-semibold text-green-400">Revenue</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-6">
          <p className="text-sm text-slate-400">Gross Revenue</p>
          <p className="mt-3 text-3xl font-bold text-green-400">{money(data.revenue.gross)}</p>
          <p className="mt-2 text-xs text-slate-500">All paid orders combined</p>
        </div>
        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
          <p className="text-sm text-slate-400">Platform Commission</p>
          <p className="mt-3 text-3xl font-bold text-indigo-400">{money(data.revenue.commission)}</p>
          <p className="mt-2 text-xs text-slate-500">
            {Math.round(data.revenue.commission_rate * 100)}% of gross
          </p>
        </div>
      </div>

      {/* Users */}
      <h2 className="mb-4 mt-10 text-xl font-semibold">Users</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total" value={data.users.total} />
        <StatCard label="Sellers" value={data.users.sellers} color="text-indigo-400" />
        <StatCard label="Buyers" value={data.users.buyers} color="text-blue-400" />
        <StatCard label="Staff" value={data.users.staff} color="text-yellow-400" />
        <StatCard label="Active" value={data.users.active} color="text-green-400" />
      </div>

      {/* Listings */}
      <h2 className="mb-4 mt-10 text-xl font-semibold">Listings</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total" value={data.listings.total} />
        <StatCard label="Available" value={data.listings.available} color="text-green-400" />
        <StatCard label="Sold" value={data.listings.sold} color="text-blue-400" />
        <StatCard label="Rented" value={data.listings.rented} color="text-yellow-400" />
        <StatCard label="Installment" value={data.listings.installment} color="text-purple-400" />
      </div>

      {/* Orders */}
      <h2 className="mb-4 mt-10 text-xl font-semibold">Orders</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total" value={data.orders.total} />
        <StatCard label="Pending" value={data.orders.pending} color="text-yellow-400" />
        <StatCard label="Paid" value={data.orders.paid} color="text-blue-400" />
        <StatCard label="Completed" value={data.orders.completed} color="text-green-400" />
        <StatCard label="Cancelled" value={data.orders.cancelled} color="text-red-400" />
      </div>

      {/* Recent Activity */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent Users</h3>
            <Link to="/admin/users" className="text-sm text-indigo-400 hover:text-indigo-300">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recent_users.map((u) => (
              <div key={u.id} className="flex items-center justify-between rounded-lg bg-slate-950 p-3">
                <div>
                  <p className="text-sm font-medium text-white">{u.username}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="flex gap-1">
                  {u.is_seller && <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-400">Seller</span>}
                  {u.is_buyer && <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400">Buyer</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm text-indigo-400 hover:text-indigo-300">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recent_orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-lg bg-slate-950 p-3">
                <div>
                  <p className="text-sm font-medium text-white">Order #{o.id}</p>
                  <p className="text-xs text-slate-500">{o.buyer_username}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{money(o.total_amount)}</p>
                  <p className="text-xs text-slate-500 capitalize">{o.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, color = 'text-white' }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-3 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export default AdminDashboard