import Idea from '../models/Idea.model.js';
import Archive from '../models/Archive.model.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export const archiveIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findOne({ _id: req.params.id, user: req.user._id, isArchived: false });
  if (!idea) return res.status(404).json({ message: 'Idea not found' });
  idea.isArchived = true;
  await idea.save();
  await Archive.create({ idea: idea._id, user: req.user._id, reason: req.body.reason });
  res.json({ message: 'Idea archived', idea });
});

export const getArchivedIdeas = asyncHandler(async (req, res) => {
  const ideas = await Idea.find({ user: req.user._id, isArchived: true }).sort({ updatedAt: -1 });
  res.json(ideas);
});

export const reviveIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findOne({ _id: req.params.id, user: req.user._id, isArchived: true });
  if (!idea) return res.status(404).json({ message: 'Archived idea not found' });
  idea.isArchived = false;
  await idea.save();
  await Archive.deleteOne({ idea: idea._id, user: req.user._id });
  res.json({ message: 'Idea revived', idea });
});

export const getRandomInspiration = asyncHandler(async (req, res) => {
  const archived = await Idea.find({ user: req.user._id, isArchived: true });
  if (!archived.length) return res.status(404).json({ message: 'No archived ideas found' });
  const random = archived[Math.floor(Math.random() * archived.length)];
  res.json(random);
});

export const getPublicArchive = asyncHandler(async (req, res) => {
  const ideas = await Idea.find({ isArchived: true })
    .populate('user', 'name')
    .select('title description category createdAt user')
    .limit(20)
    .sort({ createdAt: -1 });
  res.json(ideas);
});
