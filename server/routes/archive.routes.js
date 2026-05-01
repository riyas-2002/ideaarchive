import express from 'express';
import {
  archiveIdea, getArchivedIdeas, reviveIdea,
  getRandomInspiration, getPublicArchive
} from '../controllers/archive.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.get('/public', getPublicArchive);
router.use(protect);
router.get('/', getArchivedIdeas);
router.get('/inspiration', getRandomInspiration);
router.post('/:id', archiveIdea);
router.put('/:id/revive', reviveIdea);
export default router;
