import express from 'express';
import {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
} from '../controllers/budgetController.js';
import { budgetValidation, idValidation } from '../utils/validation.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

/**
 * @route   POST /api/budgets
 * @desc    Create a new budget
 * @access  Private
 */
router.post('/', budgetValidation, handleValidationErrors, createBudget);

/**
 * @route   GET /api/budgets
 * @desc    Get all budgets for the user
 * @access  Private
 */
router.get('/', getBudgets);

/**
 * @route   PUT /api/budgets/:id
 * @desc    Update a budget
 * @access  Private
 */
router.put('/:id', idValidation, budgetValidation, handleValidationErrors, updateBudget);

/**
 * @route   DELETE /api/budgets/:id
 * @desc    Delete a budget
 * @access  Private
 */
router.delete('/:id', idValidation, handleValidationErrors, deleteBudget);

export default router;