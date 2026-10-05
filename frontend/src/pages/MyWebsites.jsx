import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react' // Added SVG import

import { getMediaUrl } from '../utils/media'
import Navbar from '../components/Navbar'
import { getMyWebsites, deleteMyWebsite } from '../services/websiteService'

function MyWebsites() {
  const [websites, setWebsites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    loadWebsites()
  }, [])

  const loadWebsites = async () => {
    try {
      const data = await getMyWebsites()
      setWebsites(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load websites:', err)
      if (err.response?.status === 401) {
        setError('Your session has expired. Please login again.')
      } else {
        setError('Unable to load your websites.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name })
    setShowModal(true)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return

    try {
      await deleteMyWebsite(deleteTarget.id)
      setWebsites((prev) => prev.filter((w) => w.id !== deleteTarget.id))
      setSuccess(`"${deleteTarget.name}" has been deleted.`)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Delete error:', err)
      setError('Failed to delete the website. Please try again.')
      setTimeout(() => setError(''), 3000)
    } finally {
      setShowModal(false)
      setDeleteTarget(null)
    }
  }

  const cancelDelete = () => {
    setShowModal(false)
    setDeleteTarget(null)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-400">Seller Dashboard</p>
            <h1 className="mt-2 text-3xl font-bold">My Websites</h1>
            <p className="mt-2 text-slate-400">
              Manage the websites you've listed on WebVault.
            </p>
          </div>
          <Link
            to="/dashboard/add-website"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            {/* Replaced + with Plus SVG */}
            <Plus className="h-4 w-4" /> Add Website
          </Link>
        </div>

        {/* Success / Error messages */}
        {success && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}
        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <p className="text-slate-400">Loading your websites...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && websites.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
              {/* Replaced + with Plus SVG */}
              <Plus className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-semibold">No websites yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              You haven't listed any websites yet. Add your first website
              and start selling through WebVault.
            </p>
            <Link
              to="/dashboard/add-website"
              className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              List Your First Website
            </Link>
          </div>
        )}

        {/* Website Grid */}
        {!loading && !error && websites.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {websites.map((website) => {
              // FIXED: getMediaUrl, and it's INSIDE the map
              const imageUrl = getMediaUrl(website.image)

              return (
                <div
                  key={website.id}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:border-indigo-500/30"
                >
                  {/* Image */}
                  <div className="aspect-video overflow-hidden bg-slate-800">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={website.name}
                        className="h-full w-full object-cover"
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-500">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-semibold">{website.name}</h2>
                      <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                        {website.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-400">
                      {website.short_description || 'No description provided.'}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500">Sale Price</p>
                        <p className="mt-1 font-semibold text-white">
                          {website.currency || '$'}{Number(website.buy_price).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          to={`/dashboard/websites/edit/${website.id}`}
                          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/website/${website.id}`}
                          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(website.id, website.name)}
                          className="rounded-lg border border-red-700/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showModal && deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
              <h3 className="text-xl font-bold text-white">Confirm Deletion</h3>
              <p className="mt-3 text-slate-300">
                Are you sure you want to delete <span className="font-semibold text-white">“{deleteTarget.name}”</span>?
                This action cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={cancelDelete}
                  className="rounded-lg border border-slate-700 px-5 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

export default MyWebsites
