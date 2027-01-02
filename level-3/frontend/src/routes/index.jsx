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
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
