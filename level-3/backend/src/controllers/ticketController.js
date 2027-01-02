import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import Match from '../models/Match.js';
import TicketOrder from '../models/TicketOrder.js';
import { createTicketPdf, createReceiptPdf } from '../services/pdfService.js';
import { previewTicket, checkInTicket } from '../services/ticketVerificationService.js';

function pdfHeaders(res, filename) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
}

export async function mine(req, res, next) {
  try {
    const [tickets, total] = await Promise.all([
      Ticket.find({ user: req.user.id }).populate('match').sort({ issuedAt: -1 }),
      Ticket.countDocuments({ user: req.user.id }),
    ]);
    res.status(200).json({ success: true, data: tickets, total });
  } catch (error) { next(error); }
}

export async function getOne(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ticket ID' });
    const ticket = await Ticket.findById(req.params.id).populate('match');
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    if (ticket.user.toString() !== req.user.id.toString()) return res.status(403).json({ success: false, message: 'You cannot access this ticket' });
    res.status(200).json({ success: true, data: ticket });
  } catch (error) { next(error); }
}

export async function downloadOnePdf(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ticket ID' });
    const ticket = await Ticket.findById(req.params.id).populate('match');
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    if (ticket.user.toString() !== req.user.id.toString()) return res.status(403).json({ success: false, message: 'You cannot access this ticket' });
    const pdf = await createTicketPdf([ticket], ticket.match);
    pdfHeaders(res, `${ticket.ticketReference}.pdf`);
    res.end(pdf);
  } catch (error) { next(error); }
}

export async function downloadOrderPdf(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid order ID' });
    const order = await TicketOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Ticket order not found' });
    if (order.user.toString() !== req.user.id.toString()) return res.status(403).json({ success: false, message: 'You cannot access this order' });
    const tickets = await Ticket.find({ ticketOrder: order._id }).sort({ attendeePosition: 1 }).populate('match');
    const match = tickets[0]?.match || await Match.findById(order.match);
    const pdf = await createTicketPdf(tickets, match);
    pdfHeaders(res, `${order.orderReference}-tickets.pdf`);
    res.end(pdf);
  } catch (error) { next(error); }
}

export async function verify(req, res, next) {
  try {
    const result = await previewTicket({
      credential: req.body.credential,
      matchId: req.body.matchId,
      userId: req.user.id,
      userRole: req.user.role,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function checkIn(req, res, next) {
  try {
    const result = await checkInTicket({
      credential: req.body.credential,
      matchId: req.body.matchId,
      userId: req.user.id,
      userRole: req.user.role,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function attendance(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid match ID' });
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
    if (req.user.role !== 'ADMIN' && (!match.organizer || match.organizer.toString() !== req.user.id.toString())) {
      return res.status(403).json({ success: false, message: 'You do not manage this match' });
    }
    const [tickets, used] = await Promise.all([
      Ticket.countDocuments({ match: match._id }),
      Ticket.countDocuments({ match: match._id, ticketStatus: 'USED' }),
    ]);
    res.status(200).json({
      success: true,
      data: {
        totalIssued: tickets,
        checkedIn: used,
        remaining: Math.max(0, tickets - used),
        attendancePercentage: tickets ? Math.round((used / tickets) * 100) : 0,
      },
    });
  } catch (error) { next(error); }
}
