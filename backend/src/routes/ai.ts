import express from 'express';
import {
  generateInsights,
  getInsights,
  markInsightAsRead,
} from '../controllers/aiController.js';
import { idValidation } from '../utils/validation.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/generate', generateInsights);
router.get('/', getInsights);
router.patch('/:id/read', idValidation, handleValidationErrors, markInsightAsRead);

export default router;