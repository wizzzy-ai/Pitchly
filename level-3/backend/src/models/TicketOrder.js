import mongoose from 'mongoose';

const attendeeSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  lastName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, trim: true, lowercase: true, maxlength: 160 },
  ticketCategoryId: { type: mongoose.Schema.Types.ObjectId, required: true },
  ticketCategoryName: { type: String, required: true },
}, { _id: false });

const ticketOrderItemSchema = new mongoose.Schema({
  ticketCategoryId: { type: mongoose.Schema.Types.ObjectId, required: true },
  categoryName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPriceMinor: { type: Number, required: true, min: 0 },
  subtotalMinor: { type: Number, required: true, min: 0 },
}, { _id: false });

const ticketOrderSchema = new mongoose.Schema({
  orderReference: { type: String, required: true, unique: true, index: true },
  idempotencyKey: { type: String, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  matchSnapshot: {
    homeTeam: { type: String },
    awayTeam: { type: String },
    competition: { type: String },
    stadium: { type: String },
    location: { type: String },
    kickoffAt: { type: Date },
  },
  items: { type: [ticketOrderItemSchema], required: true },
  attendees: { type: [attendeeSchema], required: true },
  totalTickets: { type: Number, required: true, min: 1 },
  subtotalMinor: { type: Number, required: true, min: 0 },
  serviceFeeMinor: { type: Number, default: 0, min: 0 },
  totalAmountMinor: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'NGN' },
  orderStatus: {
    type: String,
    enum: ['PENDING_PAYMENT', 'CONFIRMED', 'EXPIRED', 'CANCELLED', 'REFUNDED'],
    default: 'PENDING_PAYMENT',
    index: true,
  },
  paymentStatus: { type: String, enum: ['UNPAID', 'PENDING', 'PAID', 'FAILED', 'REFUNDED'], default: 'UNPAID', index: true },
  reservationExpiresAt: { type: Date, required: true, index: true },
  cancelledAt: { type: Date },
  completedAt: { type: Date },
}, { timestamps: true });

ticketOrderSchema.index({ user: 1, orderStatus: 1, createdAt: -1 });
ticketOrderSchema.index({ match: 1, orderStatus: 1 });

export default mongoose.model('TicketOrder', ticketOrderSchema);
