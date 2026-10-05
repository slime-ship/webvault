import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Hourglass, 
  Lock, 
  Landmark, 
  Banknote, 
  ClipboardList, 
  AlertTriangle, 
  Upload, 
  ArrowRight 
} from 'lucide-react' // Added SVG imports

import Navbar from '../components/Navbar'
import api from '../services/api'

function Earnings() {
  const [data, setData] = useState(null)
  const [bankAccount, setBankAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [earningsRes, bankRes] = await Promise.all([
          api.get('/seller/earnings/'),
          api.get('/seller/bank-account/'),
        ])
        setData(earningsRes.data)
        setBankAccount(bankRes.data.bank_account)
      } catch (err) {
        console.error('Failed to load earnings:', err)
        setError('Unable to load your earnings.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const formatMoney = (value, currency = 'USD') => {
    const symbol = currency === 'NGN' ? '₦' : '$'
    return `${symbol}${Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="flex items-center justify-center py-24">
          <p className="text-slate-400">Loading earnings...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <p className="text-red-400">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  const hasBalance = Number(data.available_balance) > 0
  const hasEscrow = Number(data.pending_escrow) > 0
  const hasAwaiting = Number(data.awaiting_handover) > 0

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm font-medium text-indigo-400">Seller Dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Earnings
          </h1>
          <p className="mt-2 text-slate-400">
            Track your revenue, commissions, and payouts.
          </p>
        </div>

        {/* Top Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
            <p className="text-sm text-slate-400">Net Earnings</p>
            <p className="mt-3 text-3xl font-bold text-indigo-400">
              {formatMoney(data.total_net)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              After {Math.round(data.commission_rate * 100)}% commission
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Gross Sales</p>
            <p className="mt-3 text-3xl font-bold text-white">
              {formatMoney(data.total_gross)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {data.total_sales} total sales
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Commission Paid</p>
            <p className="mt-3 text-3xl font-bold text-red-400">
              {formatMoney(data.total_commission)}
            </p>
            <p className="mt-2 text-xs text-slate-500">WebVault platform fee</p>
          </div>

          <Link
            to="/dashboard/payouts"
            className="group rounded-2xl border border-green-500/20 bg-green-500/5 p-6 transition hover:border-green-500/40 hover:bg-green-500/10"
          >
            <p className="text-sm text-slate-400">Available Balance</p>
            <p className="mt-3 text-3xl font-bold text-green-400">
              {formatMoney(data.available_balance)}
            </p>
            <p className="mt-2 flex items-center gap-1 text-xs text-slate-500 transition group-hover:text-green-400">
              Ready for payout
              {/* Replaced → with ArrowRight SVG */}
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </p>
          </Link>
        </div>

        {/* ─── ESCROW SUMMARY ─── */}
        {(hasEscrow || hasAwaiting) && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {hasAwaiting && (
              <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-5">
                <div className="flex items-center gap-2">
                  {/* Replaced ⏳ with Hourglass SVG */}
                  <Hourglass className="h-5 w-5 text-slate-400" />
                  <p className="text-sm font-medium text-slate-300">
                    Awaiting Handover
                  </p>
                </div>
                <p className="mt-2 text-xl font-bold text-slate-200">
                  {formatMoney(data.awaiting_handover)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {data.awaiting_handover_items.length} sale
                  {data.awaiting_handover_items.length === 1 ? '' : 's'} · deliver to unlock
                </p>
              </div>
            )}
            {hasEscrow && (
              <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-5">
                <div className="flex items-center gap-2">
                  {/* Replaced 🔒 with Lock SVG */}
                  <Lock className="h-5 w-5 text-yellow-400" />
                  <p className="text-sm font-medium text-yellow-300">
                    In Escrow
                  </p>
                </div>
                <p className="mt-2 text-xl font-bold text-yellow-400">
                  {formatMoney(data.pending_escrow)}
                </p>
                <p className="mt-1 text-xs text-yellow-400/70">
                  Released {data.escrow_days} days after buyer confirmation
                </p>
              </div>
            )}
          </div>
        )}

        {/* ─── QUICK ACTIONS ─── */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/dashboard/bank-account"
            className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition ${
              bankAccount
                ? 'border-slate-700 text-slate-300 hover:border-indigo-500 hover:text-white'
                : 'border-yellow-500/40 bg-yellow-500/5 text-yellow-400 hover:border-yellow-400 hover:bg-yellow-500/10'
            }`}
          >
            {/* Replaced 🏦 with Landmark SVG */}
            <Landmark className="h-4 w-4" />
            {bankAccount ? 'Manage Bank Account' : 'Add Bank Account'}
          </Link>

          {hasBalance && bankAccount && (
            <Link
              to="/dashboard/payouts"
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-500"
            >
              {/* Replaced 💸 with Banknote SVG */}
              <Banknote className="h-4 w-4" /> Request Payout
            </Link>
          )}

          <Link
            to="/dashboard/payouts"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
          >
            {/* Replaced 📋 with ClipboardList SVG */}
            <ClipboardList className="h-4 w-4" /> Payout History
          </Link>
        </div>

        {/* Warning: no bank */}
        {!bankAccount && (
          <div className="mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-5 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-yellow-400">
                  {/* Replaced ⚠️ with AlertTriangle SVG */}
                  <AlertTriangle className="h-4 w-4 shrink-0" /> 
                  You haven't added a bank account yet
                </p>
                <p className="mt-1 text-xs text-yellow-400/70">
                  Add one to receive payouts from WebVault.
                </p>
              </div>
              <Link
                to="/dashboard/bank-account"
                className="inline-flex whitespace-nowrap rounded-lg bg-yellow-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-yellow-500"
              >
                Add Bank Account
              </Link>
            </div>
          </div>
        )}

        {/* ─── ESCROW BREAKDOWN ─── */}
        {data.escrow_items?.length > 0 && (
          <div className="mt-10">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              {/* Replaced 🔒 with Lock SVG */}
              <Lock className="h-5 w-5 text-yellow-400" />
              Escrow
              <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-400">
                Unlocks in 7 days
              </span>
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              These sales are protected until the buyer has 7 days to confirm everything is working. They'll be released automatically.
            </p>

            <div className="mt-4 space-y-3">
              {data.escrow_items.map((item) => (
                <div
                  key={item.order_item_id}
                  className="flex flex-col gap-3 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/orders/${item.order_id}/handover`}
                        className="truncate font-semibold text-white hover:text-indigo-400"
                      >
                        {item.website_name}
                      </Link>
                      <span className="shrink-0 rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs text-yellow-400">
                        {item.days_remaining} {item.days_remaining === 1 ? 'day' : 'days'} left
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Order #{item.order_id} · Confirmed{' '}
                      {new Date(item.confirmed_at).toLocaleDateString()}
                    </p>
                    <p className="mt-1 text-xs text-yellow-400/70">
                      Releases on{' '}
                      {new Date(item.release_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">Net earning</p>
                    <p className="text-lg font-bold text-yellow-400">
                      + {formatMoney(item.net)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── AWAITING HANDOVER ─── */}
        {data.awaiting_handover_items?.length > 0 && (
          <div className="mt-10">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              {/* Replaced 📤 with Upload SVG */}
              <Upload className="h-5 w-5 text-indigo-400" />
              Awaiting Your Handover
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Deliver these to start the escrow timer. Once the buyer confirms,
              funds unlock in 7 days.
            </p>

            <div className="mt-4 space-y-3">
              {data.awaiting_handover_items.map((item) => (
                <div
                  key={item.order_item_id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/handover/${item.order_item_id}`}
                      className="truncate font-semibold text-white hover:text-indigo-400"
                    >
                      {item.website_name}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                      Order #{item.order_id} ·{' '}
                      {item.handover_status === 'not_started'
                        ? 'Not started'
                        : item.handover_status === 'pending'
                        ? 'Not started'
                        : item.handover_status === 'disputed'
                        ? 'Disputed'
                        : item.handover_status}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-slate-500">Net earning</p>
                      <p className="text-lg font-bold text-slate-400">
                        {formatMoney(item.net)}
                      </p>
                    </div>
                    <Link
                      to={`/handover/${item.order_item_id}`}
                      className="group inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                    >
                      Prepare
                      {/* Replaced → with ArrowRight SVG */}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payout Summary */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Pending Payouts</p>
            <p className="mt-3 text-2xl font-bold text-yellow-400">
              {formatMoney(data.pending_payouts)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Completed Payouts</p>
            <p className="mt-3 text-2xl font-bold text-green-400">
              {formatMoney(data.paid_payouts)}
            </p>
          </div>
        </div>

        {/* By Listing */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Earnings by Listing</h2>
          {data.by_listing.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <p className="text-slate-400">No sales yet.</p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950 text-left">
                    <th className="px-6 py-4 font-medium text-slate-400">Website</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Sales</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Gross</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Commission</th>
                    <th className="px-6 py-4 font-medium text-slate-400">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {data.by_listing.map((item) => (
                    <tr key={item.website_id} className="border-b border-slate-800 hover:bg-slate-950/50">
                      <td className="px-6 py-4">
                        <Link to={`/website/${item.website_id}`} className="font-medium text-white hover:text-indigo-400">
                          {item.website_name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-400">{item.sales_count}</td>
                      <td className="px-6 py-4 text-white">{formatMoney(item.gross)}</td>
                      <td className="px-6 py-4 text-red-400">−{formatMoney(item.commission)}</td>
                      <td className="px-6 py-4 font-semibold text-green-400">{formatMoney(item.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Recent Transactions</h2>
          {data.recent_transactions.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <p className="text-slate-400">No transactions yet.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {data.recent_transactions.map((t, i) => (
                <div key={i} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-3">
                      <Link to={`/orders/${t.order_id}`} className="font-semibold text-white hover:text-indigo-400">
                        Order #{t.order_id}
                      </Link>
                      <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400 capitalize">
                        {t.type}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">
                      {t.website_name} · {new Date(t.paid_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-400">
                      {formatMoney(t.gross)} − {formatMoney(t.commission)} fee
                    </p>
                    <p className="text-lg font-semibold text-green-400">
                      + {formatMoney(t.net)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Earnings
