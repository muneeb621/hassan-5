import mongoose from 'mongoose';
import { slugify } from '../utils/helpers.js';

const venueSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    mapUrl: { type: String, default: '' },
  },
  { _id: false },
);

const expoSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 140 },
    slug: { type: String, unique: true, index: true },
    tagline: { type: String, trim: true, maxlength: 200, default: '' },
    description: { type: String, trim: true, default: '' },
    theme: { type: String, trim: true, default: 'Technology' },
    category: { type: String, trim: true, default: 'Expo' },
    tags: { type: [String], default: [] },
    coverImage: { type: String, default: '' },
    logo: { type: String, default: '' },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] },
    venue: { type: venueSchema, default: () => ({}) },
    status: {
      type: String,
      enum: ['draft', 'published', 'live', 'completed', 'cancelled'],
      default: 'draft',
      index: true,
    },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    capacity: { type: Number, default: 500, min: 1 },
    ticketPrice: { type: Number, default: 0, min: 0 },
    website: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

expoSchema.pre('validate', function ensureSlug(next) {
  if (!this.slug && this.title) this.slug = slugify(this.title);
  next();
});

expoSchema.pre('validate', function ensureDates(next) {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be after the start date');
  }
  next();
});

expoSchema.index({ status: 1, startDate: 1 });
expoSchema.index({ title: 'text', tagline: 'text', description: 'text', tags: 'text' });

const Expo = mongoose.model('Expo', expoSchema);
export default Expo;
