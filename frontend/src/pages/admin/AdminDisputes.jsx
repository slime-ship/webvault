import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminDisputes() {
  const [data, setData] = useState({ active: [], recently_resolved: [], active_count: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const res = await api.get('/admin/disputes/')
      setData(res.data)
    } catch (err) {
      console.error(err)
      setError('Failed to load disputes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const formatDate = (d) =>
    new Date(d).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const timeAgo = (d) => {
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000 / 60 / 60)
    if (diff < 1) return 'Just now'
    if (diff < 24) return `${diff}h ago`
    return `${Math.floor(diff / 24)}d ago`
  }

  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Disputes</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Review and resolve buyer-seller conflicts.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading disputes...</p>
      ) : (
        <>
          {/* Active disputes */}
          <div className="mb-8">
            <h2 className="mb-4 flex items-center gap-3 text-lg font-semibold">
              Active
              {data.active_count > 0 && (
                <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                  {data.active_count} needs review
                </span>
              )}
            </h2>

            {data.active.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-2xl text-green-400">
                  ✓
                </div>
                <p className="mt-4 font-medium text-white">All clear</p>
                <p className="mt-1 text-sm text-slate-400">
                  No active disputes. Good work!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.active.map((d) => (
                  <Link
                    key={d.id}
                    to={`/admin/disputes/${d.id}`}
                    className="block rounded-2xl border border-red-500/20 bg-red-500/5 p-5 transition hover:border-red-500/50 hover:bg-red-500/10"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="truncate text-base font-semibold text-white">
                            {d.website_name}
                          </h3>
                          <span className="shrink-0 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                            Disputed {timeAgo(d.dispute_raised_at)}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-400">
                          <span className="font-medium text-slate-300">
                            {d.buyer_username}
                          </span>{' '}
                          <span className="text-slate-500">vs</span>{' '}
                          <span className="font-medium text-slate-300">
                            {d.seller_username}
                          </span>
                        </p>

                        {d.dispute_reason && (
                          <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                            "{d.dispute_reason}"
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs text-slate-500">Amount</p>
                        <p className="text-lg font-bold text-white">
                          {d.order_currency} {Number(d.item_price).toLocaleString()}
                        </p>
                        <p className="mt-2 text-xs font-medium text-red-400">
                          Review →
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recently resolved */}
          {data.recently_resolved.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">Recently Resolved</h2>
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
                <table className="w-full text-sm">
                  <thead className="bg-slate-950">
                    <tr className="text-left">
                      <th className="px-4 py-3 font-medium text-slate-400">Website</th>
                      <th className="px-4 py-3 font-medium text-slate-400">Outcome</th>
                      <th className="px-4 py-3 font-medium text-slate-400">Resolved</th>
                      <th className="px-4 py-3 text-right font-medium text-slate-400"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recently_resolved.map((d) => (
                      <tr key={d.id} className="border-t border-slate-800">
                        <td className="px-4 py-3 text-white">{d.website_name}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              d.resolution === 'release'
                                ? 'bg-green-500/10 text-green-400'
                                : d.resolution === 'refund'
                                ? 'bg-red-500/10 text-red-400'
                                : 'bg-yellow-500/10 text-yellow-400'
                            }`}
                          >
                            {d.resolution === 'release'
                              ? '→ Seller'
                              : d.resolution === 'refund'
                              ? '→ Buyer'
                              : 'Split'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-400">
                          {formatDate(d.resolved_at)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={`/admin/disputes/${d.id}`}
                            className="text-indigo-400 hover:text-indigo-300"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AdminDisputes
