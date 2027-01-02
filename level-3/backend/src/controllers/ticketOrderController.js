import mongoose from 'mongoose';
import TicketOrder from '../models/TicketOrder.js';
import Match from '../models/Match.js';
import {
  getTicketAvailability,
  quoteTicketOrder,
  createTicketOrder,
  cancelTicketOrder,
  expireIfNeeded,
  expireOverdueOrders,
} from '../services/ticketOrderService.js';

export async function availability(req, res, next) {
  try {
    const data = await getTicketAvailability(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
}

export async function quote(req, res, next) {
  try {
    const data = await quoteTicketOrder(req.body);
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
}

export async function create(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.body.matchId)) return res.status(400).json({ success: false, message: 'Invalid match ID' });
    const idempotencyKey = req.get('x-idempotency-key') || req.body.idempotencyKey;
    const result = await createTicketOrder({
      userId: req.user.id,
      matchId: req.body.matchId,
      items: req.body.items,
      attendees: req.body.attendees,
      idempotencyKey,
    });
    res.status(result.reused ? 200 : 201).json({
      success: true,
      message: result.reused ? 'Existing reservation returned' : 'Tickets reserved for 10 minutes',
      data: result.order,
    });
  } catch (error) { next(error); }
}

export async function mine(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const filter = { user: req.user.id };
    if (req.query.status) filter.orderStatus = req.query.status;
    const [orders, total] = await Promise.all([
      TicketOrder.find(filter).populate('match').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      TicketOrder.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data: orders, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
}

export async function getOne(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid order ID' });
    const order = await TicketOrder.findById(req.params.id).populate('match');
    if (!order) return res.status(404).json({ success: false, message: 'Ticket order not found' });
    if (order.user.toString() !== req.user.id.toString() && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'You cannot access this ticket order' });
    }
    const refreshed = await expireIfNeeded(order);
    res.status(200).json({ success: true, data: refreshed });
  } catch (error) { next(error); }
}

export async function cancel(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid order ID' });
    const order = await cancelTicketOrder({ orderId: req.params.id, userId: req.user.id });
    res.status(200).json({ success: true, message: 'Ticket reservation cancelled', data: order });
  } catch (error) { next(error); }
}

export async function status(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid order ID' });
    const order = await TicketOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Ticket order not found' });
    if (order.user.toString() !== req.user.id.toString() && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'You cannot access this ticket order' });
    }
    const refreshed = await expireIfNeeded(order);
    res.status(200).json({
      success: true,
      data: {
        orderStatus: refreshed.orderStatus,
        paymentStatus: refreshed.paymentStatus,
        reservationExpiresAt: refreshed.reservationExpiresAt,
        serverTime: new Date(),
      },
    });
  } catch (error) { next(error); }
}

export async function organizerList(req, res, next) {
  try {
    const matches = await Match.find({ organizer: req.user.id }).select('_id');
    const matchIds = matches.map((match) => match._id);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const filter = { match: { $in: matchIds } };
    if (req.query.status) filter.orderStatus = req.query.status;
    const [orders, total] = await Promise.all([
      TicketOrder.find(filter).populate('match').populate('user', 'firstName lastName email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      TicketOrder.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data: orders, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
}

export async function organizerGetOrder(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid order ID' });
    const order = await TicketOrder.findById(req.params.id).populate('match').populate('user', 'firstName lastName email');
    if (!order) return res.status(404).json({ success: false, message: 'Ticket order not found' });
    const match = order.match;
    if (req.user.role !== 'ADMIN' && (!match?.organizer || match.organizer.toString() !== req.user.id.toString())) {
      return res.status(403).json({ success: false, message: 'You do not manage this match' });
    }
    const safeUser = order.user ? { firstName: order.user.firstName, lastName: order.user.lastName, email: order.user.email } : null;
    res.status(200).json({ success: true, data: { ...order.toObject(), user: safeUser } });
  } catch (error) { next(error); }
}

export async function organizerMatchInventory(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid match ID' });
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
    if (req.user.role !== 'ADMIN' && (!match.organizer || match.organizer.toString() !== req.user.id.toString())) {
      return res.status(403).json({ success: false, message: 'You do not manage this match' });
    }
    const totals = (match.ticketCategories || []).reduce((sum, category) => ({
      totalQuantity: sum.totalQuantity + category.totalQuantity,
      availableQuantity: sum.availableQuantity + category.availableQuantity,
      reservedQuantity: sum.reservedQuantity + category.reservedQuantity,
      soldQuantity: sum.soldQuantity + category.soldQuantity,
    }), { totalQuantity: 0, availableQuantity: 0, reservedQuantity: 0, soldQuantity: 0 });
    res.status(200).json({ success: true, data: { totals, ticketCategories: match.ticketCategories, ticketSales: match.ticketSales } });
  } catch (error) { next(error); }
}

export async function organizerTicketSettings(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid match ID' });
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
    if (req.user.role !== 'ADMIN' && (!match.organizer || match.organizer.toString() !== req.user.id.toString())) {
      return res.status(403).json({ success: false, message: 'You do not manage this match' });
    }
    if (req.body.ticketSales) {
      const nextSales = { ...match.ticketSales?.toObject?.(), ...req.body.ticketSales };
      const openAt = nextSales.salesOpenAt ? new Date(nextSales.salesOpenAt) : null;
      const closeAt = nextSales.salesCloseAt ? new Date(nextSales.salesCloseAt) : null;
      if (openAt && closeAt && openAt > closeAt) {
        return res.status(400).json({ success: false, message: 'Ticket sales opening date cannot follow the closing date' });
      }
      if (closeAt && closeAt > match.kickoffAt) {
        return res.status(400).json({ success: false, message: 'Ticket sales must close no later than kickoff' });
      }
      match.ticketSales = nextSales;
    }
    if (Array.isArray(req.body.ticketCategories)) {
      const nextCategories = req.body.ticketCategories.map((category) => {
        const existing = match.ticketCategories.id(category._id);
        return {
          ...category,
          reservedQuantity: existing?.reservedQuantity ?? category.reservedQuantity ?? 0,
          soldQuantity: existing?.soldQuantity ?? category.soldQuantity ?? 0,
          availableQuantity: category.availableQuantity ?? existing?.availableQuantity ?? category.totalQuantity,
        };
      });
      for (const category of nextCategories) {
        if (category.availableQuantity + category.reservedQuantity + category.soldQuantity !== category.totalQuantity) {
          return res.status(400).json({ success: false, message: `Inventory totals must match for ${category.name}` });
        }
        if (category.reservedQuantity + category.soldQuantity > category.totalQuantity) {
          return res.status(400).json({ success: false, message: `Capacity cannot be below reserved or sold inventory for ${category.name}` });
        }
      }
      match.ticketCategories = nextCategories;
    }
    await match.save();
    res.status(200).json({ success: true, message: 'Ticket settings updated', data: { ticketSales: match.ticketSales, ticketCategories: match.ticketCategories } });
  } catch (error) { next(error); }
}

export { expireOverdueOrders };
