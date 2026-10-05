import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  CreditCard, 
  Ban, 
  AlertOctagon, 
  AlertTriangle, 
  Check 
} from 'lucide-react' // Added SVG imports

import Navbar from '../components/Navbar'
import api from '../services/api'

function MyInstallments() {
  const [installments, setInstallments] = useState([])
  const [defaultStatuses, setDefaultStatuses] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  // ─────────────────────────────────────────────
  // Load installments
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadInstallments = async () => {
      try {
        const response = await api.get('/buyer/installments/')
        setInstallments(response.data)

        // Load default status for each plan in parallel
        const statuses = {}
        await Promise.all(
          response.data.map(async (plan) => {
            try {
              const res = await api.get(
                `/installments/${plan.id}/default-status/`
              )
              statuses[plan.id] = res.data
            } catch (err) {
              console.error(`Status fetch failed for plan ${plan.id}:`, err)
            }
          })
        )
        setDefaultStatuses(statuses)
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

  const formatDate = (d) => {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const daysUntil = (date) => {
    if (!date) return null
    const diff = Math.ceil(
      (new Date(date) - new Date()) / (1000 * 60 * 60 * 24)
    )
    return diff
  }

  // ─────────────────────────────────────────────
  // Cancel pending installment
  // ─────────────────────────────────────────────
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
        {/* Sidebar (desktop) */}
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

        {/* Main content */}
        <main className="flex-1 p-4 md:p-10">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl font-bold md:text-3xl">
              Installment Plans
            </h1>
            <p className="mt-2 text-sm text-slate-400 md:text-base">
              Your active installment plans and progress.
            </p>
          </div>

          {/* Global banners */}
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

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading your installments...</p>
            </div>
          )}

          {/* Load error */}
          {error && !loading && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && installments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                {/* Replaced 💳 with CreditCard SVG */}
                <CreditCard className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">
                No installment plans
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                You don't have any active installment plans. Browse the
                marketplace and choose an installment option.
              </p>
              <Link
                to="/marketplace"
                className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Browse Marketplace
              </Link>
            </div>
          )}

          {/* Plans list */}
          {!loading && !error && installments.length > 0 && (
            <div className="mt-6 space-y-6">
              {installments.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  defaultStatus={defaultStatuses[plan.id]}
                  onCancel={handleCancel}
                  deletingId={deletingId}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  daysUntil={daysUntil}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* PLAN CARD                                    */
/* ═══════════════════════════════════════════ */

function PlanCard({
  plan,
  defaultStatus,
  onCancel,
  deletingId,
  formatCurrency,
  formatDate,
  daysUntil,
}) {
  const isPending = plan.order_status === 'pending'
  const isSuspended = plan.suspended_at || defaultStatus?.status === 'suspended'
  const isOverdue = defaultStatus?.status === 'overdue'
  const isGraceExpired = defaultStatus?.status === 'grace_expired'

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-slate-900 ${
        isSuspended
          ? 'border-red-500/40'
          : isGraceExpired
          ? 'border-red-500/30'
          : isOverdue
          ? 'border-yellow-500/30'
          : 'border-slate-800'
      }`}
    >
      {/* ─── SUSPENSION BANNER ─── */}
      {isSuspended && (
        <div className="border-b border-red-500/30 bg-red-500/10 px-5 py-4">
          <div className="flex items-start gap-3">
            {/* Replaced 🚫 with Ban SVG */}
            <Ban className="h-6 w-6 shrink-0 text-red-400" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-red-400">Access Suspended</p>
              <p className="mt-1 text-sm text-slate-300">
                {plan.suspension_reason ||
                  defaultStatus?.default_case?.suspension_reason ||
                  'Overdue installment payments.'}
              </p>
              {defaultStatus?.default_case?.restoration_deadline && (
                <p className="mt-2 text-xs text-red-400/80">
                  Restore access by{' '}
                  {formatDate(defaultStatus.default_case.restoration_deadline)}
                  . After this date, the agreement will be terminated.
                </p>
              )}
              <Link
                to={`/orders/${plan.order_id}`}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
              >
                {/* Replaced 💳 with CreditCard SVG */}
                <CreditCard className="h-4 w-4" /> Resume Payments Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ─── GRACE EXPIRED BANNER ─── */}
      {!isSuspended && isGraceExpired && (
        <div className="border-b border-red-500/30 bg-red-500/5 px-5 py-4">
          <div className="flex items-start gap-3">
            {/* Replaced 🚨 with AlertOctagon SVG */}
            <AlertOctagon className="h-6 w-6 shrink-0 text-red-400" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-red-400">
                Grace Period Expired
              </p>
              <p className="mt-1 text-sm text-slate-300">
                The seller can suspend access to your credentials at any
                time. Pay the overdue amount immediately to avoid
                suspension.
              </p>
              <Link
                to={`/orders/${plan.order_id}`}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
              >
                {/* Replaced 💳 with CreditCard SVG */}
                <CreditCard className="h-4 w-4" /> Pay Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ─── OVERDUE BANNER ─── */}
      {!isSuspended && !isGraceExpired && isOverdue && (
        <div className="border-b border-yellow-500/30 bg-yellow-500/5 px-5 py-4">
          <div className="flex items-start gap-3">
            {/* Replaced ⚠️ with AlertTriangle SVG */}
            <AlertTriangle className="h-6 w-6 shrink-0 text-yellow-400" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-yellow-400">
                Payment Overdue
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Your payment is late. Grace period ends on{' '}
                {defaultStatus?.default_case?.grace_expires_at
                  ? formatDate(defaultStatus.default_case.grace_expires_at)
                  : '—'}
                . Pay now to avoid suspension.
              </p>
              <Link
                to={`/orders/${plan.order_id}`}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
              >
                {/* Replaced 💳 with CreditCard SVG */}
                <CreditCard className="h-4 w-4" /> Pay Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ─── MAIN CARD BODY ─── */}
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 flex-1">
            <Link
              to={`/website/${plan.website_id}`}
              className="text-lg font-semibold text-white hover:text-indigo-400 sm:text-xl"
            >
              {plan.website_name}
            </Link>
            <p className="mt-1 text-sm text-slate-400">
              {plan.number_of_installments} payments ·{' '}
              <span className="capitalize">{plan.frequency}</span>
            </p>
          </div>

          {/* Status badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                plan.status === 'active'
                  ? 'bg-green-500/10 text-green-400'
                  : plan.status === 'completed'
                  ? 'bg-blue-500/10 text-blue-400'
                  : plan.status === 'defaulted'
                  ? 'bg-red-500/10 text-red-400'
                  : 'bg-slate-500/10 text-slate-400'
              }`}
            >
              {plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}
            </span>

            {isPending && (
              <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-400">
                Unpaid
              </span>
            )}

            {isSuspended && (
              <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-400">
                Suspended
              </span>
            )}

            {isOverdue && !isSuspended && (
              <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-semibold text-yellow-400">
                Overdue
              </span>
            )}
          </div>
        </div>

        {/* ─── FINANCIAL SUMMARY ─── */}
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Total</p>
            <p className="mt-1 font-semibold text-white">
              {formatCurrency(plan.total_amount, plan.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Paid</p>
            <p className="mt-1 font-semibold text-green-400">
              {formatCurrency(plan.total_paid, plan.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Remaining</p>
            <p className="mt-1 font-semibold text-yellow-400">
              {formatCurrency(
                plan.total_amount - plan.total_paid,
                plan.currency
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Progress</p>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${Math.min(plan.progress, 100)}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-slate-400">{plan.progress}%</p>
          </div>
        </div>

        {/* ─── PAYMENT SCHEDULE ─── */}
        {plan.payments && plan.payments.length > 0 && (
          <div className="mt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Payment Schedule
            </p>
            <div className="space-y-2">
              {plan.payments.map((payment, idx) => (
                <PaymentRow
                  key={payment.id}
                  payment={payment}
                  index={idx + 1}
                  currency={plan.currency}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  daysUntil={daysUntil}
                />
              ))}
            </div>
          </div>
        )}

        {/* ─── ACTIONS ─── */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to={`/website/${plan.website_id}`}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
          >
            View Website
          </Link>

          {isPending && (
            <>
              <Link
                to={`/orders/${plan.order_id}`}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
              >
                Pay Deposit
              </Link>
              <button
                onClick={() => onCancel(plan.order_id)}
                disabled={deletingId === plan.order_id}
                className="rounded-lg border border-red-700/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingId === plan.order_id ? 'Cancelling...' : 'Cancel'}
              </button>
            </>
          )}

          {!isPending && plan.status === 'active' && !isSuspended && (
            <Link
              to={`/orders/${plan.order_id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
            >
              {/* Replaced 💳 with CreditCard SVG */}
              <CreditCard className="h-4 w-4" /> Pay Installment
            </Link>
          )}

          {!isPending && plan.status === 'active' && (
            <Link
              to={`/handover/${plan.order_item_id || ''}`}
              className="rounded-lg border border-indigo-500/50 px-4 py-2 text-sm font-medium text-indigo-400 transition hover:bg-indigo-500/10"
            >
              View Handover
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* PAYMENT ROW                                  */
/* ═══════════════════════════════════════════ */

function PaymentRow({
  payment,
  index,
  currency,
  formatCurrency,
  formatDate,
  daysUntil,
}) {
  const isPaid = payment.status === 'paid'
  const isOverdue = payment.status === 'overdue'
  const isPending = payment.status === 'pending'

  const days = daysUntil(payment.due_date)
  const isDueSoon = isPending && days !== null && days <= 3 && days >= 0

  return (
    <div
      className={`flex flex-col gap-2 rounded-lg border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
        isPaid
          ? 'border-green-500/20 bg-green-500/5'
          : isOverdue
          ? 'border-red-500/30 bg-red-500/5'
          : isDueSoon
          ? 'border-yellow-500/30 bg-yellow-500/5'
          : 'border-slate-800 bg-slate-950'
      }`}
    >
      {/* Left: index + amount */}
      <div className="flex items-center gap-3">
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
            isPaid
              ? 'bg-green-500/20 text-green-400'
              : isOverdue
              ? 'bg-red-500/20 text-red-400'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {/* Replaced ✓ with Check SVG */}
          {isPaid ? <Check className="h-4 w-4" /> : index}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white">
            {formatCurrency(payment.amount, currency)}
          </p>
          <p className="text-xs text-slate-500">
            {isPaid
              ? `Paid ${formatDate(payment.paid_date)}`
              : `Due ${formatDate(payment.due_date)}`}
          </p>
        </div>
      </div>

      {/* Right: status */}
      <div className="flex items-center gap-2">
        {isPaid && (
          <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
            Paid
          </span>
        )}
        {isOverdue && (
          <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400">
            Overdue {days !== null && days < 0 && `· ${Math.abs(days)}d late`}
          </span>
        )}
        {isPending && !isDueSoon && (
          <span className="text-xs text-slate-500">
            {days !== null && days > 0
              ? `in ${days} day${days === 1 ? '' : 's'}`
              : 'Upcoming'}
          </span>
        )}
        {isDueSoon && (
          <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-400">
            Due in {days}d
          </span>
        )}
      </div>
    </div>
  )
}

export default MyInstallments
