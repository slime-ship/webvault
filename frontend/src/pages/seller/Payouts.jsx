import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Hourglass, Lock, ArrowRight } from 'lucide-react' // Added SVG imports
import Navbar from '../../components/Navbar'
import api from '../../services/api'
import { getMyPayouts, requestPayout } from '../../services/payoutService'

function Payouts() {
  const [payouts, setPayouts] = useState([])
  const [balance, setBalance] = useState(0)
  const [escrow, setEscrow] = useState(0)
  const [awaitingHandover, setAwaitingHandover] = useState(0)
  const [escrowDays, setEscrowDays] = useState(7)
  const [hasBank, setHasBank] = useState(false)
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [amount, setAmount] = useState('')
  const [showForm, setShowForm] = useState(false)

  const load = async () => {
    try {
      const [payoutsData, earningsRes, bankRes] = await Promise.all([
        getMyPayouts(),
        api.get('/seller/earnings/'),
        api.get('/seller/bank-account/'),
      ])
      setPayouts(payoutsData)
      setBalance(earningsRes.data.available_balance)
      setEscrow(earningsRes.data.pending_escrow)
      setAwaitingHandover(earningsRes.data.awaiting_handover)
      setEscrowDays(earningsRes.data.escrow_days)
      setHasBank(!!bankRes.data.bank_account)
    } catch (err) {
      console.error(err)
      setError('Failed to load payouts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleRequest = async () => {
    setError('')
    setSuccess('')
    setRequesting(true)
    try {
      await requestPayout(amount)
      setSuccess("Payout request submitted! We'll review it shortly.")
      setShowForm(false)
      setAmount('')
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to request payout.')
    } finally {
      setRequesting(false)
    }
  }

  const statusColor = (s) =>
    ({
      pending: 'text-yellow-400 bg-yellow-500/10',
      approved: 'text-blue-400 bg-blue-500/10',
      processing: 'text-blue-400 bg-blue-500/10',
      paid: 'text-green-400 bg-green-500/10',
      failed: 'text-red-400 bg-red-500/10',
      rejected: 'text-red-400 bg-red-500/10',
    }[s] || 'text-slate-400 bg-slate-500/10')

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <p className="py-20 text-center text-slate-400">Loading...</p>
      </div>
    )
  }

  const pendingPayout = payouts.find((p) =>
    ['pending', 'approved', 'processing'].includes(p.status)
  )

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link
          to="/dashboard/earnings"
          className="group inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300"
        >
          {/* Replaced ← with ArrowLeft SVG and added hover animation */}
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Earnings
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">Payouts</h1>
            <p className="mt-2 text-slate-400">
              Request payouts and track their status.
            </p>
          </div>
          {!hasBank && (
            <Link
              to="/dashboard/bank-account"
              className="rounded-lg bg-yellow-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-yellow-500"
            >
              Add Bank Account First
            </Link>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
        {success && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}

        {/* ─── Balance card ─── */}
        <div className="mt-8 rounded-2xl border border-green-500/20 bg-green-500/5 p-6">
          <p className="text-sm text-slate-400">Available Balance</p>
          <p className="mt-3 text-4xl font-bold text-green-400">
            ${Number(balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>

          {hasBank && !pendingPayout && balance > 0 && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="mt-6 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-500"
            >
              {showForm ? 'Cancel' : 'Request Payout'}
            </button>
          )}

          {hasBank && !pendingPayout && balance <= 0 && (
            <div className="mt-6 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3">
              <p className="text-sm text-slate-400">
                No funds available yet. Complete sales and wait for the
                escrow period to finish.
              </p>
            </div>
          )}

          {pendingPayout && (
            <div className="mt-6 rounded-lg border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-yellow-400">
                {/* Replaced ⏳ with Hourglass SVG */}
                <Hourglass className="h-4 w-4 shrink-0" />
                <p>
                  You have a {pendingPayout.status} payout of ${pendingPayout.amount}
                </p>
              </div>
            </div>
          )}

          {showForm && (
            <div className="mt-6 space-y-4">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Max: $${balance}`}
                min="1"
                max={balance}
                step="0.01"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-green-500"
              />
              <button
                onClick={handleRequest}
                disabled={requesting || !amount || Number(amount) <= 0 || Number(amount) > balance}
                className="w-full rounded-lg bg-green-600 py-3 font-semibold text-white transition hover:bg-green-500 disabled:opacity-50"
              >
                {requesting ? 'Submitting...' : `Request $${amount || '0'}`}
              </button>
            </div>
          )}
        </div>

        {/* ─── LOCKED FUNDS ─── */}
        {(escrow > 0 || awaitingHandover > 0) && (
          <div className="mt-6 space-y-3">
            {awaitingHandover > 0 && (
              <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                      {/* Replaced ⏳ with Hourglass SVG */}
                      <Hourglass className="h-4 w-4 shrink-0 text-slate-400" />
                      <p>Awaiting Handover — ${awaitingHandover.toFixed(2)}</p>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Deliver these purchases to start the escrow timer.
                    </p>
                  </div>
                  <Link
                    to="/dashboard/earnings"
                    className="group flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    View
                    {/* Replaced → with ArrowRight SVG and added hover animation */}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            )}

            {escrow > 0 && (
              <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-yellow-300">
                      {/* Replaced 🔒 with Lock SVG */}
                      <Lock className="h-4 w-4 shrink-0 text-yellow-400" />
                      <p>In Escrow — ${escrow.toFixed(2)}</p>
                    </div>
                    <p className="mt-1 text-xs text-yellow-400/70">
                      Protected for {escrowDays} days after buyer confirmation.
                      Releases automatically.
                    </p>
                  </div>
                  <Link
                    to="/dashboard/earnings"
                    className="group flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    View
                    {/* Replaced → with ArrowRight SVG and added hover animation */}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── Payout history ─── */}
        <h2 className="mt-10 text-xl font-semibold">History</h2>
        {payouts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <p className="text-sm text-slate-400">No payouts yet.</p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {payouts.map((p) => (
              <div key={p.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">${p.amount}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(p.status)}`}>
                    {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                  </span>
                </div>
                {p.rejection_reason && (
                  <p className="mt-3 text-sm text-red-400">
                    Reason: {p.rejection_reason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Payouts
