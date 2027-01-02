import { Routes, Route, Navigate } from 'react-router-dom'
import Home from '../pages/Home'
import Pitches from '../pages/Pitches'
import PitchDetails from '../pages/PitchDetails'
import Matches from '../pages/Matches'
import MatchDetails from '../pages/MatchDetails'
import NotFound from '../pages/NotFound'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Account from '../pages/Account'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import BookingReview from '../pages/BookingReview'
import BookingConfirmation from '../pages/BookingConfirmation'
import UserBookings from '../pages/UserBookings'
import OwnerBookings from '../pages/OwnerBookings'
import OwnerAvailability from '../pages/OwnerAvailability'
import TicketCheckout from '../pages/TicketCheckout'
import UserTickets from '../pages/UserTickets'
import OrganizerTickets from '../pages/OrganizerTickets'
import PaymentCheckout from '../pages/PaymentCheckout'
import PaymentResult from '../pages/PaymentResult'
import PaymentHistory from '../pages/PaymentHistory'
import OrganizerScanner from '../pages/OrganizerScanner'
import OrganizerAttendance from '../pages/OrganizerAttendance'
import AdminLayout from '../layouts/AdminLayout'
import AdminOverview from '../pages/admin/AdminOverview'
import AdminUsers from '../pages/admin/AdminUsers'
import AdminApplications from '../pages/admin/AdminApplications'
import AdminPitches from '../pages/admin/AdminPitches'
import AdminMatches from '../pages/admin/AdminMatches'
import AdminBookings from '../pages/admin/AdminBookings'
import AdminTickets from '../pages/admin/AdminTickets'
import AdminTransactions from '../pages/admin/AdminTransactions'
import AdminAttendance from '../pages/admin/AdminAttendance'
import AdminReports from '../pages/admin/AdminReports'
import AdminAuditLogs from '../pages/admin/AdminAuditLogs'
import AdminSettings from '../pages/admin/AdminSettings'

const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  // TODO: Move role verification to backend for security
  if (user.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }
  return children
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pitches" element={<Pitches />} />
      <Route path="/pitches/:id" element={<PitchDetails />} />
      <Route path="/matches" element={<Matches />} />
      <Route path="/matches/:id" element={<MatchDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
      <Route path="/booking/review" element={<BookingReview />} />
      <Route path="/booking/confirmation/:id" element={<BookingConfirmation />} />
      <Route path="/dashboard/user/bookings" element={<UserBookings />} />
      <Route path="/dashboard/owner/bookings" element={<OwnerBookings />} />
      <Route path="/dashboard/owner/availability" element={<OwnerAvailability />} />
      <Route path="/checkout/tickets/:orderId" element={<TicketCheckout />} />
      <Route path="/dashboard/user/tickets" element={<UserTickets />} />
      <Route path="/dashboard/organizer/tickets" element={<OrganizerTickets />} />
      <Route path="/checkout/payment/:paymentReference" element={<PaymentCheckout />} />
      <Route path="/payment/success/:paymentReference" element={<PaymentResult />} />
      <Route path="/payment/failure/:paymentReference" element={<PaymentResult />} />
      <Route path="/dashboard/payments" element={<PaymentHistory />} />
      <Route path="/dashboard/organizer/scanner" element={<OrganizerScanner />} />
      <Route path="/dashboard/organizer/attendance" element={<OrganizerAttendance />} />
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminOverview />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="pitches" element={<AdminPitches />} />
        <Route path="matches" element={<AdminMatches />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="tickets" element={<AdminTickets />} />
        <Route path="transactions" element={<AdminTransactions />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
