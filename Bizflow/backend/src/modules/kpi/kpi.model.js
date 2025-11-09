import mongoose from 'mongoose';

const kpiSchema = new mongoose.Schema({
  name: { type: String, required: true },
  key: { type: String, required: true, unique: true },
  description: String,
  department: String,
  formula: String, // later can store DSL or expression
  unit: String,
  targets: [{ period: String, value: Number }]
}, { timestamps: true });

export const KPI = mongoose.model('KPI', kpiSchema);
