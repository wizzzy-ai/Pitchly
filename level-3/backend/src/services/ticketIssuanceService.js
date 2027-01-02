import mongoose from 'mongoose';
import Match from '../models/Match.js';
import TicketOrder from '../models/TicketOrder.js';
import Ticket from '../models/Ticket.js';
import { createQrCredential, encryptQrCredential, hashQrCredential } from './qrCodeService.js';

const ticketReference = () => `PTL-TKT-${Math.random().toString(36).slice(2, 8).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

export async function issueTicketsForOrder({ orderId, paymentId, userId, session }) {
  const order = await TicketOrder.findById(orderId).session(session);
  if (!order) throw Object.assign(new Error('Ticket order not found'), { statusCode: 404 });
  const existing = await Ticket.find({ ticketOrder: order._id }).session(session);
  if (existing.length > 0) return existing;

  const match = await Match.findById(order.match).populate('homeTeam awayTeam').session(session);
  const issued = [];
  let position = 1;
  for (const attendee of order.attendees) {
    const item = order.items.find((entry) =>
      entry.ticketCategoryId.toString() === attendee.ticketCategoryId.toString());
    if (!item) throw new Error('Ticket order attendee category is invalid');
    for (let index = 0; index < 1; index += 1) {
      const credential = createQrCredential();
      const encrypted = encryptQrCredential(credential);
      let record;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
          const reference = ticketReference();
          [record] = await Ticket.create([{
            ticketReference: reference,
            ticketOrder: order._id,
            payment: paymentId,
            user: userId,
            match: match._id,
            organizer: match.organizer,
            categoryId: item.ticketCategoryId,
            categoryName: item.categoryName,
            attendeeFirstName: attendee.firstName,
            attendeeLastName: attendee.lastName,
            attendeePosition: position,
            ticketPriceMinor: item.unitPriceMinor,
            currency: 'NGN',
            qrCredentialHash: hashQrCredential(credential),
            qrCredentialEncrypted: encrypted.encrypted,
            qrCredentialIv: encrypted.iv,
            qrCredentialTag: encrypted.tag,
            ticketStatus: 'VALID',
            issuedAt: new Date(),
          }], { session });
          issued.push(record);
          position += 1;
          break;
        } catch (error) {
          if (error.code !== 11000 || attempt === 4) throw error;
        }
      }
    }
  }
  return issued;
}
