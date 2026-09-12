import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Avatar from '../components/Avatar'
import api from '../services/api'

function ProfilePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/auth/me/')
        setUser(res.data)
      } catch {
        setError('Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await api.patch('/auth/me/', {
        username: user.username,
        email: user.email,
        bio: user.bio,
        location: user.location,
        website: user.website,
      })
      setSuccess('Profile updated successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <p className="text-center py-24 text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="mt-2 text-slate-400">
            This is how buyers will see you on WebVault.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-3">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}

        {/* Avatar preview */}
        <div className="mb-8 flex items-center gap-4">
          <Avatar username={user.username} size="xl" />
          <div>
            <p className="font-semibold text-white">@{user.username}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {user.is_buyer && (
                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">Buyer</span>
              )}
              {user.is_seller && (
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-400">Seller</span>
              )}
              {user.is_staff && (
                <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs text-yellow-400">Staff</span>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Username</label>
            <input
              type="text"
              value={user.username || ''}
              onChange={(e) => setUser({ ...user, username: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Email</label>
            <input
              type="email"
              value={user.email || ''}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Bio</label>
            <textarea
              value={user.bio || ''}
              onChange={(e) => setUser({ ...user, bio: e.target.value })}
              maxLength={500}
              rows={4}
              placeholder="Tell buyers a little about yourself..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
            />
            <p className="mt-1 text-xs text-slate-500">{user.bio?.length || 0}/500</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Location</label>
              <input
                type="text"
                value={user.location || ''}
                onChange={(e) => setUser({ ...user, location: e.target.value })}
                placeholder="Lagos, Nigeria"
                maxLength={100}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Website</label>
              <input
                type="url"
                value={user.website || ''}
                onChange={(e) => setUser({ ...user, website: e.target.value })}
                placeholder="https://yoursite.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-between">
            {user.is_seller && (
              <Link
                to={`/seller/${user.username}`}
                className="text-sm text-indigo-400 hover:text-indigo-300"
              >
                View public profile →
              </Link>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProfilePage