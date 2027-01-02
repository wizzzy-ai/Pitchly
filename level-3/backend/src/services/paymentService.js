import mongoose from 'mongoose';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import TicketOrder from '../models/TicketOrder.js';
import Match from '../models/Match.js';
import { createPaymentReference } from '../utils/paymentReference.js';
import { authorizeSimulation } from './paymentSimulator.js';
import { issueTicketsForOrder } from './ticketIssuanceService.js';

const failureReason = 'The demonstration payment was declined.';

export async function initiatePayment({ userId, purchaseType, purchaseId, paymentMethod, idempotencyKey }) {
  if (!['PITCH_BOOKING', 'MATCH_TICKET'].includes(purchaseType)) {
    throw Object.assign(new Error('Invalid purchase type'), { statusCode: 400 });
  }
  if (!['DEMO_CARD', 'DEMO_BANK_TRANSFER', 'DEMO_USSD'].includes(paymentMethod)) {
    throw Object.assign(new Error('Invalid demonstration payment method'), { statusCode: 400 });
  }
  if (idempotencyKey) {
    const existing = await Payment.findOne({ idempotencyKey, user: userId });
    if (existing) return existing;
  }

  let amountMinor;
  let booking;
  let ticketOrder;
  let expiresAt;
  if (purchaseType === 'PITCH_BOOKING') {
    booking = await Booking.findById(purchaseId);
    if (!booking) throw Object.assign(new Error('Pitch booking not found'), { statusCode: 404 });
    if (booking.user.toString() !== userId.toString()) throw Object.assign(new Error('You cannot access this booking'), { statusCode: 403 });
    if (booking.bookingStatus !== 'PENDING_PAYMENT') throw Object.assign(new Error('This booking is not awaiting payment'), { statusCode: 400 });
    if (booking.reservationExpiresAt <= new Date()) throw Object.assign(new Error('This reservation has expired'), { statusCode: 410 });
    amountMinor = booking.totalAmountMinor;
    expiresAt = booking.reservationExpiresAt;
  } else {
    ticketOrder = await TicketOrder.findById(purchaseId);
    if (!ticketOrder) throw Object.assign(new Error('Ticket order not found'), { statusCode: 404 });
    if (ticketOrder.user.toString() !== userId.toString()) throw Object.assign(new Error('You cannot access this ticket order'), { statusCode: 403 });
    if (ticketOrder.orderStatus !== 'PENDING_PAYMENT') throw Object.assign(new Error('This ticket reservation is not awaiting payment'), { statusCode: 400 });
    if (ticketOrder.reservationExpiresAt <= new Date()) throw Object.assign(new Error('This ticket reservation has expired'), { statusCode: 410 });
    amountMinor = ticketOrder.totalAmountMinor;
    expiresAt = ticketOrder.reservationExpiresAt;
  }

  let payment;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      payment = await Payment.create({
        paymentReference: createPaymentReference(),
        idempotencyKey,
        user: userId,
        paymentType: purchaseType,
        booking: booking?._id,
        ticketOrder: ticketOrder?._id,
        amountMinor,
        currency: 'NGN',
        paymentMethod,
        provider: 'SIMULATOR',
        status: 'PENDING',
        simulationMode: true,
        expiresAt,
      });
      break;
    } catch (error) {
      if (error.code !== 11000 || attempt === 4) throw error;
    }
  }
  return payment;
}

export async function simulatePayment({ paymentId, userId, scenario }) {
  authorizeSimulation(scenario);
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const payment = await Payment.findOne({ _id: paymentId, user: userId }).session(session);
      if (!payment) throw Object.assign(new Error('Payment not found'), { statusCode: 404 });
      if (payment.status === 'SUCCESSFUL') {
        result = { payment, duplicate: true };
        return;
      }
      if (payment.status === 'CANCELLED' || payment.status === 'FAILED') {
        throw Object.assign(new Error('This payment cannot be settled again'), { statusCode: 400 });
      }
      if (payment.expiresAt <= new Date()) {
        payment.status = 'EXPIRED';
        await payment.save({ session });
        result = { payment, expired: true };
        return;
      }

      payment.status = 'PROCESSING';
      await payment.save({ session });
      if (scenario === 'SUCCESS') {
        payment.status = 'SUCCESSFUL';
        payment.paidAt = new Date();
        await payment.save({ session });
        if (payment.paymentType === 'PITCH_BOOKING') {
          const booking = await Booking.findOne({ _id: payment.booking, user: userId, bookingStatus: 'PENDING_PAYMENT' }).session(session);
          if (!booking) throw Object.assign(new Error('Booking reservation is no longer payable'), { statusCode: 409 });
          if (booking.reservationExpiresAt <= new Date()) {
            payment.status = 'EXPIRED';
            await payment.save({ session });
            throw Object.assign(new Error('Booking reservation expired'), { statusCode: 410 });
          }
          booking.bookingStatus = 'CONFIRMED';
          booking.paymentStatus = 'PAID';
          await booking.save({ session });
        } else {
          const order = await TicketOrder.findOne({ _id: payment.ticketOrder, user: userId, orderStatus: 'PENDING_PAYMENT' }).session(session);
          if (!order) throw Object.assign(new Error('Ticket reservation is no longer payable'), { statusCode: 409 });
          if (order.reservationExpiresAt <= new Date()) {
            payment.status = 'EXPIRED';
            await payment.save({ session });
            throw Object.assign(new Error('Ticket reservation expired'), { statusCode: 410 });
          }
          for (const item of order.items) {
            const match = await Match.findOneAndUpdate(
              {
                _id: order.match,
                ticketCategories: {
                  $elemMatch: {
                    _id: item.ticketCategoryId,
                    reservedQuantity: { $gte: item.quantity },
                  },
                },
              },
              { $inc: {
                'ticketCategories.$[category].reservedQuantity': -item.quantity,
                'ticketCategories.$[category].soldQuantity': item.quantity,
              } },
              { arrayFilters: [{ 'category._id': item.ticketCategoryId }], session, new: true },
            );
            if (!match) throw Object.assign(new Error('Ticket inventory changed during payment'), { statusCode: 409 });
          }
          order.orderStatus = 'CONFIRMED';
          order.paymentStatus = 'PAID';
          await order.save({ session });
          await issueTicketsForOrder({ orderId: order._id, paymentId: payment._id, userId, session });
        }
      } else if (scenario === 'FAIL') {
        payment.status = 'FAILED';
        payment.failureReason = failureReason;
      } else if (scenario === 'CANCEL') {
        payment.status = 'CANCELLED';
        payment.failureReason = 'The customer cancelled the simulated checkout.';
      } else {
        payment.status = 'FAILED';
        payment.failureReason = 'The demonstration payment processing timed out.';
      }
      await payment.save({ session });
      result = { payment, expired: false, duplicate: false };
    });
    return result;
  } finally {
    await session.endSession();
  }
}
