import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true, index: true },
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, trim: true, default: '' },
    contactEmail: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: 'Technology' },
    description: { type: String, trim: true, default: '' },
    products: { type: [String], default: [] },
    documents: { type: [String], default: [] },
    boothPreference: {
      size: { type: String, enum: ['small', 'medium', 'large', 'premium'], default: 'medium' },
      hall: { type: String, default: 'Main Hall' },
    },
    requestedBooth: { type: mongoose.Schema.Types.ObjectId, ref: 'Booth', default: null },
    booth: { type: mongoose.Schema.Types.ObjectId, ref: 'Booth', default: null },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'withdrawn'],
      default: 'pending',
      index: true,
    },
    reviewNote: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: Date,
  },
  { timestamps: true },
);

applicationSchema.index({ expo: 1, status: 1 });
applicationSchema.index({ exhibitor: 1, createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
