import { matchService } from '../services/matchService.js';
import Match from '../models/Match.js';
import TicketOrder from '../models/TicketOrder.js';
export const listMatches = async (req, res, next) => {
  try {
  const { data, pagination } = await matchService.list(req.filters);
  res.status(200).json({ success: true, message: 'Matches retrieved successfully', data, pagination });
  } catch (error) { next(error); }
};
export const getMatch = async (req, res, next) => {
  try {
  const match = await matchService.getById(req.params.id);
  if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
  res.status(200).json({ success: true, message: 'Match retrieved successfully', data: match });
  } catch (error) { next(error); }
};
export const createMatch = async (req, res, next) => {
  try {
  if (!['EVENT_ORGANIZER', 'ADMIN'].includes(req.user.role)) return res.status(403).json({ success: false, message: 'Only event organizers or administrators can create matches' });
  const kickoffAt = req.body.kickoffAt || new Date(`${req.body.matchDate}T${req.body.kickoffTime}:00+01:00`);
  const ticketCategories = (req.body.ticketCategories || []).map((category) => ({
    ...category,
    reservedQuantity: category.reservedQuantity ?? 0,
    soldQuantity: category.soldQuantity ?? 0,
    availableQuantity: category.availableQuantity ?? category.totalQuantity,
    maxPerOrder: category.maxPerOrder ?? 6,
    isActive: category.isActive !== false,
  }));
  const match = await matchService.create({ ...req.body, kickoffAt, ticketCategories, organizer: req.user.role === 'ADMIN' ? req.body.organizer : req.user.id });
  res.status(201).json({ success: true, message: 'Match created successfully', data: match });
  } catch (error) { next(error); }
};
export const updateMatch = async (req, res, next) => {
  try {
  const existing = await Match.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Match not found' });
  if (req.user.role !== 'ADMIN' && (!existing.organizer || existing.organizer.toString() !== req.user.id.toString())) {
    return res.status(403).json({ success: false, message: 'You do not manage this match' });
  }
  const payload = { ...req.body };
  if (req.body.matchDate && req.body.kickoffTime) payload.kickoffAt = new Date(`${req.body.matchDate}T${req.body.kickoffTime}:00+01:00`);
  const result = await matchService.update(req.params.id, payload);
  if (result && result.error) return res.status(400).json({ success: false, message: result.error });
  if (!result) return res.status(404).json({ success: false, message: 'Match not found' });
  if (payload.status === 'cancelled') {
    const match = await Match.findById(req.params.id);
    if (match) {
      const pendingOrders = await TicketOrder.find({ match: match._id, orderStatus: 'PENDING_PAYMENT' });
      for (const order of pendingOrders) {
        for (const item of order.items) {
          await Match.updateOne(
            { _id: match._id, 'ticketCategories._id': item.ticketCategoryId },
            { $inc: {
              'ticketCategories.$.reservedQuantity': -item.quantity,
              'ticketCategories.$.availableQuantity': item.quantity,
            } },
          );
        }
        order.orderStatus = 'CANCELLED';
        order.cancelledAt = new Date();
        await order.save();
      }
    }
  }
  res.status(200).json({ success: true, message: 'Match updated successfully', data: result });
  } catch (error) { next(error); }
};
export const deleteMatch = async (req, res, next) => {
  try {
  const existing = await Match.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Match not found' });
  if (req.user.role !== 'ADMIN' && (!existing.organizer || existing.organizer.toString() !== req.user.id.toString())) {
    return res.status(403).json({ success: false, message: 'You do not manage this match' });
  }
  const removed = await matchService.remove(req.params.id);
  if (!removed) return res.status(404).json({ success: false, message: 'Match not found' });
  res.status(200).json({ success: true, message: 'Match deleted successfully' });
  } catch (error) { next(error); }
};
