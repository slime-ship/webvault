import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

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

  const getTypeLabel = (type) => {
    const labels = { purchase: 'Purchase', rental: 'Rental', installment: 'Installment' }
    return labels[type] || type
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
            <p className="mt-2 text-xs text-slate-500">
              WebVault platform fee
            </p>
          </div>

          {/* Available Balance → clickable */}
          <Link
            to="/dashboard/payouts"
            className="group rounded-2xl border border-green-500/20 bg-green-500/5 p-6 transition hover:border-green-500/40 hover:bg-green-500/10"
          >
            <p className="text-sm text-slate-400">Available Balance</p>
            <p className="mt-3 text-3xl font-bold text-green-400">
              {formatMoney(data.available_balance)}
            </p>
            <p className="mt-2 text-xs text-slate-500 transition group-hover:text-green-400">
              Ready for payout →
            </p>
          </Link>
        </div>

        {/* ───────────────────────────────────────────── */}
        {/* QUICK ACTIONS — Bank & Payout                    */}
        {/* ───────────────────────────────────────────── */}
        <div className="mt-6 flex flex-wrap gap-3">

          {/* Bank account link */}
          <Link
            to="/dashboard/bank-account"
            className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition ${
              bankAccount
                ? 'border-slate-700 text-slate-300 hover:border-indigo-500 hover:text-white'
                : 'border-yellow-500/40 bg-yellow-500/5 text-yellow-400 hover:border-yellow-400 hover:bg-yellow-500/10'
            }`}
          >
            🏦 {bankAccount ? 'Manage Bank Account' : 'Add Bank Account'}
          </Link>

          {/* Request payout (only when balance > 0 and bank set) */}
          {hasBalance && bankAccount && (
            <Link
              to="/dashboard/payouts"
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-500"
            >
              💸 Request Payout
            </Link>
          )}

          {/* Payout history */}
          <Link
            to="/dashboard/payouts"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
          >
            📋 Payout History
          </Link>
        </div>

        {/* Warning banner if no bank account */}
        {!bankAccount && (
          <div className="mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-5 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-400">
                  ⚠️ You haven't added a bank account yet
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

        {/* Payout Summary */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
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

        {/* By Listing Breakdown */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Earnings by Listing</h2>

          {data.by_listing.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <p className="text-slate-400">
                No sales yet. Once you make a sale, your earnings will appear here.
              </p>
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
                        <Link
                          to={`/website/${item.website_id}`}
                          className="font-medium text-white hover:text-indigo-400"
                        >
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
                <div
                  key={i}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/orders/${t.order_id}`}
                        className="font-semibold text-white hover:text-indigo-400"
                      >
                        Order #{t.order_id}
                      </Link>
                      <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
                        {getTypeLabel(t.type)}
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