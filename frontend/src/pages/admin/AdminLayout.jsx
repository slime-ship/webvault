import { Link, Outlet, useLocation } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../context/AuthContext'

function AdminLayout() {
  const location = useLocation()
  const { logout } = useAuth()

  const navItems = [
  { path: '/admin', label: 'Overview' },
  { path: '/admin/users', label: 'Users' },
  { path: '/admin/listings', label: 'Listings' },
  { path: '/admin/orders', label: 'Orders' },
  { path: '/admin/disputes', label: 'Disputes' },   // ← NEW
  { path: '/admin/payouts', label: 'Payouts' },
  { path: '/admin/audit-logs', label: 'Audit Logs' },
]
  
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <div className="mx-auto flex max-w-7xl">

        {/* Desktop Sidebar */}
        <aside className="hidden min-h-[calc(100vh-4rem)] w-64 border-r border-slate-800 bg-slate-950 p-6 md:block">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Admin Panel
          </p>
          <div className="space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <div className="my-4 border-t border-slate-800" />
            <Link
              to="/"
              className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
            >
              ← Back to Marketplace
            </Link>
            <button
              onClick={logout}
              className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 md:p-10">

          {/* Mobile horizontal nav */}
          <div className="mb-6 -mx-4 overflow-x-auto px-4 md:hidden">
            <div className="flex gap-2 whitespace-nowrap pb-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-700 bg-slate-900 text-slate-300'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
