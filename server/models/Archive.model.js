import mongoose from 'mongoose';

const archiveSchema = new mongoose.Schema({
  idea: { type: mongoose.Schema.Types.ObjectId, ref: 'Idea', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  archivedAt: { type: Date, default: Date.now },
  reason: { type: String, default: '' },
});

export default mongoose.model('Archive', archiveSchema);
