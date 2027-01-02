import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    required: true,
    enum: [
      'BOOKING_CONFIRMED',
      'BOOKING_RECEIVED',
      'BOOKING_CANCELLED',
      'BOOKING_EXPIRED',
      'PAYMENT_SUCCESSFUL',
      'PAYMENT_FAILED',
      'TICKET_ISSUED',
      'TICKET_ORDER_RECEIVED',
      'TICKET_RESERVATION_EXPIRED',
      'MATCH_CANCELLED',
      'MATCH_RESCHEDULED',
      'PARTNER_APPLICATION_APPROVED',
      'PARTNER_APPLICATION_REJECTED',
      'ACCOUNT_UPDATED',
      'SYSTEM_NOTIFICATION',
    ],
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  relatedResourceType: {
    type: String,
    enum: ['Booking', 'Ticket', 'TicketOrder', 'Match', 'Pitch', 'User'],
  },
  relatedResourceId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  actionPath: {
    type: String,
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true,
  },
  readAt: {
    type: Date,
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
  },
  eventId: {
    type: String,
    index: true,
  },
}, {
  timestamps: true,
});

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, eventId: 1 }, { unique: true, sparse: true });

export default mongoose.model('Notification', notificationSchema);
