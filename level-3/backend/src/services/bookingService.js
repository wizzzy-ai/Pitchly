import mongoose from 'mongoose';
import Pitch from '../models/Pitch.js';
import Booking from '../models/Booking.js';
import ReservationSlot from '../models/ReservationSlot.js';
import { createBookingReference } from '../utils/bookingReference.js';
import { getAvailability, lagosStart } from './availabilityService.js';

const activeStatuses = ['PENDING_PAYMENT', 'CONFIRMED', 'COMPLETED'];

function conflict(message) {
  const error = new Error(message);
  error.statusCode = 409;
  return error;
}

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function timeMinutes(value) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export async function quoteBooking(payload) {
  const pitch = await Pitch.findById(payload.pitchId);
  if (!pitch) throw Object.assign(new Error('Pitch not found'), { statusCode: 404 });
  if (!pitch.isAvailable) throw Object.assign(new Error('Pitch is unavailable'), { statusCode: 400 });

  const schedule = pitch.schedule || {};
  const duration = Number(payload.durationMinutes);
  const minimum = schedule.minimumDurationMinutes || 60;
  const maximum = schedule.maximumDurationMinutes || 180;
  if (!Number.isInteger(duration) || duration < minimum || duration > maximum || duration % (schedule.bookingIntervalMinutes || 60) !== 0) {
    throw badRequest(`Duration must be between ${minimum} and ${maximum} minutes and align to the pitch interval`);
  }
  if (!Number.isInteger(payload.numberOfPlayers) || payload.numberOfPlayers < 1 || payload.numberOfPlayers > pitch.capacity) {
    throw badRequest(`Number of players must be between 1 and ${pitch.capacity}`);
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(payload.startTime || '')) throw badRequest('Invalid start time');

  const availability = await getAvailability(pitch._id, payload.date);
  if (availability.kind !== 'ok') throw badRequest('The selected date is unavailable');
  const interval = schedule.bookingIntervalMinutes || 60;
  const slotCount = duration / interval;
  const startIndex = availability.slots.findIndex((slot) => slot.start === payload.startTime);
  if (startIndex < 0) throw badRequest('The selected start time is not available');
  const selectedSlots = availability.slots.slice(startIndex, startIndex + slotCount);
  if (selectedSlots.length !== slotCount || selectedSlots.some((slot) => slot.status !== 'available')) {
    throw conflict('The selected time period is no longer available');
  }

  const hourlyRateMinor = Math.round(pitch.pricePerHour * 100);
  const subtotalMinor = Math.round(hourlyRateMinor * duration / 60);
  return {
    pitchId: pitch._id,
    pitchName: pitch.name,
    date: payload.date,
    startTime: payload.startTime,
    endTime: timeFromMinutes(timeMinutes(payload.startTime) + duration),
    durationMinutes: duration,
    numberOfPlayers: payload.numberOfPlayers,
    hourlyRateMinor,
    subtotalMinor,
    serviceFeeMinor: 0,
    totalAmountMinor: subtotalMinor,
    currency: 'NGN',
  };
}

function timeFromMinutes(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export async function createBooking({ userId, payload, idempotencyKey, hold = false, holdExpiresAt }) {
  if (idempotencyKey) {
    const existing = await Booking.findOne({ idempotencyKey, user: userId });
    if (existing) return { booking: existing, reused: true };
  }

  const quote = await quoteBooking(payload);
  const startTime = lagosStart(payload.date, payload.startTime);
  const endTime = lagosStart(payload.date, quote.endTime);
  const pitch = await Pitch.findById(payload.pitchId);
  const interval = pitch.schedule?.bookingIntervalMinutes || 60;
  const slots = [];
  for (let cursor = startTime.getTime(); cursor < endTime.getTime(); cursor += interval * 60 * 1000) {
    slots.push(new Date(cursor));
  }

  const mongoSession = await mongoose.startSession();
  try {
    let created;
    await mongoSession.withTransaction(async () => {
      const overlapping = await Booking.findOne({
        pitch: pitch._id,
        bookingStatus: { $in: activeStatuses },
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      }).session(mongoSession);
      if (overlapping) throw conflict('The selected time period is no longer available');

      const slotDocs = [];
      for (const slotStart of slots) {
        try {
          const [slot] = await ReservationSlot.create([{
            pitch: pitch._id,
            slotStart,
            booking: new mongoose.Types.ObjectId(),
          }], { session: mongoSession });
          slotDocs.push(slot);
        } catch (error) {
          if (error.code === 11000) throw conflict('The selected time period is no longer available');
          throw error;
        }
      }

      let reference;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        reference = createBookingReference();
        try {
          const [booking] = await Booking.create([{
            bookingReference: reference,
            idempotencyKey,
            user: userId,
            pitch: pitch._id,
            pitchOwner: pitch.owner,
            startTime,
            endTime,
            durationMinutes: quote.durationMinutes,
            numberOfPlayers: quote.numberOfPlayers,
            hourlyRateMinor: quote.hourlyRateMinor,
            subtotalMinor: quote.subtotalMinor,
            serviceFeeMinor: 0,
            totalAmountMinor: quote.totalAmountMinor,
            currency: 'NGN',
            bookingStatus: hold ? 'PENDING_PAYMENT' : 'CONFIRMED',
            paymentStatus: hold ? 'PENDING' : 'NOT_REQUIRED',
            reservationExpiresAt: hold ? holdExpiresAt : undefined,
            customerNotes: payload.customerNotes,
          }], { session: mongoSession });
          created = booking;
          break;
        } catch (error) {
          if (error.code !== 11000 || attempt === 4) throw error;
        }
      }
      await ReservationSlot.updateMany(
        { _id: { $in: slotDocs.map((slot) => slot._id) } },
        { $set: { booking: created._id } },
        { session: mongoSession },
      );
    });
    return { booking: created, reused: false };
  } finally {
    await mongoSession.endSession();
  }
}

export async function cancelBooking({ bookingId, userId, userRole, reason, ownerOnly = false }) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw Object.assign(new Error('Booking not found'), { statusCode: 404 });
  if (ownerOnly) {
    const pitch = await Pitch.findById(booking.pitch);
    const isAdmin = userRole === 'ADMIN';
    if (!isAdmin && (!pitch?.owner || pitch.owner.toString() !== userId.toString())) {
      throw Object.assign(new Error('You do not manage this booking'), { statusCode: 403 });
    }
  } else if (booking.user.toString() !== userId.toString()) {
    throw Object.assign(new Error('You cannot access this booking'), { statusCode: 403 });
  }
  if (!['CONFIRMED', 'PENDING_PAYMENT'].includes(booking.bookingStatus)) throw badRequest('Only active bookings can be cancelled');
  if (!ownerOnly && booking.bookingStatus === 'CONFIRMED') {
    const twoHoursBefore = new Date(booking.startTime.getTime() - 2 * 60 * 60 * 1000);
    if (new Date() > twoHoursBefore) throw badRequest('This booking can no longer be cancelled');
  } else if (ownerOnly && !reason?.trim()) {
    throw badRequest('A cancellation reason is required');
  }

  const mongoSession = await mongoose.startSession();
  try {
    await mongoSession.withTransaction(async () => {
      booking.bookingStatus = 'CANCELLED';
      booking.cancellationReason = reason?.trim();
      booking.cancelledBy = userId;
      booking.cancelledAt = new Date();
      await booking.save({ session: mongoSession });
      await ReservationSlot.deleteMany({ booking: booking._id }, { session: mongoSession });
    });
  } finally {
    await mongoSession.endSession();
  }
  return booking;
}

export async function expirePendingBookingHolds() {
  const now = new Date();
  const bookings = await Booking.find({
    bookingStatus: 'PENDING_PAYMENT',
    reservationExpiresAt: { $lte: now },
  }).select('_id');
  for (const booking of bookings) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const held = await Booking.findOne({
          _id: booking._id,
          bookingStatus: 'PENDING_PAYMENT',
          reservationExpiresAt: { $lte: new Date() },
        }).session(session);
        if (!held) return;
        held.bookingStatus = 'CANCELLED';
        held.cancellationReason = 'Payment reservation expired';
        held.cancelledAt = new Date();
        await held.save({ session });
        await ReservationSlot.deleteMany({ booking: held._id }, { session });
      });
    } finally {
      await session.endSession();
    }
  }
  return bookings.length;
}
