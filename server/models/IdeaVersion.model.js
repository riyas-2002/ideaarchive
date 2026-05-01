import mongoose from 'mongoose';

const ideaVersionSchema = new mongoose.Schema({
  idea: { type: mongoose.Schema.Types.ObjectId, ref: 'Idea', required: true },
  title: String,
  description: String,
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model('IdeaVersion', ideaVersionSchema);
