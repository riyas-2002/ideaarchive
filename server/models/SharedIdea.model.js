import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 500 },
}, { timestamps: true });

const sharedIdeaSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Technology', 'Business', 'Creative', 'Personal', 'Education', 'Health', 'Other'],
    default: 'Other',
  },
  tags:   [{ type: String }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  likes:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],

  pickedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  pickedAt: { type: Date, default: null },
  status: {
    type: String,
    enum: ['open', 'picked'],
    default: 'open',
  },
  // reference back to the private idea that was published to this feed post
  sourceIdeaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Idea', default: null },
}, { timestamps: true });

export default mongoose.model('SharedIdea', sharedIdeaSchema);
