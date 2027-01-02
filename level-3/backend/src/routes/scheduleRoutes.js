import { Router } from 'express';
import mongoose from 'mongoose';
import Pitch from '../models/Pitch.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getAvailability } from '../services/availabilityService.js';

const router = Router();

async function requireOwner(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid pitch ID' });
  const pitch = await Pitch.findById(req.params.id);
  if (!pitch) return res.status(404).json({ success: false, message: 'Pitch not found' });
  if (req.user.role !== 'ADMIN' && (!pitch.owner || pitch.owner.toString() !== req.user.id.toString())) {
    return res.status(403).json({ success: false, message: 'You do not manage this pitch' });
  }
  req.pitch = pitch;
  next();
}

router.get('/:id/availability', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid pitch ID' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date || '')) return res.status(400).json({ success: false, message: 'date must use YYYY-MM-DD format' });
    const result = await getAvailability(req.params.id, req.query.date);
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
});

router.get('/:id/schedule', requireAuth, requireOwner, (req, res) => {
  res.status(200).json({ success: true, data: { schedule: req.pitch.schedule, blockedPeriods: req.pitch.blockedPeriods } });
});

router.patch('/:id/schedule', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const allowed = ['timezone', 'openingTime', 'closingTime', 'bookingIntervalMinutes', 'minimumDurationMinutes', 'maximumDurationMinutes', 'advanceBookingDays', 'operatingDays', 'weeklyHours'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) req.pitch.schedule[key] = req.body[key];
    }
    await req.pitch.save();
    res.status(200).json({ success: true, message: 'Schedule updated', data: { schedule: req.pitch.schedule } });
  } catch (error) { next(error); }
});

router.post('/:id/blocked-periods', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const startTime = new Date(req.body.startTime);
    const endTime = new Date(req.body.endTime);
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime()) || startTime >= endTime) {
      return res.status(400).json({ success: false, message: 'Valid startTime and endTime are required' });
    }
    req.pitch.blockedPeriods.push({ reason: req.body.reason, startTime, endTime });
    await req.pitch.save();
    const block = req.pitch.blockedPeriods[req.pitch.blockedPeriods.length - 1];
    res.status(201).json({ success: true, data: block });
  } catch (error) { next(error); }
});

router.delete('/:id/blocked-periods/:blockId', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const index = req.pitch.blockedPeriods.findIndex((block) => block._id.toString() === req.params.blockId);
    if (index < 0) return res.status(404).json({ success: false, message: 'Blocked period not found' });
    req.pitch.blockedPeriods.splice(index, 1);
    await req.pitch.save();
    res.status(200).json({ success: true, message: 'Blocked period removed' });
  } catch (error) { next(error); }
});

export default router;
