import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import Match from '../models/Match.js';
import TicketOrder from '../models/TicketOrder.js';
import Payment from '../models/Payment.js';
import { hashQrCredential } from './qrCodeService.js';

const ENTRY_WINDOW_MS = 3 * 60 * 60 * 1000;

export async function previewTicket({ credential, matchId, userId, userRole }) {
  if (!credential?.trim()) throw Object.assign(new Error('QR credential is required'), { statusCode: 400 });
  if (!mongoose.isValidObjectId(matchId)) throw Object.assign(new Error('Invalid match ID'), { statusCode: 400 });
  const match = await Match.findById(matchId);
  if (!match) throw Object.assign(new Error('Match not found'), { statusCode: 404 });
  if (userRole !== 'ADMIN' && (!match.organizer || match.organizer.toString() !== userId.toString())) {
    throw Object.assign(new Error('You do not manage this match'), { statusCode: 403 });
  }

  const ticket = await Ticket.findOne({ qrCredentialHash: hashQrCredential(credential.trim()) })
    .populate('match')
    .populate('user', 'firstName lastName');
  if (!ticket) return { result: 'INVALID_TICKET', message: 'Ticket credential was not recognized' };
  if (ticket.match._id.toString() !== matchId) return { result: 'WRONG_MATCH', message: 'Ticket belongs to a different match' };
  if (ticket.ticketStatus === 'USED') return {
    result: 'ALREADY_USED',
    message: 'This ticket was already checked in',
    checkedInAt: ticket.checkedInAt,
  };
  if (ticket.ticketStatus === 'CANCELLED' || ticket.ticketStatus === 'REVOKED') {
    return { result: 'CANCELLED_OR_REVOKED', message: 'Ticket is no longer valid' };
  }
  const order = await TicketOrder.findById(ticket.ticketOrder);
  if (!order || order.orderStatus !== 'CONFIRMED' || order.paymentStatus !== 'PAID') {
    return { result: 'INVALID_TICKET', message: 'Ticket payment or order is not confirmed' };
  }
  const payment = await Payment.findById(ticket.payment);
  if (!payment || payment.status !== 'SUCCESSFUL' || payment.simulationMode !== true) {
    return { result: 'INVALID_TICKET', message: 'Ticket payment verification failed' };
  }
  if (match.status === 'cancelled') return { result: 'CANCELLED_OR_REVOKED', message: 'Match is cancelled' };

  const kickoff = new Date(match.kickoffAt);
  if (Date.now() < kickoff.getTime() - ENTRY_WINDOW_MS) return { result: 'ENTRY_NOT_OPEN', message: 'Entry window is not open yet' };
  if (Date.now() > kickoff.getTime() + ENTRY_WINDOW_MS) return { result: 'ENTRY_NOT_OPEN', message: 'Entry window has closed' };

  return {
    result: 'ENTRY_APPROVED',
    message: 'Ticket eligible for entry',
    ticket: {
      id: ticket._id,
      reference: ticket.ticketReference,
      attendeeName: `${ticket.attendeeFirstName} ${ticket.attendeeLastName}`,
      categoryName: ticket.categoryName,
      matchId: ticket.match._id,
      position: ticket.attendeePosition,
    },
  };
}

export async function checkInTicket({ credential, matchId, userId, userRole }) {
  const preview = await previewTicket({ credential, matchId, userId, userRole });
  if (preview.result !== 'ENTRY_APPROVED') return preview;
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const credentialHash = hashQrCredential(credential.trim());
      const ticket = await Ticket.findOneAndUpdate(
        { _id: preview.ticket.id, ticketStatus: 'VALID' },
        { $set: { ticketStatus: 'USED', checkedInAt: new Date(), checkedInBy: userId } },
        { session, new: true },
      );
      if (!ticket) {
        result = { result: 'ALREADY_USED', message: 'This ticket was already checked in' };
        return;
      }
      result = {
        result: 'ENTRY_APPROVED',
        message: 'Entry approved',
        ticket: {
          reference: ticket.ticketReference,
          attendeeName: `${ticket.attendeeFirstName} ${ticket.attendeeLastName}`,
          categoryName: ticket.categoryName,
          checkedInAt: ticket.checkedInAt,
        },
      };
    });
    return result;
  } finally {
    await session.endSession();
  }
}
