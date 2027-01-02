import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  bookingReference: { type: String, required: true, unique: true, index: true },
  idempotencyKey: { type: String, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  pitch: { type: mongoose.Schema.Types.ObjectId, ref: 'Pitch', required: true, index: true },
  pitchOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  startTime: { type: Date, required: true, index: true },
  endTime: { type: Date, required: true, index: true },
  durationMinutes: { type: Number, required: true, min: 15 },
  numberOfPlayers: { type: Number, required: true, min: 1 },
  hourlyRateMinor: { type: Number, required: true, min: 0 },
  subtotalMinor: { type: Number, required: true, min: 0 },
  serviceFeeMinor: { type: Number, default: 0, min: 0 },
  totalAmountMinor: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'NGN' },
  bookingStatus: { type: String, enum: ['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'], default: 'CONFIRMED', index: true },
  reservationExpiresAt: { type: Date, index: true },
  paymentStatus: { type: String, enum: ['NOT_REQUIRED', 'UNPAID', 'PENDING', 'PAID', 'FAILED', 'REFUNDED'], default: 'NOT_REQUIRED' },
  customerNotes: { type: String, maxlength: 1000, trim: true },
  cancellationReason: { type: String, maxlength: 1000, trim: true },
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cancelledAt: { type: Date },
  completedAt: { type: Date },
}, { timestamps: true });

bookingSchema.index({ pitch: 1, startTime: 1, endTime: 1 });
bookingSchema.index({ user: 1, bookingStatus: 1, startTime: 1 });

export default mongoose.model('Booking', bookingSchema);
