import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Ticket from '../models/Ticket.js';
import TicketOrder from '../models/TicketOrder.js';
import Pitch from '../models/Pitch.js';
import Match from '../models/Match.js';

export async function getAdminStats() {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    pitchOwners,
    organizers,
    totalPitches,
    activePitches,
    totalMatches,
    upcomingMatches,
    completedMatches,
    totalBookings,
    confirmedBookings,
    pendingBookings,
    cancelledBookings,
    totalTickets,
    checkedInTickets,
    successfulPayments,
    failedPayments,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    User.countDocuments({ role: 'PITCH_OWNER' }),
    User.countDocuments({ role: 'EVENT_ORGANIZER' }),
    Pitch.countDocuments(),
    Pitch.countDocuments({ isAvailable: true }),
    Match.countDocuments(),
    Match.countDocuments({ status: 'upcoming' }),
    Match.countDocuments({ status: 'completed' }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Ticket.countDocuments(),
    Ticket.countDocuments({ status: 'checked-in' }),
    Payment.countDocuments({ status: 'successful' }),
    Payment.countDocuments({ status: 'failed' }),
  ]);

  return {
    users: { total: totalUsers, active: activeUsers, suspended: suspendedUsers, pitchOwners, organizers },
    pitches: { total: totalPitches, active: activePitches },
    matches: { total: totalMatches, upcoming: upcomingMatches, completed: completedMatches },
    bookings: { total: totalBookings, confirmed: confirmedBookings, pending: pendingBookings, cancelled: cancelledBookings },
    tickets: { total: totalTickets, checkedIn: checkedInTickets },
    payments: { successful: successfulPayments, failed: failedPayments },
  };
}
