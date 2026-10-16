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

  // Paystack balance
  const [balance, setBalance] = useState(null)
  const [balanceLoading, setBalanceLoading] = useState(true)
  const [balanceError, setBalanceError] = useState('')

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
      setError(err.response?.data?.error || 'Unable to load payouts.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    loadPayouts()
  }, [loadPayouts])

  /* ═══════════════════════════════════════════ */
  /* LOAD PAYSTACK BALANCE                        */
  /* ═══════════════════════════════════════════ */

  const loadBalance = useCallback(async () => {
    setBalanceLoading(true)
    setBalanceError('')
    try {
      const res = await api.get('/admin/paystack-balance/')
      setBalance(res.data.balance ?? null)
    } catch (err) {
      console.error('Failed to load Paystack balance:', err)
      setBalanceError(
        err.response?.data?.error ||
          'Could not fetch Paystack balance.'
      )
    } finally {
      setBalanceLoading(false)
    }
  }, [])

  useEffect(() => {
    loadBalance()
    // Refresh balance every 60 seconds
    const interval = setInterval(loadBalance, 60000)
    return () => clearInterval(interval)
  }, [loadBalance])

  /* ═══════════════════════════════════════════ */
  /* AUTO-REFRESH PAYOUTS WHILE PROCESSING        */
  /* ═══════════════════════════════════════════ */

  useEffect(() => {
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
    const payoutAmount = Number(payout.amount)

    // Pre-flight balance check
    if (balance !== null && payoutAmount > balance) {
      setError(
        `⚠️ Insufficient Paystack balance. You have ₦${balance.toLocaleString()} ` +
          `but this payout requires ₦${payoutAmount.toLocaleString()}. ` +
          `Top up your Paystack account first.`
      )
      setTimeout(() => setError(''), 8000)
      return
    }

    const confirmed = window.confirm(
      `Approve payout #${payout.id}?\n\n` +
        `Seller: ${payout.seller_username}\n` +
        `Amount: ₦${payoutAmount.toLocaleString()}\n` +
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
      loadBalance()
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
      setError(err.response?.data?.error || 'Failed to reject payout.')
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

  const formatNaira = (value) =>
    `₦${Number(value || 0).toLocaleString(undefined, {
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

  // Balance vs pending alert
  const pendingPayouts = payouts.filter((p) => p.status === 'pending')
  const pendingTotal = pendingPayouts.reduce(
    (sum, p) => sum + Number(p.amount),
    0
  )
  const insufficientBalance =
    balance !== null && pendingTotal > balance && pendingPayouts.length > 0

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

      {/* ═══════════════════════════════════════════ */}
      {/* PAYSTACK BALANCE WIDGET                     */}
      {/* ═══════════════════════════════════════════ */}
      <BalanceWidget
        balance={balance}
        loading={balanceLoading}
        error={balanceError}
        onRefresh={loadBalance}
        pendingTotal={pendingTotal}
        pendingCount={pendingPayouts.length}
        insufficient={insufficientBalance}
      />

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
                {formatNaira(totalAmount)}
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
              formatNaira={formatNaira}
              formatDate={formatDate}
              statusColor={statusColor}
              balance={balance}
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
                {formatNaira(rejectTarget.amount)}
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
/* BALANCE WIDGET                               */
/* ═══════════════════════════════════════════ */

function BalanceWidget({
  balance,
  loading,
  error,
  onRefresh,
  pendingTotal,
  pendingCount,
  insufficient,
}) {
  const formatNaira = (value) =>
    `₦${Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <div
      className={`mb-6 rounded-2xl border p-5 ${
        insufficient
          ? 'border-red-500/40 bg-red-500/5'
          : 'border-slate-800 bg-slate-900'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Balance display */}
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              insufficient
                ? 'bg-red-500/10 text-red-400'
                : 'bg-green-500/10 text-green-400'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
              <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
              <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
            </svg>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Paystack Balance
            </p>

            {loading && (
              <p className="mt-1 text-2xl font-bold text-slate-500">
                Loading...
              </p>
            )}

            {!loading && error && (
              <p className="mt-1 text-sm text-red-400">{error}</p>
            )}

            {!loading && !error && balance !== null && (
              <p
                className={`mt-1 text-2xl font-bold ${
                  insufficient ? 'text-red-400' : 'text-green-400'
                }`}
              >
                {formatNaira(balance)}
              </p>
            )}
          </div>
        </div>

        {/* Pending info + refresh button */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          {pendingCount > 0 && (
            <div className="text-right sm:text-right">
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Pending Payouts
              </p>
              <p className="mt-1 text-lg font-bold text-yellow-400">
                {pendingCount} · {formatNaira(pendingTotal)}
              </p>
            </div>
          )}

          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white disabled:opacity-50"
            title="Refresh balance"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={loading ? 'animate-spin' : ''}
            >
              <path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-6.36-2.64L3 16" />
              <path d="M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.36 2.64L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M3 21v-5h5" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Insufficient balance warning */}
      {insufficient && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
          <p className="text-sm font-medium text-red-300">
            ⚠️ Insufficient balance for pending payouts
          </p>
          <p className="mt-1 text-xs text-red-200/80">
            You have {formatNaira(balance)} in Paystack but{' '}
            {formatNaira(pendingTotal)} in pending payouts. Top up your
            Paystack account before approving.
          </p>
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
  formatNaira,
  formatDate,
  statusColor,
  balance,
}) {
  const canAct = p.status === 'pending'
  const isProcessing = ['approved', 'processing'].includes(p.status)
  const snapshot = p.bank_account_snapshot || {}

  // Show a per-card warning if the balance is insufficient
  const insufficientFunds =
    canAct && balance !== null && Number(p.amount) > balance

  return (
    <div
      className={`rounded-2xl border bg-slate-900 p-5 transition ${
        insufficientFunds
          ? 'border-red-500/30 hover:border-red-500/50'
          : 'border-slate-800 hover:border-indigo-500/30'
      }`}
    >
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-semibold text-white">
              {formatNaira(p.amount)}
            </h3>
            <span
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusColor(
                p.status
              )}`}
            >
              {p.status}
            </span>
            <span className="text-xs text-slate-500">Payout #{p.id}</span>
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

          {/* Insufficient funds warning */}
          {insufficientFunds && (
            <div className="mt-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3">
              <p className="text-xs font-medium text-yellow-400">
                ⚠️ Insufficient Paystack balance
              </p>
              <p className="mt-1 text-xs text-yellow-200/80">
                You need {formatNaira(p.amount)} but only have{' '}
                {formatNaira(balance)}. Top up before approving.
              </p>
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
                disabled={busy || insufficientFunds}
                className="w-full rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                title={
                  insufficientFunds
                    ? 'Insufficient Paystack balance'
                    : 'Approve and send transfer'
                }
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
