import SharedIdea from '../models/SharedIdea.model.js';
import Idea from '../models/Idea.model.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export const getFeed = asyncHandler(async (req, res) => {
  const { category, status, search, page = 1, limit = 12 } = req.query;
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (status   && status   !== 'All') filter.status   = status;
  if (search) {
    filter.$or = [
      { title:       { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags:        { $regex: search, $options: 'i' } },
    ];
  }

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await SharedIdea.countDocuments(filter);
  const posts = await SharedIdea.find(filter)
    .populate('author',   'name')
    .populate('pickedBy', 'name')
    .populate('comments.user', 'name')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({ posts, total, page: Number(page), pages: Math.ceil(total / limit) });
});

export const createPost = asyncHandler(async (req, res) => {
  const { title, description, category, tags } = req.body;
  const post = await SharedIdea.create({
    title, description, category,
    tags: tags || [],
    author: req.user._id,
  });
  await post.populate('author', 'name');
  res.status(201).json(post);
});

export const toggleLike = asyncHandler(async (req, res) => {
  const post = await SharedIdea.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const uid   = req.user._id.toString();
  const liked = post.likes.map((l) => l.toString()).includes(uid);
  if (liked) post.likes.pull(req.user._id);
  else        post.likes.push(req.user._id);
  await post.save();
  res.json({ likes: post.likes.length, liked: !liked });
});

export const addComment = asyncHandler(async (req, res) => {
  const post = await SharedIdea.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  post.comments.push({ user: req.user._id, text: req.body.text });
  await post.save();
  await post.populate('comments.user', 'name');
  res.status(201).json(post.comments[post.comments.length - 1]);
});

export const deleteComment = asyncHandler(async (req, res) => {
  const post = await SharedIdea.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const comment = post.comments.id(req.params.commentId);
  if (!comment) return res.status(404).json({ message: 'Comment not found' });
  if (comment.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your comment' });
  }
  comment.deleteOne();
  await post.save();
  res.json({ message: 'Comment deleted' });
});

export const pickIdea = asyncHandler(async (req, res) => {
  const post = await SharedIdea.findById(req.params.id)
    .populate('author',   'name')
    .populate('pickedBy', 'name');
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.status === 'picked') {
    return res.status(400).json({ message: 'This idea has already been picked' });
  }
  if (post.author._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: "You can't pick your own idea" });
  }

  // create a private Idea in the picker's My Ideas
  const privateIdea = await Idea.create({
    title:           post.title,
    description:     post.description,
    category:        post.category,
    tags:            post.tags,
    status:          'active',
    priority:        'medium',
    user:            req.user._id,
    pickedFromFeed:  true,
    feedSourcePostId: post._id,
  });

  post.pickedBy = req.user._id;
  post.pickedAt = new Date();
  post.status   = 'picked';
  await post.save();
  await post.populate('pickedBy', 'name');

  res.json({ post, privateIdea });
});

export const unpickIdea = asyncHandler(async (req, res) => {
  const post = await SharedIdea.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.pickedBy?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'You did not pick this idea' });
  }

  // remove the private idea that was auto-created on pick
  await Idea.findOneAndDelete({
    user:            req.user._id,
    pickedFromFeed:  true,
    feedSourcePostId: post._id,
  });

  post.pickedBy = null;
  post.pickedAt = null;
  post.status   = 'open';
  await post.save();
  res.json(post);
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await SharedIdea.findOne({ _id: req.params.id, author: req.user._id });
  if (!post) return res.status(404).json({ message: 'Post not found or not yours' });
  await post.deleteOne();
  res.json({ message: 'Post deleted' });
});

export const getMyPosts = asyncHandler(async (req, res) => {
  const posts = await SharedIdea.find({ author: req.user._id })
    .populate('pickedBy', 'name')
    .sort({ createdAt: -1 });
  res.json(posts);
});

export const getPickedByMe = asyncHandler(async (req, res) => {
  const posts = await SharedIdea.find({ pickedBy: req.user._id })
    .populate('author', 'name')
    .sort({ pickedAt: -1 });
  res.json(posts);
});
