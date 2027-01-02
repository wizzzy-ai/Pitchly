import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Team name is required'],
    trim: true,
    unique: true,
  },
  shortName: {
    type: String,
    required: [true, 'Short name is required'],
    trim: true,
  },
  logo: {
    type: String,
  },
  city: {
    type: String,
  },
  state: {
    type: String,
  },
}, {
  timestamps: true,
});

teamSchema.index({ name: 1 });

export default mongoose.model('Team', teamSchema);
