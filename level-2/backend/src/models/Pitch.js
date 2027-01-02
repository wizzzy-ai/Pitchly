import mongoose from 'mongoose';

const pitchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Pitch name is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
  },
  address: {
    type: String,
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    index: true,
  },
  state: {
    type: String,
    required: [true, 'State is required'],
    index: true,
  },
  coordinates: {
    type: {
      type: String,
      enum: ['Point'],
    },
    coordinates: {
      type: [Number],
    },
  },
  pricePerHour: {
    type: Number,
    required: [true, 'Price per hour is required'],
    min: [0, 'Price cannot be negative'],
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1'],
  },
  pitchType: {
    type: String,
    required: [true, 'Pitch type is required'],
    enum: ['5-a-side', '7-a-side', '11-a-side'],
    index: true,
  },
  surfaceType: {
    type: String,
    required: [true, 'Surface type is required'],
    enum: ['Natural Grass', 'Artificial Turf', 'Concrete'],
  },
  facilities: [{
    type: String,
    enum: ['Parking', 'Floodlights', 'Changing Rooms', 'Toilets', 'Showers', 'Security', 'Spectator Seating', 'Drinking Water'],
  }],
  images: [{
    type: String,
  }],
  isAvailable: {
    type: Boolean,
    default: true,
    index: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

pitchSchema.index({ pricePerHour: 1 });
pitchSchema.index({ city: 1, isAvailable: 1 });
pitchSchema.index({ state: 1, isAvailable: 1 });

export default mongoose.model('Pitch', pitchSchema);
