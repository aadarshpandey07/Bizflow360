import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    audience: { type: String, enum: ['All', 'Employees'], default: 'Employees' },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

NotificationSchema.index({ organization: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', NotificationSchema);
