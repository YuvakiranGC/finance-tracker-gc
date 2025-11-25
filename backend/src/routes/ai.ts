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

/**
 * @route   POST /api/ai/generate
 * @desc    Generate new AI insights based on transaction history
 * @access  Private
 */
router.post('/generate', generateInsights);

/**
 * @route   GET /api/ai
 * @desc    Get all AI insights for the user
 * @access  Private
 */
router.get('/', getInsights);

/**
 * @route   PATCH /api/ai/:id/read
 * @desc    Mark an insight as read
 * @access  Private
 */
router.patch('/:id/read', idValidation, handleValidationErrors, markInsightAsRead);

export default router;