import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
        <p className="text-center py-20 text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link to="/dashboard/earnings" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to Earnings
        </Link>

        <h1 className="mt-4 text-3xl font-bold">Bank Account</h1>
        <p className="mt-2 text-slate-400">
          Add a bank account to receive payouts from WebVault.
        </p>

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

        {current && (
          <div className="mt-6 rounded-2xl border border-green-500/30 bg-green-500/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-green-400">
              Current Bank Account
            </p>
            <p className="mt-2 text-lg font-semibold">{current.account_name}</p>
            <p className="text-sm text-slate-400">
              {current.bank_name} · {current.account_number}
            </p>
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Select Bank</label>
            <select
              value={form.bank_code}
              onChange={handleBankChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            >
              <option value="">Choose a bank...</option>
              {banks.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Account Number</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.account_number}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    account_number: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                maxLength={10}
                placeholder="0123456789"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleResolve}
                disabled={resolving || form.account_number.length !== 10 || !form.bank_code}
                className="rounded-lg bg-slate-800 px-5 font-medium text-white transition hover:bg-slate-700 disabled:opacity-50"
              >
                {resolving ? 'Resolving...' : 'Verify'}
              </button>
            </div>
          </div>

          {resolvedName && (
            <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-4 py-3">
              <p className="text-xs text-indigo-400">Account Name</p>
              <p className="mt-1 font-semibold text-white">{resolvedName}</p>
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={saving || !resolvedName}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Bank Account'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default BankAccount