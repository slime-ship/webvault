import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, BadgeCheck, MapPin } from 'lucide-react' // Added SVG imports

import Navbar from '../components/Navbar'
import Avatar from '../components/Avatar'
import StarRating from '../components/StarRating'
import api from '../services/api'

function SellersList() {
  const [sellers, setSellers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const url = search
          ? `/sellers/?search=${encodeURIComponent(search)}`
          : '/sellers/'
        const res = await api.get(url)
        setSellers(res.data)
      } catch (err) {
        console.error('Failed to load sellers:', err)
        setError('Unable to load sellers.')
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(t)
  }, [search])

  return (
    <div className="min-h-[100dvh] bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight">
            Browse Sellers
          </h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Discover trusted sellers building websites on WebVault. Read
            their reviews and see what they're offering.
          </p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search sellers by username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-indigo-500"
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-24">
            <p className="text-slate-400">Loading sellers...</p>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {!loading && !error && sellers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
              {/* Replaced 👥 with Users SVG */}
              <Users className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-semibold">No sellers found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              {search
                ? 'Try a different search term.'
                : 'There are no active sellers yet. Be the first!'}
            </p>
          </div>
        )}

        {!loading && !error && sellers.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sellers.map((seller) => (
              <Link
                key={seller.username}
                to={`/seller/${seller.username}`}
                className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50 hover:bg-slate-900/80"
              >
                <div className="flex items-start gap-4">
                  <Avatar username={seller.username} size="lg" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold text-white">
                        {seller.username}
                      </p>
                      {seller.is_staff && (
                        <span className="flex shrink-0 items-center justify-center rounded-full bg-yellow-500/10 p-1 text-yellow-400">
                          {/* Replaced ✓ with BadgeCheck SVG */}
                          <BadgeCheck className="h-4 w-4" />
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-2">
                      {seller.review_count > 0 ? (
                        <>
                          <StarRating
                            rating={seller.average_rating}
                            size="sm"
                          />
                          <span className="text-xs text-slate-500">
                            ({seller.review_count})
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500">
                          No reviews yet
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {seller.bio && (
                  <p className="mt-4 line-clamp-2 text-sm text-slate-400">
                    {seller.bio}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {seller.listing_count}{' '}
                    {seller.listing_count === 1 ? 'listing' : 'listings'}
                  </span>
                  {seller.location && (
                    <span className="flex items-center gap-1.5">
                      {/* Replaced 📍 with MapPin SVG */}
                      <MapPin className="h-3.5 w-3.5" /> 
                      {seller.location}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default SellersList
