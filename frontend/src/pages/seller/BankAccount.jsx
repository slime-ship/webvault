import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lightbulb } from 'lucide-react' // Added SVG imports
import Navbar from '../../components/Navbar'
import {
  getBanks,
  getMyBankAccount,
  resolveAccount,
  saveBankAccount,
} from '../../services/payoutService'

function BankAccount() {
  const [banks, setBanks] = useState([])
  const [current, setCurrent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resolving, setResolving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    bank_code: '',
    bank_name: '',
    account_number: '',
  })
  const [resolvedName, setResolvedName] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [banksData, account] = await Promise.all([
          getBanks(),
          getMyBankAccount(),
        ])
        setBanks(banksData)
        if (account) {
          setCurrent(account)
          setForm({
            bank_code: account.bank_code,
            bank_name: account.bank_name,
            account_number: account.account_number,
          })
          setResolvedName(account.account_name)
        }
      } catch (err) {
        console.error(err)
        setError('Failed to load bank data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleBankChange = (e) => {
    const code = e.target.value
    const bank = banks.find((b) => b.code === code)
    setForm((f) => ({
      ...f,
      bank_code: code,
      bank_name: bank?.name || '',
    }))
    setResolvedName('')
  }

  const handleResolve = async () => {
    if (!form.bank_code || form.account_number.length !== 10) {
      setError('Enter a valid bank and 10-digit account number.')
      return
    }
    setResolving(true)
    setError('')
    try {
      const data = await resolveAccount(form.account_number, form.bank_code)
      setResolvedName(data.account_name)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not resolve account.')
      setResolvedName('')
    } finally {
      setResolving(false)
    }
  }

  const handleSave = async () => {
    if (!resolvedName) {
      setError('Please resolve the account first.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const result = await saveBankAccount(form)
      setCurrent(result.bank_account)
      setSuccess('Bank account saved successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <p className="py-20 text-center text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">

        {/* ─── Back link ─── */}
        <Link
          to="/dashboard/earnings"
          className="group inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300"
        >
          {/* Replaced ← with ArrowLeft SVG and added hover animation */}
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Earnings
        </Link>

        {/* ─── Header ─── */}
        <div className="mt-4">
          <h1 className="text-2xl font-bold sm:text-3xl">Bank Account</h1>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Add a bank account to receive payouts from WebVault.
          </p>
        </div>

        {/* ─── Alerts ─── */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
        {success && (
          <div className="mt-5 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}

        {/* ─── Current Bank Account ─── */}
        {current && (
          <div className="mt-6 rounded-2xl border border-green-500/30 bg-green-500/5 p-4 sm:p-6">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-green-400 sm:text-xs">
              Current Bank Account
            </p>
            <p className="mt-2 text-lg font-semibold text-white sm:text-xl">
              {current.account_name}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {current.bank_name} · {current.account_number}
            </p>
          </div>
        )}

        {/* ─── Form ─── */}
        <div className="mt-6 space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6">

          {/* Bank */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Select Bank
            </label>
            <select
              value={form.bank_code}
              onChange={handleBankChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 sm:text-base"
            >
              <option value="">Choose a bank...</option>
              {banks.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Account Number */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Account Number
            </label>

            {/*
              Mobile: input on top, Verify button below (full width)
              Desktop: input + Verify side by side
            */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={form.account_number}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    account_number: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                maxLength={10}
                placeholder="0123456789"
                className="w-full flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 sm:text-base"
              />

              <button
                type="button"
                onClick={handleResolve}
                disabled={
                  resolving ||
                  form.account_number.length !== 10 ||
                  !form.bank_code
                }
                className="w-full rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {resolving ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </div>

          {/* Resolved name */}
          {resolvedName && (
            <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-4 py-3">
              <p className="text-xs text-indigo-400">Account Name</p>
              <p className="mt-1 text-base font-semibold text-white">
                {resolvedName}
              </p>
            </div>
          )}

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saving || !resolvedName}
            className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            {saving ? 'Saving...' : 'Save Bank Account'}
          </button>
        </div>

        {/* ─── Info note ─── */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:p-5">
          {/* Replaced 💡 with Lightbulb SVG */}
          <div className="flex items-start gap-2">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p className="text-xs leading-6 text-slate-500 sm:text-sm">
              Your account details are verified with Paystack. Payouts are
              processed to this account within 1–2 business days after admin
              approval.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BankAccount
