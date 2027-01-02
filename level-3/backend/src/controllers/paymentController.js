import mongoose from 'mongoose';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import TicketOrder from '../models/TicketOrder.js';
import { createReceiptPdf } from '../services/pdfService.js';
import User from '../models/User.js';
import { initiatePayment, simulatePayment } from '../services/paymentService.js';

export async function initiate(req, res, next) {
  try {
    const payment = await initiatePayment({
      userId: req.user.id,
      purchaseType: req.body.purchaseType,
      purchaseId: req.body.purchaseId,
      paymentMethod: req.body.paymentMethod,
      idempotencyKey: req.get('x-idempotency-key') || req.body.idempotencyKey,
    });
    res.status(201).json({ success: true, message: 'Demonstration payment initiated', data: payment });
  } catch (error) { next(error); }
}

export async function simulate(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid payment ID' });
    const result = await simulatePayment({ paymentId: req.params.id, userId: req.user.id, scenario: req.body.scenario });
    res.status(200).json({
      success: true,
      message: result.duplicate ? 'Existing successful payment returned' : 'Demonstration payment simulation completed',
      data: result.payment,
    });
  } catch (error) { next(error); }
}

export async function mine(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const filter = { user: req.user.id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.paymentType) filter.paymentType = req.query.paymentType;
    const [payments, total] = await Promise.all([
      Payment.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Payment.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data: payments, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
}

export async function getOne(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid payment ID' });
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.user.toString() !== req.user.id.toString()) return res.status(403).json({ success: false, message: 'You cannot access this payment' });
    res.status(200).json({ success: true, data: payment });
  } catch (error) { next(error); }
}

export async function receipt(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid payment ID' });
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.user.toString() !== req.user.id.toString()) return res.status(403).json({ success: false, message: 'You cannot access this receipt' });
    if (payment.status !== 'SUCCESSFUL') return res.status(400).json({ success: false, message: 'A receipt is only available for successful simulation payments' });
    res.status(200).json({
      success: true,
      data: {
        paymentReference: payment.paymentReference,
        status: payment.status,
        amountMinor: payment.amountMinor,
        currency: payment.currency,
        paymentMethod: payment.paymentMethod,
        paidAt: payment.paidAt,
        purchaseType: payment.paymentType,
        label: 'SIMULATED PAYMENT RECEIPT — No real financial transaction occurred.',
      },
    });
  } catch (error) { next(error); }
}

export async function receiptPdf(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid payment ID' });
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.user.toString() !== req.user.id.toString()) return res.status(403).json({ success: false, message: 'You cannot access this receipt' });
    if (payment.status !== 'SUCCESSFUL') return res.status(400).json({ success: false, message: 'A receipt is only available for successful simulation payments' });
    const user = await User.findById(req.user.id);
    const purchase = payment.paymentType === 'PITCH_BOOKING'
      ? await Booking.findById(payment.booking)
      : await TicketOrder.findById(payment.ticketOrder);
    const pdf = await createReceiptPdf({
      payment,
      purchase: { description: payment.paymentType === 'PITCH_BOOKING'
        ? `Pitch reservation ${purchase?.bookingReference || ''}`
        : `Match ticket order ${purchase?.orderReference || ''}` },
      customer: user,
    });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${payment.paymentReference}-receipt.pdf"`);
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.end(pdf);
  } catch (error) { next(error); }
}
