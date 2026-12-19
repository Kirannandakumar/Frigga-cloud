import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
  appliedDate: { type: Date, required: true, default: Date.now },
  location: { type: String, trim: true, maxlength: 100, default: '' },
  link: { type: String, trim: true, maxlength: 500, default: '' },
  notes: { type: String, trim: true, maxlength: 1000, default: '' },
}, {
  timestamps: true,
  versionKey: false,
});

export default mongoose.models.Application ?? mongoose.model('Application', applicationSchema);
