import mongoose from 'mongoose';
import Match from '../models/Match.js';
import TicketOrder from '../models/TicketOrder.js';
import { createTicketOrderReference } from '../utils/ticketOrderReference.js';

const RESERVATION_MS = 10 * 60 * 1000;

function badRequest(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function ticketMoney(value) {
  return Math.max(0, Math.round(Number(value) * 100));
}

export async function expireIfNeeded(order) {
  if (
    order.orderStatus === 'PENDING_PAYMENT'
    && order.reservationExpiresAt
    && order.reservationExpiresAt <= new Date()
  ) {
    await expireOrder(order._id);
  }
  return TicketOrder.findById(order._id).populate('match');
}

export async function getTicketAvailability(matchId) {
  if (!mongoose.isValidObjectId(matchId)) throw badRequest('Invalid match ID');
  const match = await Match.findById(matchId).populate('homeTeam awayTeam');
  if (!match) throw Object.assign(new Error('Match not found'), { statusCode: 404 });

  const now = new Date();
  const sales = match.ticketSales || {};
  const salesOpen = sales.salesOpenAt ? sales.salesOpenAt <= now : true;
  const salesClose = sales.salesCloseAt ? sales.salesCloseAt >= now : true;
  const saleAllowed =
    match.status === 'upcoming'
    && match.kickoffAt > now
    && !sales.salesPaused
    && salesOpen
    && salesClose;

  const categories = (match.ticketCategories || []).map((category) => ({
    id: category._id,
    name: category.name,
    description: category.description || '',
    benefits: category.benefits || [],
    priceMinor: ticketMoney(category.price),
    price: category.price,
    totalQuantity: category.totalQuantity,
    availableQuantity: category.availableQuantity,
    reservedQuantity: category.reservedQuantity,
    soldQuantity: category.soldQuantity,
    maxPerOrder: Math.min(category.maxPerOrder || 6, sales.maximumTicketsPerOrder || 6),
    isActive: category.isActive !== false,
  }));

  return {
    matchId: match._id,
    kickoffAt: match.kickoffAt,
    timezone: 'Africa/Lagos',
    salesAllowed: saleAllowed,
    salesPaused: Boolean(sales.salesPaused),
    maximumTicketsPerOrder: sales.maximumTicketsPerOrder || 6,
    salesOpenAt: sales.salesOpenAt,
    salesCloseAt: sales.salesCloseAt,
    categories,
  };
}

export async function quoteTicketOrder({ matchId, items }) {
  const availability = await getTicketAvailability(matchId);
  if (!availability.salesAllowed) throw badRequest('Ticket sales are currently unavailable', 409);
  if (!Array.isArray(items) || items.length === 0) throw badRequest('At least one ticket category is required');

  const requested = new Map();
  for (const item of items) {
    if (!item.ticketCategoryId || !mongoose.isValidObjectId(item.ticketCategoryId)) {
      throw badRequest('Invalid ticket category');
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw badRequest('Ticket quantities must be positive whole numbers');
    }
    const key = item.ticketCategoryId.toString();
    requested.set(key, (requested.get(key) || 0) + item.quantity);
  }

  let totalTickets = 0;
  const itemQuotes = [];
  for (const [categoryId, quantity] of requested.entries()) {
    const category = availability.categories.find((entry) => entry.id.toString() === categoryId);
    if (!category || !category.isActive) throw badRequest('A selected ticket category is unavailable');
    if (quantity > category.availableQuantity) throw badRequest('There is not enough inventory in this ticket category', 409);
    if (quantity > category.maxPerOrder) throw badRequest(`Maximum ${category.maxPerOrder} tickets allowed for ${category.name}`);
    totalTickets += quantity;
    itemQuotes.push({
      ticketCategoryId: category.id,
      categoryName: category.name,
      quantity,
      unitPriceMinor: category.priceMinor,
      subtotalMinor: category.priceMinor * quantity,
    });
  }
  if (totalTickets > availability.maximumTicketsPerOrder) {
    throw badRequest(`Maximum ${availability.maximumTicketsPerOrder} tickets allowed per order`);
  }
  const subtotalMinor = itemQuotes.reduce((sum, item) => sum + item.subtotalMinor, 0);
  return {
    matchId,
    totalTickets,
    subtotalMinor,
    serviceFeeMinor: 0,
    totalAmountMinor: subtotalMinor,
    currency: 'NGN',
    items: itemQuotes,
  };
}

export async function createTicketOrder({ userId, matchId, items, attendees, idempotencyKey }) {
  if (idempotencyKey) {
    const existing = await TicketOrder.findOne({ idempotencyKey, user: userId });
    if (existing) return { order: await expireIfNeeded(existing), reused: true };
  }

  const quote = await quoteTicketOrder({ matchId, items });
  if (!Array.isArray(attendees) || attendees.length !== quote.totalTickets) {
    throw badRequest(`Attendee information is required for ${quote.totalTickets} tickets`);
  }
  for (const attendee of attendees) {
    if (!attendee.firstName?.trim() || !attendee.lastName?.trim()) {
      throw badRequest('Every ticket requires a first name and last name');
    }
  }

  const match = await Match.findById(matchId).populate('homeTeam awayTeam');
  if (!match) throw Object.assign(new Error('Match not found'), { statusCode: 404 });
  const normalizedAttendees = attendees.map((attendee) => ({
    firstName: attendee.firstName.trim(),
    lastName: attendee.lastName.trim(),
    email: attendee.email?.trim() || undefined,
    ticketCategoryId: attendee.ticketCategoryId,
    ticketCategoryName: attendee.ticketCategoryName,
  }));
  const validCategoryIds = new Set(quote.items.map((item) => item.ticketCategoryId.toString()));
  for (const attendee of normalizedAttendees) {
    if (!attendee.ticketCategoryId || !validCategoryIds.has(attendee.ticketCategoryId.toString())) {
      throw badRequest('Attendee ticket category is invalid');
    }
    const item = quote.items.find((entry) => entry.ticketCategoryId.toString() === attendee.ticketCategoryId.toString());
    if (!item || attendee.ticketCategoryName !== item.categoryName) {
      throw badRequest('Attendee ticket category does not match the order');
    }
  }
  for (const item of quote.items) {
    const attendeeCount = normalizedAttendees.filter(
      (attendee) => attendee.ticketCategoryId.toString() === item.ticketCategoryId.toString(),
    ).length;
    if (attendeeCount !== item.quantity) {
      throw badRequest(`Attendee count must match ${item.quantity} tickets for ${item.categoryName}`);
    }
  }

  const session = await mongoose.startSession();
  try {
    let created;
    await session.withTransaction(async () => {
      for (const item of quote.items) {
        const categoryId = item.ticketCategoryId;
        const updated = await Match.findOneAndUpdate(
          {
            _id: match._id,
            ticketCategories: {
              $elemMatch: {
                _id: categoryId,
                isActive: true,
                availableQuantity: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: {
              'ticketCategories.$[category].availableQuantity': -item.quantity,
              'ticketCategories.$[category].reservedQuantity': item.quantity,
            },
          },
          { arrayFilters: [{ 'category._id': categoryId }], session, new: true },
        );
        if (!updated) throw badRequest('Ticket inventory changed before checkout', 409);
      }

      let orderReference;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        orderReference = createTicketOrderReference();
        try {
          const [order] = await TicketOrder.create([{
            orderReference,
            idempotencyKey,
            user: userId,
            match: match._id,
            organizer: match.organizer,
            matchSnapshot: {
              homeTeam: match.homeTeam?.name,
              awayTeam: match.awayTeam?.name,
              competition: match.competition,
              stadium: match.stadium,
              location: match.location,
              kickoffAt: match.kickoffAt,
            },
            items: quote.items,
            attendees: normalizedAttendees,
            totalTickets: quote.totalTickets,
            subtotalMinor: quote.subtotalMinor,
            serviceFeeMinor: 0,
            totalAmountMinor: quote.totalAmountMinor,
            currency: 'NGN',
            orderStatus: 'PENDING_PAYMENT',
            paymentStatus: 'UNPAID',
            reservationExpiresAt: new Date(Date.now() + RESERVATION_MS),
          }], { session });
          created = order;
          break;
        } catch (error) {
          if (error.code !== 11000 || attempt === 4) throw error;
        }
      }
    });
    return { order: await TicketOrder.findById(created._id).populate('match'), reused: false };
  } finally {
    await session.endSession();
  }
}

export async function expireOrder(orderId) {
  const session = await mongoose.startSession();
  try {
    let expired;
    await session.withTransaction(async () => {
      const order = await TicketOrder.findOne({
        _id: orderId,
        orderStatus: 'PENDING_PAYMENT',
        reservationExpiresAt: { $lte: new Date() },
      }).session(session);
      if (!order) return;
      const match = await Match.findById(order.match).session(session);
      if (match) {
        for (const item of order.items) {
          await Match.updateOne(
            { _id: match._id, 'ticketCategories._id': item.ticketCategoryId },
            { $inc: {
              'ticketCategories.$.reservedQuantity': -item.quantity,
              'ticketCategories.$.availableQuantity': item.quantity,
            } },
            { session },
          );
        }
      }
      order.orderStatus = 'EXPIRED';
      await order.save({ session });
      expired = order;
    });
    return expired;
  } finally {
    await session.endSession();
  }
}

export async function expireOverdueOrders() {
  const overdue = await TicketOrder.find({
    orderStatus: 'PENDING_PAYMENT',
    reservationExpiresAt: { $lte: new Date() },
  }).select('_id');
  for (const order of overdue) await expireOrder(order._id);
  return overdue.length;
}

export async function cancelTicketOrder({ orderId, userId, reason }) {
  const existingBeforeCancel = await TicketOrder.findOne({ _id: orderId, user: userId });
  if (existingBeforeCancel?.reservationExpiresAt <= new Date()) {
    await expireOrder(orderId);
  }
  const session = await mongoose.startSession();
  try {
    let cancelled;
    await session.withTransaction(async () => {
      const order = await TicketOrder.findOne({
        _id: orderId,
        user: userId,
        orderStatus: 'PENDING_PAYMENT',
      }).session(session);
      if (!order) {
        const existing = await TicketOrder.findById(orderId).session(session);
        if (!existing) throw Object.assign(new Error('Ticket order not found'), { statusCode: 404 });
        throw badRequest(existing.orderStatus === 'PENDING_PAYMENT'
          ? 'This reservation is no longer owned by this account'
          : 'This reservation cannot be cancelled');
      }
      const match = await Match.findById(order.match).session(session);
      if (match) {
        for (const item of order.items) {
          await Match.updateOne(
            { _id: match._id, 'ticketCategories._id': item.ticketCategoryId },
            { $inc: {
              'ticketCategories.$.reservedQuantity': -item.quantity,
              'ticketCategories.$.availableQuantity': item.quantity,
            } },
            { session },
          );
        }
      }
      order.orderStatus = 'CANCELLED';
      order.cancelledAt = new Date();
      await order.save({ session });
      cancelled = order;
    });
    return await TicketOrder.findById(cancelled._id).populate('match');
  } finally {
    await session.endSession();
  }
}
