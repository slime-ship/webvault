import { useEffect, useState } from 'react'
import api from '../../services/api'

function AdminAuditLogs() {
  const [logs, setLogs] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, page_size: 50 })
  const [filters, setFilters] = useState({ actions: [], object_types: [] })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Active filter values
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('')
  const [objectType, setObjectType] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)

  // ─────────────────────────────────────────────
  // Load filter options once
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const res = await api.get('/admin/audit-logs/filters/')
        setFilters(res.data)
      } catch (err) {
        console.error('Failed to load filters:', err)
      }
    }
    loadFilters()
  }, [])

  // ─────────────────────────────────────────────
  // Load logs when filters/page change
  // ─────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams()
        if (search) params.append('search', search)
        if (action) params.append('action', action)
        if (objectType) params.append('object_type', objectType)
        if (startDate) params.append('start', startDate)
        if (endDate) params.append('end', endDate)
        params.append('page', page)
        params.append('page_size', 50)

        const res = await api.get(`/admin/audit-logs/?${params.toString()}`)
        setLogs(res.data.results)
        setMeta({ total: res.data.total, page: res.data.page, page_size: res.data.page_size })
      } catch (err) {
        console.error(err)
        setError('Unable to load audit logs.')
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(t)
  }, [search, action, objectType, startDate, endDate, page])

  const clearFilters = () => {
    setSearch('')
    setAction('')
    setObjectType('')
    setStartDate('')
    setEndDate('')
    setPage(1)
  }

  const getActionColor = (action) => {
    const map = {
      create: 'bg-green-500/10 text-green-400',
      update: 'bg-blue-500/10 text-blue-400',
      delete: 'bg-red-500/10 text-red-400',
      login: 'bg-indigo-500/10 text-indigo-400',
      logout: 'bg-slate-500/10 text-slate-400',
      payment_init: 'bg-yellow-500/10 text-yellow-400',
      payment_success: 'bg-green-500/10 text-green-400',
      payment_failed: 'bg-red-500/10 text-red-400',
      suspend: 'bg-red-500/10 text-red-400',
      activate: 'bg-green-500/10 text-green-400',
      promote: 'bg-yellow-500/10 text-yellow-400',
      demote: 'bg-orange-500/10 text-orange-400',
      feature: 'bg-purple-500/10 text-purple-400',
      unfeature: 'bg-slate-500/10 text-slate-400',
    }
    return map[action] || 'bg-slate-500/10 text-slate-400'
  }

  const formatDateTime = (d) =>
    new Date(d).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const totalPages = Math.ceil(meta.total / meta.page_size)
  const hasFilters = search || action || objectType || startDate || endDate

  return (
    <div>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Audit Logs</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Every important action is recorded here for accountability.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            placeholder="Search user, description..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />

          <select
            value={action}
            onChange={(e) => { setAction(e.target.value); setPage(1) }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          >
            <option value="">All actions</option>
            {filters.actions.map((a) => (
              <option key={a} value={a}>
                {a.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <select
            value={objectType}
            onChange={(e) => { setObjectType(e.target.value); setPage(1) }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          >
            <option value="">All object types</option>
            {filters.object_types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1) }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setPage(1) }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:border-red-500 hover:text-white disabled:opacity-40"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Result count */}
      {!loading && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-slate-400">
            {meta.total} {meta.total === 1 ? 'entry' : 'entries'} found
          </p>
          {totalPages > 1 && (
            <p className="text-sm text-slate-500">
              Page {meta.page} of {totalPages}
            </p>
          )}
        </div>
      )}

      {loading && <p className="text-slate-400">Loading audit logs...</p>}

      {!loading && logs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
          <p className="text-sm text-slate-400">No audit logs match your filters.</p>
        </div>
      )}

      {!loading && logs.length > 0 && (
        <>
          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {logs.map((log) => (
              <div key={log.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {log.username}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDateTime(log.timestamp)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize ${getActionColor(log.action)}`}>
                    {log.action_display}
                  </span>
                </div>

                {log.description && (
                  <p className="mt-2 text-sm text-slate-300">{log.description}</p>
                )}

                {log.object_type && (
                  <p className="mt-2 text-xs text-slate-500">
                    {log.object_type}#{log.object_id}
                  </p>
                )}

                {log.ip_address && (
                  <p className="mt-1 text-xs text-slate-600">IP: {log.ip_address}</p>
                )}
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950 text-left">
                  <th className="px-4 py-3 font-medium text-slate-400">Time</th>
                  <th className="px-4 py-3 font-medium text-slate-400">User</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Action</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Object</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Description</th>
                  <th className="px-4 py-3 font-medium text-slate-400">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-800 hover:bg-slate-950/50">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-400 text-xs">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">
                      {log.username}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${getActionColor(log.action)}`}>
                        {log.action_display}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {log.object_type ? `${log.object_type}#${log.object_id}` : '—'}
                    </td>
                    <td className="max-w-md truncate px-4 py-3 text-slate-300">
                      {log.description || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {log.ip_address || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={meta.page <= 1}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-indigo-500 hover:text-white disabled:opacity-40"
              >
                ← Previous
              </button>
              <span className="text-sm text-slate-400">
                {meta.page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={meta.page >= totalPages}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-indigo-500 hover:text-white disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AdminAuditLogs