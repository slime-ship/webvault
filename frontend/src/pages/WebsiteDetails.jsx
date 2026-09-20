import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Avatar from '../components/Avatar'
import StarRating from '../components/StarRating'
import InstallmentConsentModal from '../components/InstallmentConsentModal'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { getMediaUrl } from '../utils/media'

function WebsiteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [website, setWebsite] = useState(null)
  const [seller, setSeller] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [orderLoading, setOrderLoading] = useState(false)
  const [orderError, setOrderError] = useState('')

  // ─────────────────────────────────────────────
  // Installment consent modal state
  // ─────────────────────────────────────────────
  const [showConsentModal, setShowConsentModal] = useState(false)

  // ─────────────────────────────────────────────
  // Load website
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadWebsite = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get(`/websites/${id}/`)
        setWebsite(response.data)
      } catch (err) {
        console.error('Failed to load website:', err.response?.data || err)
        setError(err.response?.data?.detail || 'Unable to load this website.')
      } finally {
        setLoading(false)
      }
    }

    if (id) loadWebsite()
  }, [id])

  // ─────────────────────────────────────────────
  // Load seller profile (for ratings + seller card)
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadSeller = async () => {
      if (!website?.owner_username) return
      try {
        const res = await api.get(`/sellers/${website.owner_username}/`)
        setSeller(res.data)
      } catch (err) {
        // Silent fail — the seller card will just hide
        console.error('Failed to load seller:', err)
      }
    }
    loadSeller()
  }, [website?.owner_username])

  // ─────────────────────────────────────────────
  // Order handler
  // ─────────────────────────────────────────────
  const handleOrder = async (type, consentGranted = false) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setOrderLoading(true)
    setOrderError('')

    try {
      const payload = {
        website_id: website.id,
        type,
        duration_days: type === 'rental' ? 30 : undefined,
        number_of_installments: type === 'installment' ? 3 : undefined,
        // ─── Consent flag (required by backend for installments) ───
        installment_consent:
          type === 'installment' ? consentGranted : undefined,
      }

      const response = await api.post('/orders/create/', payload)
      navigate(`/orders/${response.data.id}`)
    } catch (err) {
      console.error('Order creation failed:', err)

      // Handle field-specific errors
      const data = err.response?.data
      let msg = 'Failed to create order. Please try again.'

      if (typeof data === 'string') {
        msg = data
      } else if (data && typeof data === 'object') {
        // Take the first field error
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }

      setOrderError(msg)
    } finally {
      setOrderLoading(false)
    }
  }

  // ─────────────────────────────────────────────
  // Installment consent intercept
  // ─────────────────────────────────────────────
  const handleInstallmentClick = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setShowConsentModal(true)
  }

  const handleConsentConfirm = () => {
    setShowConsentModal(false)
    handleOrder('installment', true)
  }

  // ─────────────────────────────────────────────
  // Loading / Error states
  // ─────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-24">
          <p className="text-slate-400">Loading website...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <h1 className="text-2xl font-bold text-white">Website not found</h1>
            <p className="mt-3 text-red-400">{error}</p>
            <Link
              to="/marketplace"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
            >
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!website) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Website not found</h1>
          <Link
            to="/marketplace"
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Derived data
  // ─────────────────────────────────────────────
  const imageUrl = getMediaUrl(website.image)

  const technologies = website.technology
    ? website.technology.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  const features = website.features
    ? website.features.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        <Link
          to="/marketplace"
          className="mb-8 inline-flex text-sm text-slate-400 transition hover:text-white"
        >
          ← Back to Marketplace
        </Link>

        {/* Order error banner */}
        {orderError && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{orderError}</p>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* ─────────── LEFT CONTENT ─────────── */}
          <div className="lg:col-span-2">
            {/* Image */}
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={website.name}
                  className="h-[420px] w-full object-cover"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              ) : (
                <div className="flex h-[420px] items-center justify-center bg-slate-900">
                  <span className="text-slate-600">No preview image</span>
                </div>
              )}
            </div>

            {/* Website information */}
            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-sm font-medium text-indigo-400">
                  {website.category}
                </span>
                {website.is_featured && (
                  <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-sm font-medium text-yellow-400">
                    Featured
                  </span>
                )}
                <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm font-medium text-green-400">
                  {website.status}
                </span>
              </div>

              <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
                {website.name}
              </h1>

              {website.short_description && (
                <p className="mt-4 text-lg text-slate-400">
                  {website.short_description}
                </p>
              )}

              {/* ─────────── SELLER CARD ─────────── */}
              {website.owner_username && (
                <Link
                  to={`/seller/${website.owner_username}`}
                  className="group mt-6 flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 transition hover:border-indigo-500/50 hover:bg-slate-900/80"
                >
                  <Avatar username={website.owner_username} size="lg" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold text-white">
                        {website.owner_username}
                      </p>
                      {seller?.is_staff && (
                        <span className="shrink-0 rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs text-yellow-400">
                          ✓ Staff
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-2">
                      {seller && seller.review_count > 0 ? (
                        <>
                          <StarRating
                            rating={seller.average_rating}
                            size="sm"
                          />
                          <span className="text-xs text-slate-500">
                            {seller.average_rating} · {seller.review_count}{' '}
                            {seller.review_count === 1 ? 'review' : 'reviews'}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500">
                          No reviews yet
                        </span>
                      )}
                    </div>

                    {seller?.location && (
                      <p className="mt-1 text-xs text-slate-500">
                        📍 {seller.location}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-right">
                    {seller && (
                      <p className="text-xs text-slate-500">
                        {seller.listing_count}{' '}
                        {seller.listing_count === 1 ? 'listing' : 'listings'}
                      </p>
                    )}
                    <span className="mt-1 inline-block text-xs font-medium text-indigo-400 group-hover:text-indigo-300">
                      View profile →
                    </span>
                  </div>
                </Link>
              )}

              <div className="mt-10">
                <h2 className="text-xl font-semibold">About this website</h2>
                <p className="mt-4 whitespace-pre-line leading-7 text-slate-400">
                  {website.description}
                </p>
              </div>

              {technologies.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-xl font-semibold">Technologies</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {technologies.map((tech, index) => (
                      <span
                        key={index}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {features.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-xl font-semibold">Features</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {features.map((feature, index) => (
                      <div
                        key={index}
                        className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-300"
                      >
                        ✓ {feature}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ─────────── RECENT SELLER REVIEWS ─────────── */}
              {seller && seller.reviews && seller.reviews.length > 0 && (
                <div className="mt-10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">
                      What buyers say
                    </h2>
                    <Link
                      to={`/seller/${seller.username}`}
                      className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
                    >
                      View all reviews →
                    </Link>
                  </div>

                  <div className="mt-4 space-y-3">
                    {seller.reviews.slice(0, 3).map((review) => (
                      <div
                        key={review.id}
                        className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                      >
                        <div className="flex items-start gap-3">
                          <Avatar
                            username={review.buyer_username}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-sm font-medium text-white">
                                {review.buyer_username}
                              </span>
                              <StarRating
                                rating={review.rating}
                                size="sm"
                              />
                              <span className="text-xs text-slate-500">
                                {new Date(
                                  review.created_at
                                ).toLocaleDateString()}
                              </span>
                            </div>

                            {review.comment && (
                              <p className="mt-2 text-sm leading-6 text-slate-300">
                                {review.comment}
                              </p>
                            )}

                            {review.seller_reply && (
                              <div className="mt-3 rounded-lg border-l-2 border-indigo-500 bg-slate-950 p-3">
                                <p className="text-xs font-medium text-indigo-400">
                                  Seller reply
                                </p>
                                <p className="mt-1 text-sm text-slate-300">
                                  {review.seller_reply}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ─────────── RIGHT PRICING CARD ─────────── */}
          <div>
            <div className="sticky top-24 rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Purchase options</p>

              {/* Buy */}
              <div className="mt-6 border-b border-slate-800 pb-6">
                <p className="text-sm text-slate-400">Full ownership</p>
                <p className="mt-2 text-3xl font-bold">
                  {website.currency || 'USD'}{' '}
                  {Number(website.buy_price).toLocaleString()}
                </p>
                <button
                  type="button"
                  onClick={() => handleOrder('purchase')}
                  disabled={orderLoading}
                  className="mt-4 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {orderLoading ? 'Processing...' : 'Buy Website'}
                </button>
              </div>

              {/* Installment */}
              <div className="border-b border-slate-800 py-6">
                <p className="text-sm text-slate-400">Installment</p>
                <p className="mt-2 text-2xl font-bold">
                  {website.currency || 'USD'}{' '}
                  {Number(website.installment_price).toLocaleString()}
                </p>
                <button
                  type="button"
                  onClick={handleInstallmentClick}
                  disabled={orderLoading}
                  className="mt-4 w-full rounded-lg border border-slate-700 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {orderLoading ? 'Processing...' : 'Choose Installment'}
                </button>
                <p className="mt-2 text-center text-xs text-slate-500">
                  Terms apply · Requires acknowledgment
                </p>
              </div>

              {/* Rental */}
              <div className="py-6">
                <p className="text-sm text-slate-400">Rental</p>
                <p className="mt-2 text-2xl font-bold">
                  {website.currency || 'USD'}{' '}
                  {Number(website.rental_price).toLocaleString()}
                </p>
                <button
                  type="button"
                  onClick={() => handleOrder('rental')}
                  disabled={orderLoading}
                  className="mt-4 w-full rounded-lg border border-slate-700 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {orderLoading ? 'Processing...' : 'Rent Website'}
                </button>
              </div>

              {website.live_url && (
                <a
                  href={website.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex w-full items-center justify-center rounded-lg bg-slate-800 py-3 font-semibold text-white transition hover:bg-slate-700"
                >
                  View Live Website ↗
                </a>
              )}

              {/* Trust hint */}
              {seller && seller.review_count > 0 && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
                  <StarRating rating={seller.average_rating} size="sm" />
                  <span className="text-xs text-slate-400">
                    Trusted by {seller.review_count}{' '}
                    {seller.review_count === 1 ? 'buyer' : 'buyers'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─────────── INSTALLMENT CONSENT MODAL ─────────── */}
        {showConsentModal && (
          <InstallmentConsentModal
            website={website}
            onConfirm={handleConsentConfirm}
            onCancel={() => setShowConsentModal(false)}
          />
        )}
      </main>
    </div>
  )
}

export default WebsiteDetails
