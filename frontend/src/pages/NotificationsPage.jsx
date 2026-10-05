import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ArrowRight } from 'lucide-react' // Added SVG imports
import Navbar from '../components/Navbar'
import api from '../services/api'

function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/seller/notifications/')
      setNotifications(response.data)
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
      setError('Unable to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      await api.post(`/seller/notifications/${id}/mark-read/`)
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      )
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.read)
    for (const n of unread) {
      await markAsRead(n.id)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="mt-2 text-slate-400">
              Stay updated with your marketplace activity.
            </p>
          </div>
          {notifications.some(n => !n.read) && (
            <button
              onClick={markAllAsRead}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
            >
              Mark all as read
            </button>
          )}
        </div>

        {loading && (
          <div className="mt-10 text-center text-slate-400">Loading notifications...</div>
        )}

        {error && (
          <div className="mt-10 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {!loading && !error && notifications.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
              {/* Replaced 🔔 with Bell SVG */}
              <Bell className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-semibold">No notifications</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              You're all caught up! When you receive orders or updates, they'll appear here.
            </p>
            <Link to="/" className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500">
              Browse Marketplace
              {/* Added ArrowRight for consistency */}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}

        {!loading && !error && notifications.length > 0 && (
          <div className="mt-8 space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`rounded-2xl border border-slate-800 bg-slate-900 p-5 transition ${
                  !notification.read ? 'border-indigo-500/30 bg-indigo-500/5' : ''
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-white">{notification.message}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(notification.created_at)}
                    </p>
                    {notification.link && (
                      <Link
                        to={notification.link}
                        className="group mt-2 inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300"
                      >
                        View details
                        {/* Replaced → with ArrowRight SVG and added hover animation */}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    )}
                  </div>
                  {!notification.read && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="whitespace-nowrap rounded-lg border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default NotificationsPage
