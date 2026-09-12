import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminListings() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)
      const res = await api.get(`/admin/listings/?${params.toString()}`)
      setListings(res.data)
    } catch (err) {
      setError('Unable to load listings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [search, statusFilter])

  const toggleAvailable = async (id) => {
    try {
      const res = await api.post(`/admin/listings/${id}/toggle-available/`)
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, is_available: res.data.is_available } : l))
      )
      setMessage('Listing availability updated.')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setError('Failed to update listing.')
    }
  }

  const toggleFeatured = async (id) => {
    try {
      const res = await api.post(`/admin/listings/${id}/toggle-featured/`)
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, is_featured: res.data.is_featured } : l))
      )
      setMessage('Listing featured status updated.')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setError('Failed to update listing.')
    }
  }

  const deleteListing = async (id) => {
    if (!window.confirm('Permanently delete this listing? This cannot be undone.')) return
    try {
      await api.delete(`/admin/listings/${id}/delete/`)
      setListings((prev) => prev.filter((l) => l.id !== id))
      setMessage('Listing deleted.')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setError('Failed to delete listing.')
    }
  }

  const StatusBadges = ({ l }) => (
    <div className="flex flex-wrap gap-1">
      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300 capitalize">
        {l.status}
      </span>
      {!l.is_available && (
        <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-400">
          Hidden
        </span>
      )}
      {l.is_featured && (
        <span className="rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs text-yellow-400">
          Featured
        </span>
      )}
    </div>
  )

  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Listings</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Manage all website listings on the platform.
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-3">
          <p className="text-sm text-green-400">{message}</p>
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Search by name or seller..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 sm:w-48"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="sold">Sold</option>
          <option value="rented">Rented</option>
          <option value="installment">Installment</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>

      {loading && <p className="text-slate-400">Loading listings...</p>}

      {!loading && listings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
          <p className="text-sm text-slate-400">No listings found.</p>
        </div>
      )}

      {!loading && listings.length > 0 && (
        <>
          {/* ────────── MOBILE CARDS ────────── */}
          <div className="space-y-3 md:hidden">
            {listings.map((l) => (
              <div
                key={l.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/website/${l.id}`}
                      className="block truncate font-semibold text-white hover:text-indigo-400"
                    >
                      {l.name}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">{l.category}</p>
                  </div>
                  <p className="shrink-0 font-semibold text-white">
                    {l.currency} {Number(l.buy_price).toLocaleString()}
                  </p>
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  Seller: {l.owner_username || 'Unknown'}
                </p>

                <div className="mt-3">
                  <StatusBadges l={l} />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <button
                    onClick={() => toggleAvailable(l.id)}
                    className="rounded-lg border border-slate-700 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                  >
                    {l.is_available ? 'Hide' : 'Show'}
                  </button>
                  <button
                    onClick={() => toggleFeatured(l.id)}
                    className="rounded-lg border border-slate-700 py-2 text-xs font-medium text-slate-300 transition hover:border-yellow-500 hover:text-yellow-400"
                  >
                    {l.is_featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    onClick={() => deleteListing(l.id)}
                    className="rounded-lg border border-red-700/50 py-2 text-xs font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ────────── DESKTOP TABLE ────────── */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950 text-left">
                  <th className="px-6 py-4 font-medium text-slate-400">Listing</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Seller</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Price</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Status</th>
                  <th className="px-6 py-4 text-right font-medium text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => (
                  <tr
                    key={l.id}
                    className="border-b border-slate-800 hover:bg-slate-950/50"
                  >
                    <td className="px-6 py-4">
                      <Link
                        to={`/website/${l.id}`}
                        className="font-medium text-white hover:text-indigo-400"
                      >
                        {l.name}
                      </Link>
                      <p className="text-xs text-slate-500">{l.category}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {l.owner_username}
                    </td>
                    <td className="px-6 py-4 text-white">
                      {l.currency} {Number(l.buy_price).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadges l={l} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => toggleAvailable(l.id)}
                          className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-indigo-500 hover:text-white"
                        >
                          {l.is_available ? 'Hide' : 'Show'}
                        </button>
                        <button
                          onClick={() => toggleFeatured(l.id)}
                          className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-yellow-500 hover:text-yellow-400"
                        >
                          {l.is_featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          onClick={() => deleteListing(l.id)}
                          className="rounded-lg border border-red-700/50 px-3 py-1 text-xs text-red-400 hover:border-red-500 hover:bg-red-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminListings