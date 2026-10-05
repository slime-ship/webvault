import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, ArrowRight } from 'lucide-react' // Added SVG imports

import Navbar from '../components/Navbar'
import api from '../services/api'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await api.get('/buyer/orders/')
        setOrders(response.data)
      } catch (err) {
        console.error('Failed to load orders:', err)
        setError('Unable to load your orders.')
      } finally {
        setLoading(false)
      }
    }
    loadOrders()
  }, [])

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatCurrency = (amount, currency) => {
    return `${currency || 'USD'} ${Number(amount).toLocaleString()}`
  }

  /*
  |--------------------------------------------------------------------------
  | CANCEL ORDER HANDLER
  |--------------------------------------------------------------------------
  */
  const handleDelete = async (orderId) => {
    if (
      !window.confirm(
        `Are you sure you want to cancel Order #${orderId}? This action cannot be undone.`
      )
    ) {
      return
    }

    setActionError('')
    setSuccessMessage('')
    setDeletingId(orderId)

    try {
      await api.delete(`/orders/${orderId}/delete/`)

      // Remove the order from the list
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
      setSuccessMessage(`Order #${orderId} has been cancelled.`)

      setTimeout(() => setSuccessMessage(''), 4000)
    } catch (err) {
      console.error('Delete failed:', err)
      setActionError(
        err.response?.data?.error ||
          'Failed to cancel the order. Please try again.'
      )
      setTimeout(() => setActionError(''), 4000)
    } finally {
      setDeletingId(null)
    }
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
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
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
              className="block rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white"
            >
              Order History
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Order History</h1>
            <p className="mt-2 text-slate-400">
              All your orders and their current status.
            </p>
          </div>

          {/* Success message */}
          {successMessage && (
            <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4">
              <p className="text-sm text-green-400">{successMessage}</p>
            </div>
          )}

          {/* Error message */}
          {actionError && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{actionError}</p>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading your orders...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                {/* Replaced 📋 with ClipboardList SVG */}
                <ClipboardList className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">No orders yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                You haven't placed any orders. Browse the marketplace and make your first purchase.
              </p>
              <Link
                to="/"
                className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Browse Marketplace
                {/* Added ArrowRight for consistency */}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
              <table className="w-full table-auto text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950 text-left">
                    <th className="px-6 py-4 font-medium text-slate-400">Order #</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Date</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Total</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Status</th>
                    <th className="px-6 py-4 text-right font-medium text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-slate-800 hover:bg-slate-950/50"
                    >
                      <td className="px-6 py-4 font-medium text-white">
                        #{order.id}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {formatCurrency(order.total_amount, order.currency)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status.charAt(0).toUpperCase() +
                            order.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            to={`/orders/${order.id}`}
                            className="text-indigo-400 hover:text-indigo-300"
                          >
                            View
                          </Link>

                          {order.status === 'pending' && (
                            <button
                              onClick={() => handleDelete(order.id)}
                              disabled={deletingId === order.id}
                              className="text-red-400 hover:text-red-300 disabled:opacity-50"
                              title="Cancel order"
                            >
                              {deletingId === order.id
                                ? 'Cancelling...'
                                : 'Cancel'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default MyOrders
