import mongoose from 'mongoose';

const speakerSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    role: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },
  },
  { _id: false },
);

const sessionSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    track: { type: String, default: 'Keynote' },
    speaker: { type: speakerSchema, default: () => ({}) },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    hall: { type: String, default: 'Main Stage' },
    capacity: { type: Number, default: 120, min: 1 },
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

sessionSchema.index({ expo: 1, startTime: 1 });

const Session = mongoose.model('Session', sessionSchema);
export default Session;
