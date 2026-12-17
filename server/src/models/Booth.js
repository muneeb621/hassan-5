import mongoose from 'mongoose';

const positionSchema = new mongoose.Schema(
  {
    x: { type: Number, default: 0, min: 0 },
    y: { type: Number, default: 0, min: 0 },
    w: { type: Number, default: 2, min: 1, max: 12 },
    h: { type: Number, default: 2, min: 1, max: 12 },
  },
  { _id: false },
);

const staffSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    role: { type: String, trim: true },
    email: { type: String, trim: true },
  },
  { _id: false },
);

const boothSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true, index: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    hall: { type: String, trim: true, default: 'Main Hall' },
    size: {
      type: String,
      enum: ['small', 'medium', 'large', 'premium'],
      default: 'medium',
    },
    price: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['available', 'pending', 'allocated', 'blocked'],
      default: 'available',
      index: true,
    },
    description: { type: String, default: '' },
    features: { type: [String], default: [] },
    position: { type: positionSchema, default: () => ({}) },
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    products: { type: [String], default: [] },
    staff: { type: [staffSchema], default: [] },
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

boothSchema.index({ expo: 1, code: 1 }, { unique: true });

const Booth = mongoose.model('Booth', boothSchema);
export default Booth;
