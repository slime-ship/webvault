import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)
      const res = await api.get(`/admin/orders/?${params.toString()}`)
      setOrders(res.data)
    } catch (err) {
      setError('Unable to load orders.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [search, statusFilter])

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-400 bg-yellow-500/10',
      paid: 'text-blue-400 bg-blue-500/10',
      completed: 'text-green-400 bg-green-500/10',
      cancelled: 'text-red-400 bg-red-500/10',
      refunded: 'text-gray-400 bg-gray-500/10',
    }
    return colors[status] || 'text-slate-400 bg-slate-500/10'
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })

  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Orders</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Monitor all platform transactions.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Search by order # or buyer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 sm:w-48"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {loading && <p className="text-slate-400">Loading orders...</p>}

      {!loading && orders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
          <p className="text-sm text-slate-400">No orders found.</p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <>
          {/* ────────── MOBILE CARDS ────────── */}
          <div className="space-y-3 md:hidden">
            {orders.map((o) => (
              <div
                key={o.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white">Order #{o.id}</p>
                    <p className="mt-1 truncate text-sm text-slate-400">
                      {o.buyer_username || 'Unknown buyer'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                      o.status
                    )}`}
                  >
                    {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Amount</p>
                    <p className="mt-1 font-semibold text-white">
                      {o.currency} {Number(o.total_amount).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Date</p>
                    <p className="mt-1 text-sm text-slate-300">
                      {formatDate(o.created_at)}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/orders/${o.id}`}
                  className="mt-4 block rounded-lg border border-slate-700 py-2.5 text-center text-sm font-medium text-indigo-400 transition hover:border-indigo-500 hover:bg-indigo-500/5"
                >
                  View Order
                </Link>
              </div>
            ))}
          </div>

          {/* ────────── DESKTOP TABLE ────────── */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950 text-left">
                  <th className="px-6 py-4 font-medium text-slate-400">Order</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Buyer</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Amount</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Status</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Date</th>
                  <th className="px-6 py-4 text-right font-medium text-slate-400">
                    View
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-slate-800 hover:bg-slate-950/50"
                  >
                    <td className="px-6 py-4 font-medium text-white">
                      #{o.id}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {o.buyer_username}
                    </td>
                    <td className="px-6 py-4 text-white">
                      {o.currency} {Number(o.total_amount).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                          o.status
                        )}`}
                      >
                        {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {formatDate(o.created_at)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/orders/${o.id}`}
                        className="text-indigo-400 hover:text-indigo-300"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminOrders