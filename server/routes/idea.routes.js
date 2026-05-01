import express from 'express';
import { getIdeas, createIdea, updateIdea, deleteIdea, getStats, publishToFeed, unpublishFromFeed } from '../controllers/idea.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);
router.get('/stats', getStats);
router.route('/').get(getIdeas).post(createIdea);
router.route('/:id').put(updateIdea).delete(deleteIdea);
router.post('/:id/publish',   publishToFeed);
router.post('/:id/unpublish', unpublishFromFeed);
export default router;
