import User from '../models/User.model.js';
import Idea from '../models/Idea.model.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  await Idea.deleteMany({ user: user._id });
  await user.deleteOne();
  res.json({ message: 'User deleted' });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const [totalUsers, totalIdeas, archivedIdeas, categoryBreakdown] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Idea.countDocuments({ isArchived: false }),
    Idea.countDocuments({ isArchived: true }),
    Idea.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  res.json({ totalUsers, totalIdeas, archivedIdeas, categoryBreakdown });
});
