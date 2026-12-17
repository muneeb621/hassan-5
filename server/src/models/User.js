import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    logo: { type: String, default: '' },
    products: { type: [String], default: [] },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Provide a valid email address'],
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: {
      type: String,
      enum: ['admin', 'organizer', 'exhibitor', 'attendee'],
      default: 'attendee',
      index: true,
    },
    avatar: { type: String, default: '' },
    phone: { type: String, trim: true, default: '' },
    title: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, maxlength: 1200, default: '' },
    company: { type: companySchema, default: () => ({}) },
    interests: { type: [String], default: [] },
    savedSessions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Session' }],
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    consentAt: Date,
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    lastLoginAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

userSchema.virtual('initials').get(function initials() {
  return this.name
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
});

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const object = this.toObject();
  delete object.password;
  delete object.resetPasswordToken;
  delete object.resetPasswordExpires;
  delete object.__v;
  return object;
};

const User = mongoose.model('User', userSchema);
export default User;
