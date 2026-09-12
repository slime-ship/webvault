import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import Navbar from '../components/Navbar'
import api from '../services/api'

function MyInstallments() {
  const [installments, setInstallments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const loadInstallments = async () => {
      try {
        const response = await api.get('/buyer/installments/')
        setInstallments(response.data)
      } catch (err) {
        console.error('Failed to load installments:', err)
        setError('Unable to load your installments.')
      } finally {
        setLoading(false)
      }
    }
    loadInstallments()
  }, [])

  const formatCurrency = (amount, currency) => {
    return `${currency || 'USD'} ${Number(amount).toLocaleString()}`
  }

  /*
  |--------------------------------------------------------------------------
  | CANCEL INSTALLMENT (only if parent order is still pending)
  |--------------------------------------------------------------------------
  */
  const handleCancel = async (orderId) => {
    if (
      !window.confirm(
        `Cancel this installment plan? This will delete Order #${orderId} and cannot be undone.`
      )
    ) {
      return
    }

    setActionError('')
    setSuccessMessage('')
    setDeletingId(orderId)

    try {
      await api.delete(`/orders/${orderId}/delete/`)

      // Remove the plan tied to this order
      setInstallments((prev) =>
        prev.filter((plan) => plan.order_id !== orderId)
      )
      setSuccessMessage(`Installment order #${orderId} has been cancelled.`)
      setTimeout(() => setSuccessMessage(''), 4000)
    } catch (err) {
      console.error('Cancel failed:', err)
      setActionError(
        err.response?.data?.error ||
          'Failed to cancel the installment. Please try again.'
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
              className="block rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white"
            >
              Installments
            </Link>
            <Link
              to="/buyer/orders"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              Order History
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Installment Plans</h1>
            <p className="mt-2 text-slate-400">
              Your active installment plans and progress.
            </p>
          </div>

          {/* Success / Error banners */}
          {successMessage && (
            <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4">
              <p className="text-sm text-green-400">{successMessage}</p>
            </div>
          )}

          {actionError && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{actionError}</p>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading your installments...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {!loading && !error && installments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-2xl text-indigo-400">
                💳
              </div>
              <h2 className="mt-5 text-xl font-semibold">
                No installment plans
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                You don't have any active installment plans. Browse the
                marketplace and choose an installment option.
              </p>
              <Link
                to="/"
                className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Browse Marketplace
              </Link>
            </div>
          )}

          {!loading && !error && installments.length > 0 && (
            <div className="mt-6 space-y-6">
              {installments.map((plan) => {
                const isPending = plan.order_status === 'pending'

                return (
                  <div
                    key={plan.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h2 className="text-xl font-semibold">
                          {plan.website_name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                          {plan.number_of_installments} payments (
                          {plan.frequency})
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            plan.status === 'active'
                              ? 'bg-green-500/10 text-green-400'
                              : plan.status === 'completed'
                              ? 'bg-blue-500/10 text-blue-400'
                              : 'bg-red-500/10 text-red-400'
                          }`}
                        >
                          {plan.status.charAt(0).toUpperCase() +
                            plan.status.slice(1)}
                        </span>

                        {/* Show PENDING badge if the parent order is still pending */}
                        {isPending && (
                          <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-400">
                            Unpaid
                          </span>
                        )}

                        <Link
                          to={`/website/${plan.website_id}`}
                          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                        >
                          View
                        </Link>

                        {/* Cancel button only when parent order is pending */}
                        {isPending && (
                          <button
                            onClick={() => handleCancel(plan.order_id)}
                            disabled={deletingId === plan.order_id}
                            className="rounded-lg border border-red-700/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId === plan.order_id
                              ? 'Cancelling...'
                              : 'Cancel'}
                          </button>
                        )}

                        {/* Pay Now shortcut if still pending */}
                        {isPending && (
                          <Link
                            to={`/orders/${plan.order_id}`}
                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
                          >
                            Pay Now
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                      <div>
                        <p className="text-xs text-slate-500">Total Amount</p>
                        <p className="font-semibold text-white">
                          {formatCurrency(plan.total_amount, plan.currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Paid</p>
                        <p className="font-semibold text-green-400">
                          {formatCurrency(plan.total_paid, plan.currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Remaining</p>
                        <p className="font-semibold text-yellow-400">
                          {formatCurrency(
                            plan.total_amount - plan.total_paid,
                            plan.currency
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Progress</p>
                        <div className="mt-1 h-2 w-full rounded-full bg-slate-700">
                          <div
                            className="h-2 rounded-full bg-indigo-500 transition-all duration-500"
                            style={{
                              width: `${Math.min(plan.progress, 100)}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {plan.progress}%
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default MyInstallments