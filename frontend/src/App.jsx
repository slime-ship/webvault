import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'   // ← ADD THIS

import Home from './pages/Home'
import WebsiteDetails from './pages/WebsiteDetails'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MyWebsites from './pages/MyWebsites'
import AddWebsite from './pages/AddWebsite'
import EditWebsite from './pages/EditWebsite'
import HandoverPage from './pages/HandoverPage'

import OrderConfirmation from './pages/OrderConfirmation'
import InstallPrompt from './components/InstallPrompt'

// Buyer pages
import BuyerDashboard from './pages/BuyerDashboard'
import MyPurchases from './pages/MyPurchases'
import MyRentals from './pages/MyRentals'
import MyInstallments from './pages/MyInstallments'
import MyOrders from './pages/MyOrders'
import NotificationsPage from './pages/NotificationsPage'
import ProfilePage from './pages/ProfilePage'
import PaymentCallback from './pages/PaymentCallback'
import ProtectedRoute from './components/ProtectedRoute'
import Earnings from './pages/Earnings'

import BankAccount from './pages/seller/BankAccount'
import Payouts from './pages/seller/Payouts'
import AdminPayouts from './pages/admin/AdminPayouts'

// Admin
import AdminRoute from './components/AdminRoute'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminListings from './pages/admin/AdminListings'
import AdminOrders from './pages/admin/AdminOrders'
import AdminAuditLogs from './pages/admin/AdminAuditLogs'
import AdminDisputes from './pages/admin/AdminDisputes'
import AdminDisputeDetail from './pages/admin/AdminDisputeDetail'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import SellerProfile from './pages/SellerProfile'
import HowItWorks from './pages/HowItWorks'
import SellersList from './pages/SellersList'
import LandingPage from './pages/LandingPage'


function App() {
  return (
    <AuthProvider>                            
      <BrowserRouter>
        <Routes>
          {/* Public Routes */} 
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/marketplace" element={<Home />} />
          <Route path="/website/:id" element={<WebsiteDetails />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/seller/:username" element={<SellerProfile />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/sellers" element={<SellersList />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            {/* Seller Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/websites" element={<MyWebsites />} />
            <Route path="/dashboard/add-website" element={<AddWebsite />} />
            <Route path="/dashboard/websites/edit/:id" element={<EditWebsite />} />
            <Route path="/dashboard/earnings" element={<Earnings />} />
            <Route path="/dashboard/notifications" element={<NotificationsPage />} />
            <Route path="/dashboard/profile" element={<ProfilePage />} />

            {/* Buyer Routes */}
            <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
            <Route path="/buyer/purchases" element={<MyPurchases />} />
            <Route path="/buyer/rentals" element={<MyRentals />} />
            <Route path="/buyer/installments" element={<MyInstallments />} />
            <Route path="/buyer/orders" element={<MyOrders />} />

            {/* Shared Order Routes */}
            <Route path="/orders/:id" element={<OrderConfirmation />} />
            <Route path="/handover/:orderItemId" element={<HandoverPage />} />
            <Route path="/dashboard/bank-account" element={<BankAccount />} />
            <Route path="/dashboard/payouts" element={<Payouts />} />
            <Route path="/payment/callback" element={<PaymentCallback />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="disputes" element={<AdminDisputes />} />
              <Route path="disputes/:handoverId" element={<AdminDisputeDetail />} />
              <Route path="payouts" element={<AdminPayouts />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="listings" element={<AdminListings />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="audit-logs" element={<AdminAuditLogs />} />
            </Route>
          </Route>
        </Routes>

        <InstallPrompt />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
