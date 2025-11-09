import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  assignedToUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedToTeam: { type: String },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium', index: true },
  startDate: { type: Date },
  dueDate: { type: Date },
  metricType: { type: String, enum: ['Revenue', 'Quantity', 'Time', 'Quality'], required: true },
  targetValue: { type: Number, required: true },
  status: { type: String, enum: ['Open', 'InProgress', 'Done'], default: 'Open', index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

taskSchema.index({ assignedToUser: 1 });
 taskSchema.index({ createdBy: 1 });

// Employee progress fields
taskSchema.add({
  startedAt: { type: Date },
  completedAt: { type: Date },
  actualValue: { type: Number },
  completionRemarks: { type: String },
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  attachments: [
    {
      filename: String,
      originalname: String,
      mimetype: String,
      size: Number,
      url: String
    }
  ]
});

export const Task = mongoose.model('Task', taskSchema);
