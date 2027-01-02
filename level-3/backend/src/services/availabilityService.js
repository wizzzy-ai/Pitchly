import Pitch from '../models/Pitch.js';
import Booking from '../models/Booking.js';

const TIMEZONE = 'Africa/Lagos';

function lagosDate(dateString, timeString) {
  return new Date(`${dateString}T${timeString}:00+01:00`);
}

function minutes(time) {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
}

function timeFromMinutes(total) {
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export async function getAvailability(pitchId, dateString) {
  const pitch = await Pitch.findById(pitchId);
  if (!pitch) return { kind: 'not-found' };

  const schedule = pitch.schedule || {};
  const now = new Date();
  const requestedDate = new Date(`${dateString}T12:00:00+01:00`);
  if (Number.isNaN(requestedDate.getTime())) return { kind: 'invalid-date' };
  if (requestedDate < new Date(`${now.toISOString().slice(0, 10)}T00:00:00+01:00`)) {
    return { kind: 'past-date' };
  }

  const latest = new Date(now);
  latest.setDate(latest.getDate() + (schedule.advanceBookingDays ?? 30));
  if (requestedDate > latest) return { kind: 'outside-window', latestDate: latest.toISOString().slice(0, 10) };

  const day = requestedDate.getDay();
  if (!(schedule.operatingDays || [0,1,2,3,4,5,6]).includes(day)) return { kind: 'closed-day', pitch, date: dateString, timezone: TIMEZONE, slots: [] };
  const interval = schedule.bookingIntervalMinutes || 60;
  const open = schedule.openingTime || '08:00';
  const close = schedule.closingTime || '22:00';
  const startOfDay = lagosDate(dateString, open);
  const endOfDay = lagosDate(dateString, close);

  const bookings = await Booking.find({
    pitch: pitch._id,
    bookingStatus: { $in: ['CONFIRMED', 'COMPLETED'] },
    startTime: { $lt: endOfDay },
    endTime: { $gt: startOfDay },
  }).select('startTime endTime');

  const blocked = (pitch.blockedPeriods || []).filter((block) =>
    block.startTime < endOfDay && block.endTime > startOfDay);

  const slots = [];
  for (let cursor = minutes(open); cursor + interval <= minutes(close); cursor += interval) {
    const start = lagosDate(dateString, timeFromMinutes(cursor));
    const end = lagosDate(dateString, timeFromMinutes(cursor + interval));
    let status = 'available';
    if (start <= now) status = 'past';
    else if (!pitch.isActive && pitch.isActive !== undefined) status = 'unavailable';
    else if (!pitch.isAvailable) status = 'unavailable';
    else if (blocked.some((block) => start < block.endTime && end > block.startTime)) status = 'blocked';
    else if (bookings.some((booking) => start < booking.endTime && end > booking.startTime)) status = 'booked';
    slots.push({ start: timeFromMinutes(cursor), end: timeFromMinutes(cursor + interval), status });
  }

  return {
    kind: 'ok',
    pitch,
    date: dateString,
    timezone: TIMEZONE,
    intervalMinutes: interval,
    minimumDurationMinutes: schedule.minimumDurationMinutes || 60,
    maximumDurationMinutes: schedule.maximumDurationMinutes || 180,
    slots,
  };
}

export function lagosStart(dateString, timeString) {
  return lagosDate(dateString, timeString);
}
