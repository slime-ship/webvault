import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import WebsiteCard from '../components/WebsiteCard'
import Avatar from '../components/Avatar'
import StarRating from '../components/StarRating'
import api from '../services/api'

function SellerProfile() {
  const { username } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/sellers/${username}/`)
        setData(res.data)
      } catch (err) {
        setError(err.response?.status === 404 ? 'Seller not found.' : 'Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }
    if (username) load()
  }, [username])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <p className="text-center py-24 text-slate-400">Loading profile...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <p className="text-red-400">{error}</p>
            <Link to="/" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold">
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const joined = new Date(data.date_joined).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Header card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar username={data.username} size="xl" />

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold">{data.username}</h1>
                {data.is_staff && (
                  <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-400">
                    ✓ Staff
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <StarRating rating={data.average_rating} showValue />
                <span className="text-slate-500">
                  {data.review_count} {data.review_count === 1 ? 'review' : 'reviews'}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-500">
                  {data.listing_count} active listing{data.listing_count === 1 ? '' : 's'}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-500">Joined {joined}</span>
              </div>

              {data.bio && (
                <p className="mt-4 text-sm leading-6 text-slate-300">{data.bio}</p>
              )}

              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-400">
                {data.location && <span>📍 {data.location}</span>}
                {data.website && (
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    🔗 {data.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Listings */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold">
            Active Listings ({data.listing_count})
          </h2>

          {data.listings.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <p className="text-slate-400">No active listings.</p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.listings.map((w) => (
                <WebsiteCard key={w.id} website={w} />
              ))}
            </div>
          )}
        </div>

        {/* Reviews */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold">
            Reviews ({data.review_count})
          </h2>

          {data.reviews.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
              <p className="text-slate-400">No reviews yet.</p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {data.reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <div className="flex items-start gap-4">
                    <Avatar username={r.buyer_username} size="md" />

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-semibold text-white">
                          {r.buyer_username}
                        </span>
                        <StarRating rating={r.rating} size="sm" />
                        <span className="text-xs text-slate-500">
                          {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <Link
                        to={`/website/${r.website_id}`}
                        className="mt-1 inline-block text-xs text-indigo-400 hover:text-indigo-300"
                      >
                        on {r.website_name}
                      </Link>

                      {r.comment && (
                        <p className="mt-3 text-sm leading-6 text-slate-300">
                          {r.comment}
                        </p>
                      )}

                      {r.seller_reply && (
                        <div className="mt-4 rounded-lg border-l-2 border-indigo-500 bg-slate-950 p-4">
                          <p className="text-xs font-medium text-indigo-400">
                            Seller reply
                          </p>
                          <p className="mt-1 text-sm text-slate-300">
                            {r.seller_reply}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default SellerProfile