import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { 
  Store, 
  ArrowLeft, 
  ArrowRightLeft, 
  CreditCard, 
  Clock, 
  Lock, 
  Hourglass, 
  Gift, 
  Upload, 
  CheckCircle2, 
  AlertTriangle, 
  Ban, 
  Package, 
  ArrowRight 
} from 'lucide-react' // Added SVG imports

import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import ReviewForm from '../components/ReviewForm'
import StarRating from '../components/StarRating'
import Avatar from '../components/Avatar'

function OrderConfirmation() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // Current user (to know if we're buyer or seller)
  const [me, setMe] = useState(null)

  // Exchange rate for USD → NGN preview
  const [rate, setRate] = useState(null)

  // Review state
  const [reviewStatus, setReviewStatus] = useState(null)

  // Handover state
  const [handover, setHandover] = useState(null)
  // Shape: { role: 'buyer'|'seller', handover: {...} } or null

  // ─────────────────────────────────────────────
  // Load current user
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadMe = async () => {
      try {
        const res = await api.get('/auth/me/')
        setMe(res.data)
      } catch (err) {
        console.error('Failed to load user:', err)
      }
    }
    if (isAuthenticated) loadMe()
  }, [isAuthenticated])

  // ─────────────────────────────────────────────
  // Load order
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadOrder = async () => {
      if (!isAuthenticated) {
        navigate('/login')
        return
      }

      try {
        setLoading(true)
        setError('')

        const response = await api.get(`/orders/${id}/`)
        setOrder(response.data)
      } catch (err) {
        console.error('Failed to load order:', err.response?.data || err)
        if (err.response?.status === 404) {
          setError('Order not found.')
        } else {
          setError('Unable to load order details.')
        }
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      loadOrder()
    }
  }, [id, isAuthenticated, navigate])

  // ─────────────────────────────────────────────
  // Load live USD → NGN rate for preview
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadRate = async () => {
      try {
        const res = await api.get('/exchange-rate/')
        setRate(res.data.usd_to_ngn)
      } catch (err) {
        console.error('Rate fetch failed:', err)
      }
    }
    loadRate()
  }, [])

  // ─────────────────────────────────────────────
  // Check review eligibility (buyer + paid order only)
  // ─────────────────────────────────────────────
  useEffect(() => {
    const checkReview = async () => {
      if (!order || order.status !== 'paid') return
      if (!order.items || order.items.length === 0) return

      try {
        const res = await api.get(
          `/order-items/${order.items[0].id}/review-eligibility/`
        )
        setReviewStatus(res.data)
      } catch (err) {
        console.error('Review eligibility check failed:', err)
      }
    }
    checkReview()
  }, [order])

  // ─────────────────────────────────────────────
  // Load handover info (buyer or seller, paid orders only)
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadHandover = async () => {
      if (!order || !me) return
      if (!['paid', 'completed'].includes(order.status)) return
      if (!order.items || order.items.length === 0) return

      try {
        const res = await api.get(
          `/order-items/${order.items[0].id}/handover/`
        )
        setHandover(res.data)
      } catch (err) {
        // Silent fail — handover card just won't show
        console.error('Handover fetch failed:', err)
      }
    }
    loadHandover()
  }, [order, me])

  // ─────────────────────────────────────────────
  // PAY NOW HANDLER
  // ─────────────────────────────────────────────
  const handlePay = async () => {
    setPaying(true)
    setPayError('')

    try {
      const response = await api.post(
        `/orders/${order.id}/initialize-payment/`,
        {
          callback_url: `${window.location.origin}/payment/callback`,
        }
      )
      window.location.href = response.data.authorization_url
    } catch (err) {
      console.error('Payment init error:', err)
      setPayError(
        err.response?.data?.error ||
          'Could not start payment. Please try again.'
      )
      setPaying(false)
    }
  }

  // ─────────────────────────────────────────────
  // CANCEL ORDER HANDLER
  // ─────────────────────────────────────────────
  const handleDeleteOrder = async () => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this order? This action cannot be undone.'
      )
    ) {
      return
    }

    setDeleting(true)
    setDeleteError('')

    try {
      await api.delete(`/orders/${order.id}/delete/`)
      navigate('/buyer/orders', { replace: true })
    } catch (err) {
      console.error('Delete error:', err)
      setDeleteError(err.response?.data?.error || 'Failed to cancel order.')
      setDeleting(false)
    }
  }

  // ─────────────────────────────────────────────
  // RENDER HELPERS
  // ─────────────────────────────────────────────
  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-400 bg-yellow-500/10',
      paid: 'text-blue-400 bg-blue-500/10',
      completed: 'text-green-400 bg-green-500/10',
      cancelled: 'text-red-400 bg-red-500/10',
      refunded: 'text-gray-400 bg-gray-500/10',
    }
    return colors[status] || 'text-slate-400 bg-slate-500/10'
  }

  const getTypeLabel = (type) => {
    const labels = {
      purchase: 'Purchase',
      rental: 'Rental',
      installment: 'Installment',
    }
    return labels[type] || type
  }

  const formatPrice = (amount, currency) => {
    return `${currency || 'USD'} ${Number(amount).toLocaleString()}`
  }

  // ─────────────────────────────────────────────
  // LOADING / ERROR / NOT FOUND
  // ─────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-24">
          <p className="text-slate-400">Loading order details...</p>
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
            <h1 className="text-2xl font-bold text-white">Order Error</h1>
            <p className="mt-3 text-red-400">{error}</p>
            <Link
              to="/"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
            >
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Order not found</h1>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // ROLE DETECTION
  // ─────────────────────────────────────────────
  const isBuyer = me && order && me.id === order.buyer
  const isSeller = me && order && !isBuyer

  // USD → NGN conversion preview
  const isUSD = order.currency?.toUpperCase() === 'USD'
  const ngnPreview =
    rate && isUSD ? Math.round(Number(order.total_amount) * rate) : null

  // Handover shortcut data
  const handoverStatus = handover?.handover?.status
  const handoverItemId = order.items?.[0]?.id
  const showHandover = ['paid', 'completed'].includes(order.status) && handoverItemId

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">

        {/* ─── Header ─── */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-400">
              {isSeller ? 'Order Details (Seller View)' : 'Order Confirmation'}
            </p>
            <h1 className="mt-2 text-3xl font-bold">Order #{order.id}</h1>
            <p className="mt-2 text-slate-400">
              {isBuyer && order.status === 'paid' &&
                'Your payment was successful. Thank you!'}
              {isBuyer && order.status === 'completed' &&
                'Your order is complete. Thanks for using WebVault!'}
              {isBuyer && order.status === 'pending' &&
                'Complete your payment to finalize this order.'}
              {isSeller && order.status === 'pending' &&
                'The buyer has not completed payment yet.'}
              {isSeller && order.status === 'paid' &&
                'Payment received! Prepare the handover for your buyer.'}
              {isSeller && order.status === 'completed' &&
                'Handover confirmed. Payout available in 7 days.'}
              {order.status === 'cancelled' && 'This order was cancelled.'}
            </p>
          </div>
          <Link
            to={isSeller ? '/dashboard' : '/'}
            className="group inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
          >
            {/* Replaced ← with ArrowLeft SVG and added hover animation */}
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            {isSeller ? 'Back to Dashboard' : 'Back to Marketplace'}
          </Link>
        </div>

        {/* ─── Error banners ─── */}
        {payError && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{payError}</p>
          </div>
        )}
        {deleteError && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{deleteError}</p>
          </div>
        )}

        {/* ─── Seller banner ─── */}
        {isSeller && (
          <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-5 py-4">
            <div className="flex items-start gap-2 text-sm text-yellow-300">
              {/* Replaced 👋 with Store SVG */}
              <Store className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                You're viewing this order as the <strong>seller</strong>.
                {order.status === 'pending' && ' The buyer still needs to complete payment.'}
                {order.status === 'paid' && ' The buyer has paid — prepare the handover.'}
                {order.status === 'completed' && ' Handover confirmed. Payout available in 7 days.'}
              </p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════ */}
        {/* HANDOVER CARD (buyer + seller, paid orders) */}
        {/* ═══════════════════════════════════════ */}
        {showHandover && handover && (
          <HandoverCard
            role={isSeller ? 'seller' : 'buyer'}
            handover={handover.handover}
            orderItemId={handoverItemId}
            navigate={navigate}
          />
        )}

        {/* ─── Order status banner ─── */}
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">Order Status</p>
              <span
                className={`mt-2 inline-block rounded-full px-4 py-2 text-sm font-semibold ${getStatusColor(
                  order.status
                )}`}
              >
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            <div>
              <p className="text-sm text-slate-400">Total Amount</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {formatPrice(order.total_amount, order.currency)}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Order Date</p>
              <p className="mt-2 text-sm font-semibold text-white">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* ─── Order Items ─── */}
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Order Items</h2>

          {order.items && order.items.length > 0 ? (
            <div className="mt-6 space-y-6">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <Link
                      to={`/website/${item.website}`}
                      className="text-lg font-semibold text-white hover:text-indigo-400"
                    >
                      {item.website_name || `Website #${item.website}`}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-3">
                      <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
                        {getTypeLabel(item.type)}
                      </span>
                      {item.metadata?.duration_days && (
                        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                          {item.metadata.duration_days} days
                        </span>
                      )}
                      {item.metadata?.number_of_installments && (
                        <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                          {item.metadata.number_of_installments} installments
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0">
                    <p className="text-right text-sm text-slate-400">Price</p>
                    <p className="text-lg font-semibold text-white">
                      {formatPrice(item.price, order.currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">No items in this order.</p>
          )}
        </div>

        {/* ─── Payment / Next Steps ─── */}
        <div className="mt-8 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
          <h2 className="text-lg font-semibold">
            {order.status === 'paid'
              ? 'Payment Complete'
              : order.status === 'completed'
              ? 'Order Complete'
              : order.status === 'cancelled'
              ? 'Order Cancelled'
              : isSeller
              ? 'Awaiting Buyer Payment'
              : 'Complete Your Payment'}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            {isBuyer && order.status === 'pending' &&
              'Click "Pay Now" below to complete your payment securely via Paystack. You will be redirected to a secure checkout page. You can also cancel this order if you changed your mind.'}
            {isBuyer && order.status === 'paid' &&
              'Your payment has been confirmed. The seller will prepare your handover shortly.'}

            {isSeller && order.status === 'pending' &&
              'The buyer has created this order but has not completed payment yet. You will be notified as soon as payment is confirmed.'}
            {isSeller && order.status === 'paid' &&
              'The buyer has paid. Prepare the handover so they can receive their purchase.'}

            {order.status === 'completed' &&
              'This order is complete. Thank you for using WebVault!'}
            {order.status === 'cancelled' &&
              'This order was cancelled. If you believe this is a mistake, please contact support.'}
          </p>

          {/* NGN conversion preview */}
          {isBuyer && order.status === 'pending' && ngnPreview && (
            <div className="mt-4 rounded-lg border border-blue-500/20 bg-blue-500/5 px-4 py-3">
              <div className="flex items-start gap-2 text-sm text-blue-300">
                {/* Replaced 💱 with ArrowRightLeft SVG */}
                <ArrowRightLeft className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  You'll be charged approximately{' '}
                  <span className="font-semibold text-white">
                    ₦{ngnPreview.toLocaleString()}
                  </span>{' '}
                  <span className="text-blue-400">
                    (live rate: ₦{Number(rate).toLocaleString()}/USD)
                  </span>
                </p>
              </div>
              <p className="mt-1 text-xs text-blue-400/70">
                Paystack processes payments in Nigerian Naira. Final amount may
                vary slightly due to rate changes at checkout.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {/* Buyer pending actions */}
            {isBuyer && order.status === 'pending' && (
              <>
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={paying || deleting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paying ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                      Redirecting to Paystack...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" /> Pay Now
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDeleteOrder}
                  disabled={paying || deleting}
                  className="inline-flex items-center rounded-lg border border-red-700/50 px-6 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? 'Cancelling...' : 'Cancel Order'}
                </button>
              </>
            )}

            {/* Buyer paid actions */}
            {isBuyer && order.status === 'paid' && (
              <Link
                to="/buyer/purchases"
                className="inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                View My Purchases
              </Link>
            )}

            {/* Seller actions */}
            {isSeller && (
              <Link
                to="/dashboard/earnings"
                className="inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                View My Earnings
              </Link>
            )}

            <Link
              to={isSeller ? '/dashboard' : '/'}
              className="inline-flex rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              {isSeller ? 'Back to Dashboard' : 'Explore More Websites'}
            </Link>
          </div>
        </div>

        {/* ─── Review Section (buyer only, paid orders) ─── */}
        {isBuyer && order.status === 'paid' && reviewStatus && (
          <>
            {reviewStatus.has_review && reviewStatus.existing_review ? (
              // Already reviewed
              <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar username={me?.username || '?'} size="md" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        Your Review
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(
                          reviewStatus.existing_review.created_at
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <StarRating
                    rating={reviewStatus.existing_review.rating}
                    size="md"
                    showValue
                  />
                </div>

                {reviewStatus.existing_review.comment && (
                  <p className="mt-4 text-sm leading-6 text-slate-300">
                    {reviewStatus.existing_review.comment}
                  </p>
                )}

                {reviewStatus.existing_review.seller_reply && (
                  <div className="mt-4 rounded-lg border-l-2 border-indigo-500 bg-slate-950 p-4">
                    <p className="text-xs font-medium text-indigo-400">
                      Seller reply
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      {reviewStatus.existing_review.seller_reply}
                    </p>
                  </div>
                )}
              </div>
            ) : reviewStatus.eligible ? (
              // Eligible → show form
              <ReviewForm
                orderItemId={order.items[0].id}
                onSubmitted={(review) => {
                  setReviewStatus({
                    eligible: false,
                    has_review: true,
                    existing_review: review,
                  })
                }}
              />
            ) : (
              // Not eligible yet
              <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                    {/* Replaced ⏰ with Clock SVG */}
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      Review unlocks soon
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {order.items[0]?.type === 'rental'
                        ? 'You can leave a review for this rental 7 days after the rental starts.'
                        : 'Review will be available after payment is fully confirmed.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── Security note ─── */}
        {isBuyer && order.status === 'pending' && (
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            {/* Replaced 🔒 with Lock SVG */}
            <Lock className="h-3.5 w-3.5" />
            Payments are securely processed by Paystack. We never store your card details.
          </p>
        )}
      </main>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* HANDOVER CARD                                */
/* ═══════════════════════════════════════════ */

function HandoverCard({ role, handover, orderItemId, navigate }) {
  if (!handover) return null

  const status = handover.status

  // Status → styles + message (Updated to pass SVG components directly)
  const config = {
    pending: {
      icon: Hourglass,
      iconColor: 'text-yellow-400',
      title: role === 'seller' ? 'Prepare your handover' : 'Awaiting seller',
      body: role === 'seller'
        ? 'Upload files, credentials, and notes so the buyer can receive their purchase.'
        : "The seller has been notified and will prepare your handover soon.",
      cta: role === 'seller' ? 'Prepare Handover' : null,
      color: 'border-yellow-500/30 bg-yellow-500/5',
      badgeColor: 'bg-yellow-500/10 text-yellow-400',
      badge: 'Pending',
    },
    prepared: {
      icon: role === 'buyer' ? Gift : Upload,
      iconColor: 'text-blue-400',
      title: role === 'buyer' ? 'Your purchase is ready!' : 'Handover submitted',
      body: role === 'buyer'
        ? 'Review the delivery and confirm receipt, or raise a dispute if something is missing.'
        : "Waiting for the buyer to confirm receipt. They've been notified.",
      cta: role === 'buyer' ? 'Review & Confirm' : 'View Handover',
      color: 'border-blue-500/30 bg-blue-500/5',
      badgeColor: 'bg-blue-500/10 text-blue-400',
      badge: role === 'buyer' ? 'Ready for you' : 'Awaiting Buyer',
    },
    completed: {
      icon: CheckCircle2,
      iconColor: 'text-green-400',
      title: 'Handover complete',
      body: role === 'buyer'
        ? 'You confirmed receipt. Everything is settled — enjoy your purchase!'
        : 'The buyer confirmed receipt. Your earnings will be available in 7 days.',
      cta: 'View Handover',
      color: 'border-green-500/30 bg-green-500/5',
      badgeColor: 'bg-green-500/10 text-green-400',
      badge: 'Completed',
    },
    disputed: {
      icon: AlertTriangle,
      iconColor: 'text-red-400',
      title: 'Dispute in progress',
      body: 'The buyer raised a concern. An admin will review and respond shortly.',
      cta: 'View Details',
      color: 'border-red-500/30 bg-red-500/5',
      badgeColor: 'bg-red-500/10 text-red-400',
      badge: 'Disputed',
    },
    cancelled: {
      icon: Ban,
      iconColor: 'text-slate-400',
      title: 'Handover cancelled',
      body: 'This handover was cancelled.',
      cta: null,
      color: 'border-slate-700 bg-slate-900/50',
      badgeColor: 'bg-slate-500/10 text-slate-400',
      badge: 'Cancelled',
    },
  }[status] || {
    icon: Package,
    iconColor: 'text-slate-400',
    title: 'Handover',
    body: '',
    cta: 'View Handover',
    color: 'border-slate-800 bg-slate-900',
    badgeColor: 'bg-slate-500/10 text-slate-400',
    badge: status,
  }

  const Icon = config.icon

  return (
    <div className={`mt-6 rounded-2xl border p-6 ${config.color}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-950/50">
            {/* Renders the dynamic SVG icon with its specific color */}
            <Icon className={`h-6 w-6 ${config.iconColor}`} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-white">
                {config.title}
              </h3>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${config.badgeColor}`}>
                {config.badge}
              </span>
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-300">
              {config.body}
            </p>
            {handover.seller_prepared_at && (
              <p className="mt-1 text-xs text-slate-500">
                Prepared {new Date(handover.seller_prepared_at).toLocaleDateString()}
              </p>
            )}
            {handover.buyer_confirmed_at && (
              <p className="mt-1 text-xs text-green-500">
                Confirmed {new Date(handover.buyer_confirmed_at).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        {config.cta && (
          <button
            type="button"
            onClick={() => navigate(`/handover/${orderItemId}`)}
            className="group flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            {config.cta}
            {/* Replaced → with ArrowRight SVG and added hover animation */}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>
    </div>
  )
}

export default OrderConfirmation
