import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import {
  getAdminPayouts,
  approvePayout,
  rejectPayout,
} from '../../services/payoutService'

function AdminPayouts() {
  const [payouts, setPayouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [statusFilter, setStatusFilter] = useState('pending')
  const [busyId, setBusyId] = useState(null)

  // Reject modal state
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejecting, setRejecting] = useState(false)

  /* ═══════════════════════════════════════════ */
  /* LOAD PAYOUTS                                 */
  /* ═══════════════════════════════════════════ */

  const loadPayouts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getAdminPayouts(statusFilter)
      setPayouts(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load payouts:', err)
      setError(
        err.response?.data?.error || 'Unable to load payouts.'
      )
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    loadPayouts()
  }, [loadPayouts])

  /* ═══════════════════════════════════════════ */
  /* AUTO-REFRESH WHILE PROCESSING                */
  /* ═══════════════════════════════════════════ */

  useEffect(() => {
    // If we're viewing pending or processing, poll every 30s
    // so the admin sees status updates from Paystack webhooks
    if (!['pending', 'processing', 'all', ''].includes(statusFilter)) return

    const interval = setInterval(() => {
      loadPayouts()
    }, 30000)

    return () => clearInterval(interval)
  }, [statusFilter, loadPayouts])

  /* ═══════════════════════════════════════════ */
  /* APPROVE PAYOUT                               */
  /* ═══════════════════════════════════════════ */

  const handleApprove = async (payout) => {
    const confirmed = window.confirm(
      `Approve payout #${payout.id}?\n\n` +
      `Seller: ${payout.seller_username}\n` +
      `Amount: $${Number(payout.amount).toLocaleString()}\n` +
      `Bank: ${payout.bank_account_snapshot?.bank_name || '—'}\n\n` +
      `This will IMMEDIATELY send money from your Paystack balance ` +
      `to the seller's bank account. This action cannot be undone.`
    )
    if (!confirmed) return

    setBusyId(payout.id)
    setError('')
    setSuccess('')

    try {
      const result = await approvePayout(payout.id)
      setSuccess(
        `✅ Payout #${payout.id} approved. ` +
        `Transfer ${result.payout?.paystack_transfer_code || 'initiated'} ` +
        `is now processing via Paystack.`
      )
      setTimeout(() => setSuccess(''), 5000)
      loadPayouts()
    } catch (err) {
      console.error('Approve failed:', err)
      const msg =
        err.response?.data?.error ||
        'Approval failed. Check your Paystack balance and try again.'
      setError(msg)
      setTimeout(() => setError(''), 8000)
    } finally {
      setBusyId(null)
    }
  }

  /* ═══════════════════════════════════════════ */
  /* REJECT PAYOUT                                */
  /* ═══════════════════════════════════════════ */

  const openRejectModal = (payout) => {
    setRejectTarget(payout)
    setRejectReason('')
    setShowRejectModal(true)
  }

  const handleConfirmReject = async () => {
    if (!rejectReason.trim() || !rejectTarget) return

    setRejecting(true)
    setError('')
    setSuccess('')

    try {
      await rejectPayout(rejectTarget.id, rejectReason.trim())
      setSuccess(`Payout #${rejectTarget.id} rejected. Seller notified.`)
      setTimeout(() => setSuccess(''), 5000)
      setShowRejectModal(false)
      setRejectTarget(null)
      setRejectReason('')
      loadPayouts()
    } catch (err) {
      console.error('Reject failed:', err)
      setError(
        err.response?.data?.error || 'Failed to reject payout.'
      )
      setTimeout(() => setError(''), 5000)
    } finally {
      setRejecting(false)
    }
  }

  /* ═══════════════════════════════════════════ */
  /* RENDER HELPERS                               */
  /* ═══════════════════════════════════════════ */

  const formatMoney = (value) =>
    `$${Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—'

  const statusColor = (s) =>
    ({
      pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
      approved: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      processing: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      paid: 'bg-green-500/10 text-green-400 border-green-500/30',
      failed: 'bg-red-500/10 text-red-400 border-red-500/30',
      rejected: 'bg-red-500/10 text-red-400 border-red-500/30',
    }[s] || 'bg-slate-500/10 text-slate-400 border-slate-500/30')

  // Summary stats for the current filter
  const totalAmount = payouts.reduce((sum, p) => sum + Number(p.amount), 0)

  const filterTabs = [
    { key: 'pending', label: 'Pending' },
    { key: 'processing', label: 'Processing' },
    { key: 'paid', label: 'Paid' },
    { key: 'failed', label: 'Failed' },
    { key: 'rejected', label: 'Rejected' },
    { key: '', label: 'All' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Payouts</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Review and approve seller payout requests.
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-3">
          <p className="text-sm text-green-400">{success}</p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="mb-6 -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="flex gap-2 whitespace-nowrap pb-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                statusFilter === tab.key
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-500 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary bar */}
      {!loading && payouts.length > 0 && (
        <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">
                {statusFilter ? `${statusFilter} payouts` : 'Total payouts'}
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                {payouts.length}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Total amount
              </p>
              <p className="mt-1 text-2xl font-bold text-indigo-400">
                {formatMoney(totalAmount)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center">
          <p className="text-slate-400">Loading payouts...</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && payouts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-500/10 text-2xl">
            ✓
          </div>
          <h2 className="mt-5 text-xl font-semibold">
            No {statusFilter || 'pending'} payouts
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            {statusFilter === 'pending'
              ? 'All seller payout requests have been processed. Well done!'
              : 'Nothing to show for this filter.'}
          </p>
        </div>
      )}

      {/* Payouts list */}
      {!loading && payouts.length > 0 && (
        <div className="space-y-3">
          {payouts.map((p) => (
            <PayoutCard
              key={p.id}
              payout={p}
              busy={busyId === p.id}
              onApprove={() => handleApprove(p)}
              onReject={() => openRejectModal(p)}
              formatMoney={formatMoney}
              formatDate={formatDate}
              statusColor={statusColor}
            />
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white">
              Reject Payout #{rejectTarget.id}
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              The seller will be notified with the reason below. Be clear and
              specific so they can correct the issue.
            </p>

            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-xs text-slate-500">Seller</p>
              <p className="text-sm font-medium text-white">
                {rejectTarget.seller_username}
              </p>
              <p className="mt-2 text-xs text-slate-500">Amount</p>
              <p className="text-sm font-medium text-white">
                {formatMoney(rejectTarget.amount)}
              </p>
            </div>

            <label className="mt-4 mb-2 block text-sm font-medium text-slate-300">
              Reason for rejection
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              maxLength={2000}
              placeholder="e.g., Suspicious activity detected. Please contact support."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
            />

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={() => {
                  setShowRejectModal(false)
                  setRejectTarget(null)
                  setRejectReason('')
                }}
                disabled={rejecting}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={rejecting || !rejectReason.trim()}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {rejecting ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* PAYOUT CARD                                  */
/* ═══════════════════════════════════════════ */

function PayoutCard({
  payout: p,
  busy,
  onApprove,
  onReject,
  formatMoney,
  formatDate,
  statusColor,
}) {
  const canAct = p.status === 'pending'
  const isProcessing = ['approved', 'processing'].includes(p.status)
  const snapshot = p.bank_account_snapshot || {}

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-indigo-500/30">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-semibold text-white">
              {formatMoney(p.amount)}
            </h3>
            <span
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusColor(
                p.status
              )}`}
            >
              {p.status}
            </span>
            <span className="text-xs text-slate-500">
              Payout #{p.id}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="text-slate-400">
              Seller:{' '}
              <Link
                to={`/seller/${p.seller_username}`}
                className="font-medium text-white hover:text-indigo-400"
              >
                {p.seller_username}
              </Link>
            </span>
            <span className="text-xs text-slate-500">
              Requested {formatDate(p.created_at)}
            </span>
          </div>

          {/* Bank details snapshot */}
          {snapshot.bank_name && (
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Destination Account
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {snapshot.account_name}
              </p>
              <p className="text-xs text-slate-400">
                {snapshot.bank_name} · {snapshot.account_number}
              </p>
            </div>
          )}

          {/* Reference */}
          <p className="mt-3 truncate text-xs text-slate-500">
            Ref: <span className="font-mono">{p.reference}</span>
          </p>

          {/* Paystack transfer code (if processing/paid) */}
          {p.paystack_transfer_code && (
            <p className="mt-1 truncate text-xs text-slate-500">
              Paystack Transfer:{' '}
              <span className="font-mono text-blue-400">
                {p.paystack_transfer_code}
              </span>
            </p>
          )}

          {/* Rejection reason */}
          {p.rejection_reason && (
            <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-xs font-medium text-red-400">
                Rejection reason
              </p>
              <p className="mt-1 text-sm text-slate-300">
                {p.rejection_reason}
              </p>
            </div>
          )}

          {/* Failure reason */}
          {p.status === 'failed' && p.notes && (
            <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-xs font-medium text-red-400">
                Failure reason
              </p>
              <p className="mt-1 text-sm text-slate-300">{p.notes}</p>
            </div>
          )}

          {/* Paid date */}
          {p.status === 'paid' && p.paid_at && (
            <p className="mt-3 text-xs text-green-400">
              ✓ Paid {formatDate(p.paid_at)}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          {canAct && (
            <>
              <button
                onClick={onApprove}
                disabled={busy}
                className="w-full rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {busy ? 'Processing...' : '✓ Approve & Send'}
              </button>
              <button
                onClick={onReject}
                disabled={busy}
                className="w-full rounded-lg border border-red-700/50 px-5 py-2.5 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Reject
              </button>
            </>
          )}

          {isProcessing && (
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 px-4 py-2 text-center">
              <p className="text-xs text-blue-300">
                ⏳ Awaiting Paystack confirmation
              </p>
            </div>
          )}

          {p.status === 'paid' && (
            <div className="rounded-lg border border-green-500/20 bg-green-500/5 px-4 py-2 text-center">
              <p className="text-xs text-green-400">✓ Complete</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminPayouts
