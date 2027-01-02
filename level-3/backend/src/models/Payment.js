import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  paymentReference: { type: String, required: true, unique: true, index: true },
  idempotencyKey: { type: String, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  paymentType: { type: String, enum: ['PITCH_BOOKING', 'MATCH_TICKET'], required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  ticketOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'TicketOrder' },
  amountMinor: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'NGN' },
  paymentMethod: { type: String, enum: ['DEMO_CARD', 'DEMO_BANK_TRANSFER', 'DEMO_USSD'], required: true },
  provider: { type: String, default: 'SIMULATOR' },
  status: { type: String, enum: ['PENDING', 'PROCESSING', 'SUCCESSFUL', 'FAILED', 'CANCELLED', 'EXPIRED'], default: 'PENDING', index: true },
  simulationMode: { type: Boolean, default: true },
  failureReason: { type: String, maxlength: 500 },
  paidAt: { type: Date },
  expiresAt: { type: Date, required: true, index: true },
}, { timestamps: true });

paymentSchema.index({ user: 1, status: 1, createdAt: -1 });
paymentSchema.index({ booking: 1, status: 1 });
paymentSchema.index({ ticketOrder: 1, status: 1 });

export default mongoose.model('Payment', paymentSchema);
