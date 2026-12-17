import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: ['general', 'bug', 'feature', 'complaint', 'compliment'],
      default: 'general',
    },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    rating: { type: Number, min: 1, max: 5, default: null },
    status: { type: String, enum: ['new', 'reviewing', 'resolved'], default: 'new', index: true },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true },
);

feedbackSchema.index({ createdAt: -1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
