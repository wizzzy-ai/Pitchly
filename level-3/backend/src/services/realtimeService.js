import { getIO } from '../sockets/index.js';
import { createNotification } from '../services/notificationService.js';

export function emitPitchAvailabilityUpdate(pitchId, data) {
  const io = getIO();
  if (io) {
    io.to(`pitch:${pitchId}`).emit('pitch:availability-updated', data);
  }
}

export function emitMatchInventoryUpdate(matchId, data) {
  const io = getIO();
  if (io) {
    io.to(`match:${matchId}`).emit('match:inventory-updated', data);
  }
}

export function emitBookingNotification(recipientId, booking, type) {
  const io = getIO();
  createNotification(recipientId, {
    type,
    title: type === 'BOOKING_CONFIRMED' ? 'Booking Confirmed' : 'New Booking Received',
    message: type === 'BOOKING_CONFIRMED' 
      ? `Your booking at ${booking.pitchName} is confirmed for ${booking.date}.`
      : `New booking received for ${booking.pitchName} on ${booking.date}.`,
    relatedResourceType: 'Booking',
    relatedResourceId: booking._id,
    actionPath: `/dashboard/user/bookings`,
    eventId: `booking-${booking._id}`,
  });
}

export function emitTicketNotification(recipientId, ticketOrder, type) {
  const io = getIO();
  createNotification(recipientId, {
    type,
    title: type === 'TICKET_ISSUED' ? 'Tickets Issued' : 'Ticket Order Received',
    message: type === 'TICKET_ISSUED'
      ? `Your tickets for ${ticketOrder.matchName} are ready.`
      : `New ticket order received for ${ticketOrder.matchName}.`,
    relatedResourceType: 'TicketOrder',
    relatedResourceId: ticketOrder._id,
    actionPath: `/dashboard/user/tickets`,
    eventId: `ticket-order-${ticketOrder._id}`,
  });
}
