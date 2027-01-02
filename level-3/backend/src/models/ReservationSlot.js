import mongoose from 'mongoose';

const reservationSlotSchema = new mongoose.Schema({
  pitch: { type: mongoose.Schema.Types.ObjectId, ref: 'Pitch', required: true },
  slotStart: { type: Date, required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  releasedAt: { type: Date },
}, { timestamps: true });

reservationSlotSchema.index({ pitch: 1, slotStart: 1 }, { unique: true });

export default mongoose.model('ReservationSlot', reservationSlotSchema);
