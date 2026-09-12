import { useEffect, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../services/api'

function PaymentCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying') // verifying | success | failed
  const [message, setMessage] = useState('')
  const [orderId, setOrderId] = useState(null)

  useEffect(() => {
    const verifyPayment = async () => {
      // Paystack sends ?reference=xxx or ?trxref=xxx
      const reference = searchParams.get('reference') || searchParams.get('trxref')

      if (!reference) {
        setStatus('failed')
        setMessage('No payment reference found.')
        return
      }

      try {
        const response = await api.get(`/payments/verify/${reference}/`)
        setStatus('success')
        setMessage(response.data.message || 'Payment successful!')
        setOrderId(response.data.order_id)
      } catch (err) {
        console.error('Verification error:', err)
        setStatus('failed')
        setMessage(
          err.response?.data?.error ||
          'Payment verification failed. Contact support if you were charged.'
        )
      }
    }

    verifyPayment()
  }, [searchParams])

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        {status === 'verifying' && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-indigo-500"></div>
            <h1 className="mt-6 text-2xl font-bold">Verifying payment...</h1>
            <p className="mt-2 text-slate-400">Please don't close this window.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-3xl text-green-400">
              ✓
            </div>
            <h1 className="mt-6 text-3xl font-bold">Payment Successful!</h1>
            <p className="mt-3 text-slate-400">{message}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {orderId && (
                <Link
                  to={`/orders/${orderId}`}
                  className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  View Order
                </Link>
              )}
              <Link
                to="/buyer/purchases"
                className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                My Purchases
              </Link>
            </div>
          </div>
        )}

        {status === 'failed' && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-3xl text-red-400">
              ✕
            </div>
            <h1 className="mt-6 text-3xl font-bold">Payment Failed</h1>
            <p className="mt-3 text-slate-400">{message}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/buyer/orders"
                className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Back to Orders
              </Link>
              <Link
                to="/"
                className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                Browse Marketplace
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PaymentCallback