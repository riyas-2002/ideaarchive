import Idea from '../models/Idea.model.js';
import IdeaVersion from '../models/IdeaVersion.model.js';
import SharedIdea from '../models/SharedIdea.model.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export const getIdeas = asyncHandler(async (req, res) => {
  const { category, status, search } = req.query;
  const filter = { user: req.user._id, isArchived: false };
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) filter.$or = [
    { title: { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } },
  ];
  const ideas = await Idea.find(filter).sort({ createdAt: -1 });
  res.json(ideas);
});

export const createIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.create({ ...req.body, user: req.user._id });
  res.status(201).json(idea);
});

export const updateIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findOne({ _id: req.params.id, user: req.user._id });
  if (!idea) return res.status(404).json({ message: 'Idea not found' });
  await IdeaVersion.create({ idea: idea._id, title: idea.title, description: idea.description });
  Object.assign(idea, req.body);
  await idea.save();
  res.json(idea);
});

export const deleteIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!idea) return res.status(404).json({ message: 'Idea not found' });
  res.json({ message: 'Idea deleted' });
});

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [total, archived, byCategory, byStatus] = await Promise.all([
    Idea.countDocuments({ user: userId, isArchived: false }),
    Idea.countDocuments({ user: userId, isArchived: true }),
    Idea.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Idea.aggregate([
      { $match: { user: userId, isArchived: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);
  res.json({ total, archived, byCategory, byStatus });
});

export const publishToFeed = asyncHandler(async (req, res) => {
  const idea = await Idea.findOne({ _id: req.params.id, user: req.user._id });
  if (!idea) return res.status(404).json({ message: 'Idea not found' });
  if (idea.publishedToFeed) {
    return res.status(400).json({ message: 'Already published to the feed' });
  }

  const post = await SharedIdea.create({
    title:        idea.title,
    description:  idea.description,
    category:     idea.category,
    tags:         idea.tags,
    author:       req.user._id,
    sourceIdeaId: idea._id,
  });

  idea.publishedToFeed = true;
  idea.feedPostId      = post._id;
  await idea.save();

  res.status(201).json({ idea, post });
});

export const unpublishFromFeed = asyncHandler(async (req, res) => {
  const idea = await Idea.findOne({ _id: req.params.id, user: req.user._id });
  if (!idea) return res.status(404).json({ message: 'Idea not found' });
  if (!idea.publishedToFeed || !idea.feedPostId) {
    return res.status(400).json({ message: 'Idea is not published to the feed' });
  }

  await SharedIdea.findByIdAndDelete(idea.feedPostId);
  idea.publishedToFeed = false;
  idea.feedPostId      = null;
  await idea.save();

  res.json({ message: 'Unpublished from feed', idea });
});
