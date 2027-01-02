import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  ticketReference: { type: String, required: true, unique: true, index: true },
  ticketOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'TicketOrder', required: true, index: true },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  categoryId: { type: mongoose.Schema.Types.ObjectId, required: true },
  categoryName: { type: String, required: true },
  attendeeFirstName: { type: String, required: true, trim: true },
  attendeeLastName: { type: String, required: true, trim: true },
  attendeePosition: { type: Number, required: true, min: 1 },
  ticketPriceMinor: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'NGN' },
  qrCredentialHash: { type: String, required: true, unique: true, index: true },
  qrCredentialEncrypted: { type: String, required: true },
  qrCredentialIv: { type: String, required: true },
  qrCredentialTag: { type: String, required: true },
  ticketStatus: { type: String, enum: ['VALID', 'USED', 'CANCELLED', 'EXPIRED', 'REVOKED'], default: 'VALID', index: true },
  issuedAt: { type: Date, required: true },
  checkedInAt: { type: Date },
  checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

ticketSchema.index({ ticketOrder: 1, attendeePosition: 1 }, { unique: true });
ticketSchema.index({ match: 1, ticketStatus: 1 });

export default mongoose.model('Ticket', ticketSchema);
