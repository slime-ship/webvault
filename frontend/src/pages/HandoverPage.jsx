import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'

import Navbar from '../components/Navbar'
import {
  getHandover,
  prepareHandover,
  revealHandoverCredentials,
  confirmHandover,
  disputeHandover,
} from '../services/payoutService'

function HandoverPage() {
  const { orderItemId } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState(null) // 'buyer' | 'seller'
  const [handover, setHandover] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Reveal state (buyer)
  const [revealed, setRevealed] = useState(null)
  const [revealing, setRevealing] = useState(false)

  // Dispute state (buyer)
  const [showDispute, setShowDispute] = useState(false)
  const [disputeReason, setDisputeReason] = useState('')

  useEffect(() => {
    load()
  }, [orderItemId])

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getHandover(orderItemId)
      setRole(data.role)
      setHandover(data.handover)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load handover.')
    } finally {
      setLoading(false)
    }
  }

  const flash = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 3500)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <p className="py-24 text-center text-slate-400">Loading handover...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-2xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <p className="text-red-400">{error}</p>
            <Link to="/dashboard" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm font-medium text-indigo-400">
          {role === 'seller' ? 'Seller Handover' : 'Buyer Handover'}
        </p>
        <h1 className="mt-2 text-3xl font-bold">{handover.website_name}</h1>
        <p className="mt-2 text-slate-400">
          {role === 'seller'
            ? `Deliver this to ${handover.buyer_username}`
            : `Delivered by ${handover.seller_username}`}
        </p>

        {/* Status badge */}
        <div className="mt-6 flex items-center gap-3">
          <span className={statusBadge(handover.status)}>
            {handover.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        {success && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-3">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}

        {/* ═══════════════════════════════════ */}
        {/* SELLER VIEW                          */}
        {/* ═══════════════════════════════════ */}
        {role === 'seller' && (
          <SellerView
            handover={handover}
            orderItemId={orderItemId}
            onPrepared={() => { load(); flash('Handover submitted!') }}
            setError={setError}
          />
        )}

        {/* ═══════════════════════════════════ */}
        {/* BUYER VIEW                           */}
        {/* ═══════════════════════════════════ */}
        {role === 'buyer' && (
          <BuyerView
            handover={handover}
            orderItemId={orderItemId}
            revealed={revealed}
            revealing={revealing}
            setRevealing={setRevealing}
            onRevealed={(data) => setRevealed(data)}
            onConfirmed={() => { load(); flash('Receipt confirmed!') }}
            onDisputed={() => { load(); setShowDispute(false); flash('Dispute submitted.') }}
            showDispute={showDispute}
            setShowDispute={setShowDispute}
            disputeReason={disputeReason}
            setDisputeReason={setDisputeReason}
            setError={setError}
          />
        )}
      </main>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* SELLER VIEW                                 */
/* ═══════════════════════════════════════════ */

function SellerView({ handover, orderItemId, onPrepared, setError }) {
  const [files, setFiles] = useState(handover.delivery_files || [])
  const [notes, setNotes] = useState(handover.delivery_notes || '')
  const [credentials, setCredentials] = useState({})
  const [checklist, setChecklist] = useState(
    handover.checklist?.length
      ? handover.checklist
      : {
          source_code: false,
          hosting: false,
          domain: false,
          database: false,
          documentation: false,
        }
  )
  const [submitting, setSubmitting] = useState(false)

  const lockEdit = ['prepared', 'completed', 'disputed'].includes(handover.status)

  const addFile = () => {
    setFiles([...files, { name: '', url: '', size: 0 }])
  }

  const updateFile = (i, key, value) => {
    const next = [...files]
    next[i] = { ...next[i], [key]: value }
    setFiles(next)
  }

  const removeFile = (i) => {
    setFiles(files.filter((_, idx) => idx !== i))
  }

  const addCredential = () => {
    const key = `cred_${Date.now()}`
    setCredentials({ ...credentials, [key]: { label: '', value: '' } })
  }

  const updateCredential = (key, field, value) => {
    setCredentials({
      ...credentials,
      [key]: { ...credentials[key], [field]: value },
    })
  }

  const removeCredential = (key) => {
    const next = { ...credentials }
    delete next[key]
    setCredentials(next)
  }

  const handleSubmit = async () => {
    if (!notes && files.length === 0 && Object.keys(credentials).length === 0) {
      setError('Add at least one file, note, or credential.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await prepareHandover(orderItemId, {
        delivery_files: files.filter((f) => f.name && f.url),
        delivery_notes: notes,
        checklist,
        credentials,
      })
      onPrepared()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit handover.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Status message */}
      {lockEdit && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-5 py-3">
          <p className="text-sm text-blue-300">
            {handover.status === 'prepared' && 'You submitted this handover. Waiting for the buyer to confirm.'}
            {handover.status === 'completed' && 'Buyer confirmed receipt. Handover complete. ✅'}
            {handover.status === 'disputed' && 'Buyer raised a dispute. An admin will review.'}
          </p>
        </div>
      )}

      {/* Checklist */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">Handover Checklist</h3>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {Object.entries(checklist).map(([key, value]) => (
            <label key={key} className="flex items-center gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={value}
                disabled={lockEdit}
                onChange={(e) =>
                  setChecklist({ ...checklist, [key]: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-700 bg-slate-950"
              />
              <span className="capitalize">{key.replace('_', ' ')}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Files */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Delivery Files</h3>
          {!lockEdit && (
            <button
              type="button"
              onClick={addFile}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500 hover:text-white"
            >
              + Add File
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Upload code files to your Supabase bucket and paste the public URLs here.
        </p>

        <div className="mt-4 space-y-3">
          {files.map((file, i) => (
            <div key={i} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
                <input
                  type="text"
                  placeholder="File name (e.g., source-code.zip)"
                  value={file.name}
                  disabled={lockEdit}
                  onChange={(e) => updateFile(i, 'name', e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="url"
                  placeholder="https://storage.supabase.co/..."
                  value={file.url}
                  disabled={lockEdit}
                  onChange={(e) => updateFile(i, 'url', e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                {!lockEdit && (
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="rounded-lg border border-red-700/50 px-3 py-2 text-xs text-red-400 hover:border-red-500"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
          {files.length === 0 && (
            <p className="text-sm text-slate-500">No files added yet.</p>
          )}
        </div>
      </section>

      {/* Credentials */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Credentials (Encrypted)</h3>
          {!lockEdit && (
            <button
              type="button"
              onClick={addCredential}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500 hover:text-white"
            >
              + Add Credential
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Values are encrypted at rest. Buyer sees labels only, and must click "Reveal" to view them.
        </p>

        <div className="mt-4 space-y-3">
          {Object.entries(credentials).map(([key, entry]) => (
            <div key={key} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
                <input
                  type="text"
                  placeholder="Label (e.g., GitHub Repo)"
                  value={entry.label}
                  onChange={(e) => updateCredential(key, 'label', e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Value (URL, username, password...)"
                  value={entry.value}
                  onChange={(e) => updateCredential(key, 'value', e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => removeCredential(key)}
                  className="rounded-lg border border-red-700/50 px-3 py-2 text-xs text-red-400 hover:border-red-500"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          {Object.keys(credentials).length === 0 && (
            <p className="text-sm text-slate-500">No credentials added yet.</p>
          )}
        </div>
      </section>

      {/* Notes */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">Delivery Notes</h3>
        <textarea
          value={notes}
          disabled={lockEdit}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          maxLength={3000}
          placeholder="Explain how to use the delivered files, any setup steps, etc."
          className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        />
      </section>

      {/* Submit */}
      {!lockEdit && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-3.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit Handover to Buyer'}
        </button>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* BUYER VIEW                                  */
/* ═══════════════════════════════════════════ */

function BuyerView({
  handover, orderItemId, revealed, revealing, setRevealing,
  onRevealed, onConfirmed, onDisputed,
  showDispute, setShowDispute, disputeReason, setDisputeReason, setError,
}) {
  const [confirming, setConfirming] = useState(false)
  const [disputing, setDisputing] = useState(false)

  const canAct = handover.status === 'prepared'

  const handleReveal = async () => {
    if (revealed) return // already revealed in this session
    if (!window.confirm('Revealing credentials will be logged. Continue?')) return
    setRevealing(true)
    try {
      const data = await revealHandoverCredentials(orderItemId)
      onRevealed(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reveal credentials.')
    } finally {
      setRevealing(false)
    }
  }

  const handleConfirm = async () => {
    if (!window.confirm('Confirm that you received everything? This finalizes the order.')) return
    setConfirming(true)
    try {
      await confirmHandover(orderItemId)
      onConfirmed()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to confirm.')
    } finally {
      setConfirming(false)
    }
  }

  const handleDispute = async () => {
    if (!disputeReason.trim()) return
    setDisputing(true)
    try {
      await disputeHandover(orderItemId, disputeReason)
      onDisputed()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit dispute.')
    } finally {
      setDisputing(false)
    }
  }

  // Waiting for seller
  if (handover.status === 'pending') {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-yellow-500/10 text-2xl">
          ⏳
        </div>
        <h3 className="mt-5 text-xl font-semibold">Waiting for seller</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
          The seller has been notified and will prepare your handover soon.
          You'll receive a notification when it's ready.
        </p>
      </div>
    )
  }

  return (
    <div className="mt-8 space-y-6">

      {/* Status banners */}
      {handover.status === 'completed' && (
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 px-5 py-3">
          <p className="text-sm text-green-400">
            ✅ Handover confirmed on {new Date(handover.buyer_confirmed_at).toLocaleDateString()}.
            Thanks for using WebVault!
          </p>
        </div>
      )}
      {handover.status === 'disputed' && (
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-5 py-3">
          <p className="text-sm text-yellow-300">
            ⚠️ Dispute raised. An admin will review this shortly.
          </p>
        </div>
      )}

      {/* Files */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">📦 Delivery Files</h3>
        {handover.delivery_files?.length > 0 ? (
          <div className="mt-4 space-y-2">
            {handover.delivery_files.map((f, i) => (
              <a
                key={i}
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 transition hover:border-indigo-500"
              >
                <span className="truncate text-sm text-white">{f.name}</span>
                <span className="text-xs text-indigo-400">Download ↓</span>
              </a>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">No files provided.</p>
        )}
      </section>

      {/* Credentials */}
      {handover.credential_labels?.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-lg font-semibold">🔐 Credentials</h3>
          <p className="mt-1 text-xs text-slate-500">
            {handover.reveal_count > 0
              ? `Revealed ${handover.reveal_count} time${handover.reveal_count === 1 ? '' : 's'} · Every reveal is logged.`
              : 'Every reveal is logged. Save them somewhere safe after viewing.'}
          </p>

          <div className="mt-4 space-y-2">
            {handover.credential_labels.map((c) => {
              const revealedItem = revealed?.credentials?.find((x) => x.key === c.key)
              return (
                <div
                  key={c.key}
                  className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-sm font-medium text-white">{c.label}</span>
                  <span className="break-all font-mono text-xs text-slate-400 sm:text-sm">
                    {revealedItem ? revealedItem.value : '••••••••••••'}
                  </span>
                </div>
              )
            })}
          </div>

          {!revealed && handover.status !== 'disputed' && (
            <button
              type="button"
              onClick={handleReveal}
              disabled={revealing}
              className="mt-4 w-full rounded-lg border border-indigo-500/50 bg-indigo-500/10 py-3 font-medium text-indigo-300 transition hover:bg-indigo-500/20 disabled:opacity-60"
            >
              {revealing ? 'Revealing...' : '👁 Reveal Credentials'}
            </button>
          )}
        </section>
      )}

      {/* Notes */}
      {handover.delivery_notes && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-lg font-semibold">📝 Notes from Seller</h3>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">
            {handover.delivery_notes}
          </p>
        </section>
      )}

      {/* Actions */}
      {canAct && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={confirming}
              className="rounded-lg bg-green-600 py-3.5 font-semibold text-white transition hover:bg-green-500 disabled:opacity-60"
            >
              {confirming ? 'Confirming...' : '✓ Confirm Receipt'}
            </button>
            <button
              type="button"
              onClick={() => setShowDispute(!showDispute)}
              className="rounded-lg border border-yellow-600/50 py-3.5 font-semibold text-yellow-400 transition hover:bg-yellow-500/10"
            >
              ⚠ Raise Dispute
            </button>
          </div>

          {showDispute && (
            <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-5">
              <label className="mb-2 block text-sm font-medium text-yellow-200">
                Describe the issue
              </label>
              <textarea
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="What's missing or wrong? Be specific."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-yellow-500"
              />
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  onClick={handleDispute}
                  disabled={disputing || !disputeReason.trim()}
                  className="rounded-lg bg-yellow-600 px-5 py-2 font-semibold text-white transition hover:bg-yellow-500 disabled:opacity-60"
                >
                  {disputing ? 'Submitting...' : 'Submit Dispute'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDispute(false)}
                  className="rounded-lg border border-slate-700 px-5 py-2 font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════ */

function statusBadge(status) {
  const map = {
    pending: 'rounded-full bg-yellow-500/10 px-4 py-2 text-xs font-semibold text-yellow-400',
    prepared: 'rounded-full bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-400',
    completed: 'rounded-full bg-green-500/10 px-4 py-2 text-xs font-semibold text-green-400',
    disputed: 'rounded-full bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400',
  }
  return map[status] || map.pending
}

export default HandoverPage
