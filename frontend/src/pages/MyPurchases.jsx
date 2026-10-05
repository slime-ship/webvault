import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ArrowRight } from 'lucide-react' // Added SVG imports

import { getMediaUrl } from '../utils/media'
import Navbar from '../components/Navbar'
import api from '../services/api'

function MyPurchases() {
  const [websites, setWebsites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadPurchases = async () => {
      try {
        const response = await api.get('/buyer/purchases/')
        setWebsites(response.data)
      } catch (err) {
        console.error('Failed to load purchases:', err)
        setError('Unable to load your purchases.')
      } finally {
        setLoading(false)
      }
    }
    loadPurchases()
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden min-h-[calc(100vh-4rem)] w-64 border-r border-slate-800 bg-slate-950 p-6 md:block">
          <div className="space-y-2">
            <Link to="/buyer/dashboard" className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white">
              Overview
            </Link>
            <Link to="/buyer/purchases" className="block rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white">
              My Purchases
            </Link>
            <Link to="/buyer/rentals" className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white">
              Active Rentals
            </Link>
            <Link to="/buyer/installments" className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white">
              Installments
            </Link>
            <Link to="/buyer/orders" className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white">
              Order History
            </Link>
          </div>
        </aside>

        <main className="flex-1 p-6 md:p-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">My Purchases</h1>
            <p className="mt-2 text-slate-400">
              Websites you've purchased and own.
            </p>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <p className="text-slate-400">Loading your purchases...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {!loading && !error && websites.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                {/* Replaced 📦 with Package SVG */}
                <Package className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">No purchases yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                You haven't purchased any websites yet. Browse the marketplace to find your next digital asset.
              </p>
              <Link to="/" className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500">
                Browse Marketplace
                {/* Added ArrowRight for consistency */}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          )}

          {!loading && !error && websites.length > 0 && (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {websites.map((website) => {
                // 🐛 BUG FIX: Changed getImageUrl to getMediaUrl to match the import
                const imageUrl = getMediaUrl(website.image)
                return (
                  <div key={website.id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
                    <div className="aspect-video overflow-hidden bg-slate-800">
                      {imageUrl ? (
                        <img src={imageUrl} alt={website.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-500">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h2 className="text-lg font-semibold">{website.name}</h2>
                      <p className="mt-2 text-sm text-slate-400">{website.short_description || 'No description provided.'}</p>
                      <div className="mt-5 flex items-center justify-between">
                        <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">Owned</span>
                        <Link to={`/website/${website.id}`} className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white">
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default MyPurchases
