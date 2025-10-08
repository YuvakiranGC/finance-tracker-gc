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

router.post('/', budgetValidation, handleValidationErrors, createBudget);
router.get('/', getBudgets);
router.put('/:id', idValidation, budgetValidation, handleValidationErrors, updateBudget);
router.delete('/:id', idValidation, handleValidationErrors, deleteBudget);

export default router;