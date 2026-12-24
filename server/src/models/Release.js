import mongoose from 'mongoose';
import { ENVIRONMENTS, PRIORITIES } from '../utils/validation.js';

const taskSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 120 },
  completed: { type: Boolean, default: false },
  blocking: { type: Boolean, default: false }
});
const releaseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  service: { type: String, required: true, trim: true, maxlength: 60 },
  owner: { type: String, required: true, trim: true, maxlength: 60 },
  environment: { type: String, required: true, enum: ENVIRONMENTS },
  priority: { type: String, required: true, enum: PRIORITIES },
  description: { type: String, default: '', maxlength: 500 },
  targetDate: { type: String, default: '' },
  tasks: { type: [taskSchema], default: [], validate: value => value.length <= 30 }
}, { timestamps: true, optimisticConcurrency: true });
releaseSchema.index({ createdAt: -1 });
export default mongoose.model('Release', releaseSchema);
