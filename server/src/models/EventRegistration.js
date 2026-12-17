import mongoose from 'mongoose';
import { randomReference } from '../utils/token.js';

const eventRegistrationSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true, index: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ticketType: {
      type: String,
      enum: ['general', 'vip', 'exhibitor', 'speaker'],
      default: 'general',
    },
    status: {
      type: String,
      enum: ['confirmed', 'checked_in', 'cancelled'],
      default: 'confirmed',
    },
    reference: { type: String, unique: true },
    checkedInAt: Date,
  },
  { timestamps: true },
);

eventRegistrationSchema.index({ expo: 1, attendee: 1 }, { unique: true });

eventRegistrationSchema.pre('validate', function ensureReference(next) {
  if (!this.reference) this.reference = randomReference('TKT');
  next();
});

const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);
export default EventRegistration;
