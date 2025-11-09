import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['Admin', 'Manager', 'Employee'], default: 'Employee', index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', index: true },
    name: { type: String },
    department: { type: String },
    preferences: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      notifications: { email: { type: Boolean, default: true }, sms: { type: Boolean, default: false } }
    }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
