import { useEffect, useState } from 'react'
import api from '../../services/api'
import {
  getAdminPayouts,
  approvePayout,
  rejectPayout,
} from '../../services/payoutService'

function AdminPayouts() {
  const [payouts, setPayouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const data = await getAdminPayouts(statusFilter)
      setPayouts(data)
    } catch (err) {
      setError('Failed to load payouts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [statusFilter])

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this payout? This will send money immediately.')) return
    setBusyId(id)
    setError('')
    setMessage('')
    try {
      await approvePayout(id)
      setMessage('Payout approved — transfer initiated.')
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Approval failed.')
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async (id) => {
    const reason = window.prompt('Reason for rejection?')
    if (!reason) return
    setBusyId(id)
    setError('')
    setMessage('')
    try {
      await rejectPayout(id, reason)
      setMessage('Payout rejected.')
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Rejection failed.')
    } finally {
      setBusyId(null)
    }
  }

  const statusColor = (s) => ({
    pending: 'text-yellow-400 bg-yellow-500/10',
    approved: 'text-blue-400 bg-blue-500/10',
    processing: 'text-blue-400 bg-blue-500/10',
    paid: 'text-green-400 bg-green-500/10',
    failed: 'text-red-400 bg-red-500/10',
    rejected: 'text-red-400 bg-red-500/10',
  }[s] || 'text-slate-400 bg-slate-500/10')

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">Payouts</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Review and approve seller payout requests.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
      {message && (
        <div className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-3">
          <p className="text-sm text-green-400">{message}</p>
        </div>
      )}

      <div className="mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 sm:w-56"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending Review</option>
          <option value="processing">Processing</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading && <p className="text-slate-400">Loading...</p>}

      {!loading && payouts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
          <p className="text-sm text-slate-400">No payouts to review.</p>
        </div>
      )}

      {!loading && payouts.length > 0 && (
        <div className="space-y-3">
          {payouts.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-white">${p.amount}</p>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(p.status)}`}>
                      {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    {p.seller_username} · {p.bank_account_snapshot?.bank_name} · {p.bank_account_snapshot?.account_number}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Requested {new Date(p.created_at).toLocaleString()}
                  </p>
                </div>

                {p.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(p.id)}
                      disabled={busyId === p.id}
                      className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50"
                    >
                      {busyId === p.id ? '...' : 'Approve'}
                    </button>
                    <button
                      onClick={() => handleReject(p.id)}
                      disabled={busyId === p.id}
                      className="rounded-lg border border-red-700/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {p.paystack_transfer_code && (
                  <p className="text-xs text-slate-500">
                    Transfer code: {p.paystack_transfer_code}
                  </p>
                )}
              </div>

              {p.rejection_reason && (
                <p className="mt-3 text-sm text-red-400">Rejected: {p.rejection_reason}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminPayouts