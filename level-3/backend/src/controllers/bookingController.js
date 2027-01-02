import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Pitch from '../models/Pitch.js';
import { getAvailability as loadAvailability } from '../services/availabilityService.js';
import { quoteBooking, createBooking, cancelBooking } from '../services/bookingService.js';

const serializeBooking = (booking) => booking?.toObject ? booking.toObject() : booking;

export async function getAvailability(req, res, next) {
  try {
    if (!req.params.id || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid pitch ID' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date || '')) return res.status(400).json({ success: false, message: 'date must use YYYY-MM-DD format' });
    const result = await loadAvailability(req.params.id, req.query.date);
    if (result.kind === 'not-found') return res.status(404).json({ success: false, message: 'Pitch not found' });
    if (result.kind === 'past-date') return res.status(400).json({ success: false, message: 'Past dates cannot be booked' });
    if (result.kind === 'outside-window') return res.status(400).json({ success: false, message: 'Date is outside the booking window', data: { latestDate: result.latestDate } });
    res.status(200).json({
      success: true,
      data: {
        date: result.date,
        timezone: result.timezone,
        intervalMinutes: result.intervalMinutes,
        minimumDurationMinutes: result.minimumDurationMinutes,
        maximumDurationMinutes: result.maximumDurationMinutes,
        slots: result.slots,
      },
    });
  } catch (error) { next(error); }
}

export async function getQuote(req, res, next) {
  try {
    const quote = await quoteBooking(req.body);
    res.status(200).json({ success: true, data: quote });
  } catch (error) { next(error); }
}

export async function create(req, res, next) {
  try {
    if (!req.body.pitchId || !mongoose.isValidObjectId(req.body.pitchId)) return res.status(400).json({ success: false, message: 'Invalid pitch ID' });
    const idempotencyKey = req.get('x-idempotency-key') || req.body.idempotencyKey;
    const hold = req.body.paymentRequired !== false;
    const holdExpiresAt = hold ? new Date(Date.now() + 10 * 60 * 1000) : undefined;
    const result = await createBooking({ userId: req.user.id, payload: req.body, idempotencyKey, hold, holdExpiresAt });
    await Booking.populate(result.booking, [{ path: 'pitch' }, { path: 'user', select: 'firstName lastName email' }]);
    res.status(result.reused ? 200 : 201).json({ success: true, message: result.reused ? 'Existing reservation returned' : 'Reservation confirmed', data: serializeBooking(result.booking) });
  } catch (error) { next(error); }
}

export async function mine(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const filter = { user: req.user.id };
    if (req.query.status) filter.bookingStatus = req.query.status;
    if (req.query.from || req.query.to) {
      filter.startTime = {};
      if (req.query.from) filter.startTime.$gte = new Date(`${req.query.from}T00:00:00+01:00`);
      if (req.query.to) filter.startTime.$lte = new Date(`${req.query.to}T23:59:59+01:00`);
    }
    if (req.query.search) {
      const pitches = await Pitch.find({ name: { $regex: req.query.search, $options: 'i' } }).select('_id');
      filter.pitch = { $in: pitches.map((pitch) => pitch._id) };
    }
    const [data, total] = await Promise.all([
      Booking.find(filter).populate('pitch').sort({ startTime: -1 }).skip((page - 1) * limit).limit(limit),
      Booking.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
}

async function getAuthorizedBooking(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return { error: { status: 400, message: 'Invalid booking ID' } };
  const booking = await Booking.findById(req.params.id).populate('pitch').populate('user', 'firstName lastName email');
  if (!booking) return { error: { status: 404, message: 'Booking not found' } };
  if (req.ownerScope) {
    const isAdmin = req.user.role === 'ADMIN';
    if (!isAdmin && (!booking.pitchOwner || booking.pitchOwner.toString() !== req.user.id.toString())) return { error: { status: 403, message: 'You do not manage this booking' } };
  } else if (booking.user._id.toString() !== req.user.id.toString() && req.user.role !== 'ADMIN') {
    return { error: { status: 403, message: 'You cannot access this booking' } };
  }
  return booking;
}

export async function getMineById(req, res, next) {
  try {
    const booking = await getAuthorizedBooking(req, res, next);
    if (booking?.error) return res.status(booking.error.status).json({ success: false, message: booking.error.message });
    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
}

export async function cancelMine(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    const booking = await cancelBooking({ bookingId: req.params.id, userId: req.user.id, userRole: req.user.role, reason: req.body.cancellationReason });
    await Booking.populate(booking, 'pitch');
    res.status(200).json({ success: true, message: 'Reservation cancelled', data: booking });
  } catch (error) { next(error); }
}

export async function ownerList(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const ownedPitches = await Pitch.find({ owner: req.user.id }).select('_id');
    const filter = { pitch: { $in: ownedPitches.map((pitch) => pitch._id) } };
    if (req.query.status) filter.bookingStatus = req.query.status;
    const [data, total] = await Promise.all([
      Booking.find(filter).populate('pitch').populate('user', 'firstName lastName email').sort({ startTime: -1 }).skip((page - 1) * limit).limit(limit),
      Booking.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
}

export async function ownerGet(req, res, next) {
  try {
    req.ownerScope = true;
    const booking = await getAuthorizedBooking(req, res, next);
    if (booking?.error) return res.status(booking.error.status).json({ success: false, message: booking.error.message });
    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
}

export async function ownerCancel(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    const booking = await cancelBooking({ bookingId: req.params.id, userId: req.user.id, userRole: req.user.role, reason: req.body.reason, ownerOnly: true });
    await Booking.populate(booking, 'pitch');
    res.status(200).json({ success: true, message: 'Reservation cancelled', data: booking });
  } catch (error) { next(error); }
}

export async function ownerTransition(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    const booking = await Booking.findById(req.params.id).populate('pitch');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (req.user.role !== 'ADMIN' && (!booking.pitch?.owner || booking.pitch.owner.toString() !== req.user.id.toString())) return res.status(403).json({ success: false, message: 'You do not manage this booking' });
    const target = req.transition;
    if (target === 'COMPLETED' && booking.bookingStatus !== 'CONFIRMED') return res.status(400).json({ success: false, message: 'Only confirmed bookings can be completed' });
    if (target === 'NO_SHOW' && booking.bookingStatus !== 'CONFIRMED') return res.status(400).json({ success: false, message: 'Only confirmed bookings can be marked no-show' });
    if (target === 'COMPLETED' && new Date() < booking.endTime) return res.status(400).json({ success: false, message: 'The reservation has not ended yet' });
    booking.bookingStatus = target;
    if (target === 'COMPLETED') booking.completedAt = new Date();
    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
}
