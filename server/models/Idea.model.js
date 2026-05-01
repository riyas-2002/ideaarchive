import mongoose from 'mongoose';

const ideaSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Technology', 'Business', 'Creative', 'Personal', 'Education', 'Health', 'Other'],
    default: 'Other',
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'in-progress', 'completed'],
    default: 'draft',
  },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  tags: [{ type: String }],
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isArchived: { type: Boolean, default: false },

  // feed publishing
  publishedToFeed: { type: Boolean, default: false },
  feedPostId: { type: mongoose.Schema.Types.ObjectId, ref: 'SharedIdea', default: null },

  // picked from feed
  pickedFromFeed:   { type: Boolean, default: false },
  feedSourcePostId: { type: mongoose.Schema.Types.ObjectId, ref: 'SharedIdea', default: null },
}, { timestamps: true });

export default mongoose.model('Idea', ideaSchema);
