import express from 'express';
import {
  getFeed, createPost, toggleLike, addComment, deleteComment,
  pickIdea, unpickIdea, deletePost, getMyPosts, getPickedByMe,
} from '../controllers/feed.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/',        getFeed);   // public — no auth needed

router.use(protect);
router.post('/',              createPost);
router.get('/my-posts',       getMyPosts);
router.get('/picked-by-me',   getPickedByMe);
router.post('/:id/like',      toggleLike);
router.post('/:id/comment',   addComment);
router.delete('/:id/comment/:commentId', deleteComment);
router.post('/:id/pick',      pickIdea);
router.post('/:id/unpick',    unpickIdea);
router.delete('/:id',         deletePost);

export default router;
