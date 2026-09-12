import { useEffect, useState } from 'react'
import api from '../../services/api'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (roleFilter) params.append('role', roleFilter)
      const res = await api.get(`/auth/admin/users/?${params.toString()}`)
      setUsers(res.data)
    } catch (err) {
      setError('Unable to load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [search, roleFilter])

  const toggleActive = async (id) => {
    if (!window.confirm("Toggle this user's active status?")) return
    try {
      const res = await api.post(`/auth/admin/users/${id}/toggle-active/`)
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_active: res.data.is_active } : u))
      )
      setActionMessage('User status updated.')
      setTimeout(() => setActionMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update user.')
      setTimeout(() => setError(''), 3000)
    }
  }

  const toggleStaff = async (id) => {
    if (!window.confirm('Toggle staff permissions for this user?')) return
    try {
      const res = await api.post(`/auth/admin/users/${id}/toggle-staff/`)
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_staff: res.data.is_staff } : u))
      )
      setActionMessage('Staff status updated.')
      setTimeout(() => setActionMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update user.')
      setTimeout(() => setError(''), 3000)
    }
  }

  const RoleBadges = ({ u }) => (
    <div className="flex flex-wrap gap-1">
      {u.is_seller && (
        <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-400">
          Seller
        </span>
      )}
      {u.is_buyer && (
        <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400">
          Buyer
        </span>
      )}
      {u.is_staff && (
        <span className="rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs text-yellow-400">
          Staff
        </span>
      )}
    </div>
  )

  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Users</h1>
        <p className="mt-2 text-sm text-slate-400 md:text-base">
          Manage all platform users.
        </p>
      </div>

      {actionMessage && (
        <div className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-3">
          <p className="text-sm text-green-400">{actionMessage}</p>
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
          placeholder="Search by username or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 sm:w-48"
        >
          <option value="">All roles</option>
          <option value="seller">Sellers</option>
          <option value="buyer">Buyers</option>
          <option value="staff">Staff</option>
        </select>
      </div>

      {loading && <p className="text-slate-400">Loading users...</p>}

      {!loading && users.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
          <p className="text-sm text-slate-400">No users found.</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <>
          {/* ────────── MOBILE CARDS ────────── */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => (
              <div
                key={u.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">
                      {u.username}
                    </p>
                    <p className="mt-1 truncate text-sm text-slate-400">
                      {u.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                      u.is_active
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {u.is_active ? 'Active' : 'Suspended'}
                  </span>
                </div>

                <div className="mt-3">
                  <RoleBadges u={u} />
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => toggleActive(u.id)}
                    className="flex-1 rounded-lg border border-slate-700 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                  >
                    {u.is_active ? 'Suspend' : 'Activate'}
                  </button>
                  <button
                    onClick={() => toggleStaff(u.id)}
                    className="flex-1 rounded-lg border border-slate-700 py-2 text-xs font-medium text-slate-300 transition hover:border-yellow-500 hover:text-yellow-400"
                  >
                    {u.is_staff ? 'Remove Staff' : 'Make Staff'}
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
                  <th className="px-6 py-4 font-medium text-slate-400">
                    Username
                  </th>
                  <th className="px-6 py-4 font-medium text-slate-400">Email</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Roles</th>
                  <th className="px-6 py-4 font-medium text-slate-400">Status</th>
                  <th className="px-6 py-4 text-right font-medium text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-slate-800 hover:bg-slate-950/50"
                  >
                    <td className="px-6 py-4 font-medium text-white">
                      {u.username}
                    </td>
                    <td className="px-6 py-4 text-slate-400">{u.email}</td>
                    <td className="px-6 py-4">
                      <RoleBadges u={u} />
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          u.is_active
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {u.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => toggleActive(u.id)}
                          className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-indigo-500 hover:text-white"
                        >
                          {u.is_active ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => toggleStaff(u.id)}
                          className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-yellow-500 hover:text-yellow-400"
                        >
                          {u.is_staff ? 'Remove Staff' : 'Make Staff'}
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

export default AdminUsers