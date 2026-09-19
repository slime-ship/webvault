import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import Avatar from '../../components/Avatar'

function AdminDisputeDetail() {
  const { handoverId } = useParams()
  const navigate = useNavigate()

  const [handover, setHandover] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')

  // Resolution form
  const [resolution, setResolution] = useState('')
  const [adminDecision, setAdminDecision] = useState('')
  const [resolutionNotes, setResolutionNotes] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/admin/disputes/${handoverId}/`)
        setHandover(res.data)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load dispute.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [handoverId])

  const handleResolve = async () => {
    if (!resolution) {
      setError('Please choose a resolution.')
      return
    }

    if (!adminDecision.trim()) {
      setError('Please write a decision explanation for both parties.')
      return
    }

    const confirmText =
      resolution === 'release'
        ? `Release funds to ${handover.seller_username}? The escrow clock will start now.`
        : `Refund ${handover.buyer_username}? This will call Paystack and cannot be undone.`

    if (!window.confirm(confirmText)) return

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const res = await api.post(`/admin/disputes/${handoverId}/resolve/`, {
        resolution,
        admin_decision: adminDecision,
        resolution_notes: resolutionNotes,
      })

      setSuccess(res.data.message)
      setTimeout(() => navigate('/admin/disputes'), 1500)
    } catch (err) {
      setError(
        err.response?.data?.error || 'Failed to resolve dispute.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-slate-400">Loading dispute...</p>
      </div>
    )
  }

  if (!handover) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="text-red-400">{error || 'Dispute not found.'}</p>
        <Link
          to="/admin/disputes"
          className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold"
        >
          Back to Disputes
        </Link>
      </div>
    )
  }

  const isResolved = ['completed', 'cancelled'].includes(handover.status)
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

  return (
    <div>
      {/* Header */}
      <Link
        to="/admin/disputes"
        className="text-sm text-indigo-400 hover:text-indigo-300"
      >
        ← Back to Disputes
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-400">Dispute Review</p>
          <h1 className="mt-2 text-2xl font-bold md:text-3xl">
            {handover.website_name}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Order #{handover.order_id} · {formatDate(handover.dispute_raised_at)}
          </p>
        </div>
        <span
          className={`inline-block w-fit rounded-full px-4 py-2 text-sm font-semibold ${
            handover.status === 'disputed'
              ? 'bg-red-500/10 text-red-400'
              : handover.resolution === 'release'
              ? 'bg-green-500/10 text-green-400'
              : 'bg-yellow-500/10 text-yellow-400'
          }`}
        >
          {handover.status === 'disputed'
            ? 'DISPUTED'
            : handover.resolution === 'release'
            ? 'RESOLVED → SELLER'
            : handover.resolution === 'refund'
            ? 'RESOLVED → BUYER'
            : 'RESOLVED'}
        </span>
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

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* ─── LEFT COLUMN ─── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Dispute reason */}
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
              Dispute Reason from Buyer
            </p>
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-white">
              {handover.dispute_reason || 'No reason provided.'}
            </p>
          </div>

          {/* Seller delivery */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">
              📦 Seller's Delivery
            </h3>

            {handover.seller_prepared_at ? (
              <>
                <p className="mt-2 text-xs text-slate-500">
                  Submitted {formatDate(handover.seller_prepared_at)}
                </p>

                {/* Files */}
                {handover.delivery_files?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Files ({handover.delivery_files.length})
                    </p>
                    <div className="mt-2 space-y-2">
                      {handover.delivery_files.map((f, i) => (
                        <a
                          key={i}
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm transition hover:border-indigo-500"
                        >
                          <span className="truncate text-white">{f.name}</span>
                          <span className="text-xs text-indigo-400">Open ↗</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Credential labels (values stay encrypted) */}
                {handover.credential_labels?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Credentials ({handover.credential_labels.length})
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {handover.credential_labels.map((c) => (
                        <div
                          key={c.key}
                          className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-4 py-2"
                        >
                          <span className="text-sm text-slate-300">
                            {c.label}
                          </span>
                          <span className="text-xs text-slate-500">
                            🔐 encrypted
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {handover.delivery_notes && (
                  <div className="mt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Delivery Notes
                    </p>
                    <p className="mt-2 whitespace-pre-line rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-300">
                      {handover.delivery_notes}
                    </p>
                  </div>
                )}

                {/* Reveal count */}
                <p className="mt-4 text-xs text-slate-500">
                  Buyer has revealed credentials {handover.reveal_count} time
                  {handover.reveal_count === 1 ? '' : 's'}.
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                Seller has not submitted a delivery yet.
              </p>
            )}
          </div>

          {/* ─── RESOLUTION FORM (if still disputed) ─── */}
          {!isResolved && (
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-6">
              <h3 className="text-lg font-semibold text-white">
                ⚖️ Your Decision
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Both parties will receive your decision text below.
              </p>

              {/* Resolution choice */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setResolution('release')}
                  className={`rounded-xl border p-5 text-left transition ${
                    resolution === 'release'
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-slate-700 bg-slate-950 hover:border-green-500/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">💰</span>
                    <p className="font-semibold text-white">Release to Seller</p>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Reject buyer's dispute. Funds are released to the seller.
                    Escrow clock starts now (7 days until withdrawable).
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setResolution('refund')}
                  className={`rounded-xl border p-5 text-left transition ${
                    resolution === 'refund'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-slate-700 bg-slate-950 hover:border-red-500/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">💸</span>
                    <p className="font-semibold text-white">Refund Buyer</p>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Accept buyer's dispute. Full refund via Paystack.
                    Seller receives nothing. Listing returns to marketplace.
                  </p>
                </button>
              </div>

              {/* Decision text */}
              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Decision Explanation (sent to both parties)
                </label>
                <textarea
                  value={adminDecision}
                  onChange={(e) => setAdminDecision(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  placeholder="Explain your reasoning clearly. Both buyer and seller will see this."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
                <p className="mt-1 text-xs text-slate-500">
                  {adminDecision.length}/2000
                </p>
              </div>

              {/* Internal notes */}
              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Internal Notes <span className="text-slate-500">(admin-only)</span>
                </label>
                <textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  rows={3}
                  maxLength={2000}
                  placeholder="Notes for the team. Not shown to buyer or seller."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="button"
                onClick={handleResolve}
                disabled={submitting || !resolution || !adminDecision.trim()}
                className={`mt-5 w-full rounded-lg py-3.5 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  resolution === 'release'
                    ? 'bg-green-600 hover:bg-green-500'
                    : resolution === 'refund'
                    ? 'bg-red-600 hover:bg-red-500'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                {submitting
                  ? 'Processing...'
                  : resolution === 'release'
                  ? '✓ Release to Seller'
                  : resolution === 'refund'
                  ? '💸 Refund Buyer & Close'
                  : 'Choose a Resolution'}
              </button>
            </div>
          )}

          {/* ─── RESOLUTION SUMMARY (if resolved) ─── */}
          {isResolved && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-semibold text-white">
                ✅ Resolution
              </h3>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-500">Outcome</span>
                  <span className="font-medium text-white">
                    {handover.resolution === 'release'
                      ? '→ Seller'
                      : handover.resolution === 'refund'
                      ? '→ Buyer'
                      : 'Split'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-500">Resolved by</span>
                  <span className="font-medium text-white">
                    {handover.resolved_by_username || '—'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-500">Resolved at</span>
                  <span className="font-medium text-white">
                    {formatDate(handover.resolved_at)}
                  </span>
                </div>
                {handover.refund_amount && (
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-500">Refunded</span>
                    <span className="font-medium text-white">
                      {handover.order_currency}{' '}
                      {Number(handover.refund_amount).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {handover.admin_decision && (
                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Decision Message
                  </p>
                  <p className="mt-2 whitespace-pre-line rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-300">
                    {handover.admin_decision}
                  </p>
                </div>
              )}

              {handover.resolution_notes && (
                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Internal Notes
                  </p>
                  <p className="mt-2 whitespace-pre-line rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-400">
                    {handover.resolution_notes}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ─── RIGHT COLUMN — parties + order ─── */}
        <div className="space-y-6">

          {/* Buyer */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Buyer (disputing)
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar username={handover.buyer_username} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">
                  {handover.buyer_username}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {handover.buyer_email}
                </p>
              </div>
            </div>
            <Link
              to={`/seller/${handover.buyer_username}`}
              className="mt-3 inline-block text-xs text-indigo-400 hover:text-indigo-300"
            >
              View profile →
            </Link>
          </div>

          {/* Seller */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Seller (defending)
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar username={handover.seller_username} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">
                  {handover.seller_username}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {handover.seller_email}
                </p>
              </div>
            </div>
            <Link
              to={`/seller/${handover.seller_username}`}
              className="mt-3 inline-block text-xs text-indigo-400 hover:text-indigo-300"
            >
              View profile →
            </Link>
          </div>

          {/* Order details */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Order Details
            </p>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Order</span>
                <span className="text-white">#{handover.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Item Type</span>
                <span className="capitalize text-white">
                  {handover.item_type}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Price</span>
                <span className="text-white">
                  {handover.order_currency}{' '}
                  {Number(handover.item_price).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-500">Order Total</span>
                <span className="font-semibold text-white">
                  {handover.order_currency}{' '}
                  {Number(handover.order_total).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to={`/orders/${handover.order_id}`}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-indigo-500 hover:text-white"
              >
                View Order
              </Link>
              <Link
                to={`/website/${handover.website_id}`}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-indigo-500 hover:text-white"
              >
                View Listing
              </Link>
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Timeline
            </p>
            <div className="mt-3 space-y-3">
              <TimelineItem
                label="Order created"
                date={handover.created_at}
                icon="📝"
              />
              {handover.seller_prepared_at && (
                <TimelineItem
                  label="Seller delivered"
                  date={handover.seller_prepared_at}
                  icon="📦"
                />
              )}
              {handover.dispute_raised_at && (
                <TimelineItem
                  label="Buyer disputed"
                  date={handover.dispute_raised_at}
                  icon="⚠️"
                  color="text-red-400"
                />
              )}
              {handover.resolved_at && (
                <TimelineItem
                  label={
                    handover.resolution === 'release'
                      ? 'Released to seller'
                      : 'Refunded to buyer'
                  }
                  date={handover.resolved_at}
                  icon="✅"
                  color="text-green-400"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TimelineItem({ label, date, icon, color = 'text-slate-400' }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-base">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className={`text-xs font-medium ${color}`}>{label}</p>
        <p className="text-xs text-slate-500">
          {new Date(date).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  )
}

export default AdminDisputeDetail
