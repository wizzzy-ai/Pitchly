import mongoose from 'mongoose';

const ticketCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  description: { type: String, trim: true, maxlength: 500 },
  benefits: { type: [String], default: [] },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative'],
  },
  totalQuantity: {
    type: Number,
    required: true,
    min: [0, 'Quantity cannot be negative'],
  },
  availableQuantity: {
    type: Number,
    required: true,
    min: [0, 'Available quantity cannot be negative'],
  },
  reservedQuantity: { type: Number, required: true, default: 0, min: 0 },
  soldQuantity: { type: Number, required: true, default: 0, min: 0 },
  maxPerOrder: { type: Number, required: true, default: 6, min: 1, max: 100 },
  isActive: { type: Boolean, default: true },
});

const matchSchema = new mongoose.Schema({
  homeTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'Home team is required'],
  },
  awayTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'Away team is required'],
  },
  competition: {
    type: String,
    required: [true, 'Competition is required'],
    index: true,
  },
  stadium: {
    type: String,
    required: [true, 'Stadium is required'],
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
  },
  kickoffAt: {
    type: Date,
    required: [true, 'Kickoff time is required'],
    index: true,
  },
  description: {
    type: String,
  },
  bannerImage: {
    type: String,
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['upcoming', 'live', 'completed', 'cancelled', 'postponed'],
    default: 'upcoming',
    index: true,
  },
  ticketCategories: {
    type: [ticketCategorySchema],
    validate: {
      validator: function(categories) {
        const names = categories.map(c => c.name);
        return new Set(names).size === names.length;
      },
      ticketSales: {
        salesOpenAt: { type: Date },
        salesCloseAt: { type: Date },
        maximumTicketsPerOrder: { type: Number, default: 6, min: 1, max: 100 },
        salesPaused: { type: Boolean, default: false },
      },
      message: 'Duplicate ticket category names are not allowed',
    },
  },
}, {
  timestamps: true,
});

matchSchema.pre('save', function(next) {
  if (this.homeTeam && this.awayTeam && this.homeTeam.toString() === this.awayTeam.toString()) {
    next(new Error('Home team and away team cannot be the same'));
  } else {
    next();
  }
});

matchSchema.index({ kickoffAt: 1, status: 1 });
matchSchema.index({ competition: 1, status: 1 });

matchSchema.pre('validate', function(next) {
  for (const category of this.ticketCategories || []) {
    if (category.availableQuantity + category.reservedQuantity + category.soldQuantity !== category.totalQuantity) {
      next(new Error(`Inventory totals must match for ticket category ${category.name}`));
      return;
    }
  }
  next();
});

export default mongoose.model('Match', matchSchema);
