import express from 'express';
import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
} from '../controllers/transactionController.js';
import {
  transactionValidation,
  transactionQueryValidation,
  idValidation,
} from '../utils/validation.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/', transactionValidation, handleValidationErrors, createTransaction);
router.get('/', transactionQueryValidation, handleValidationErrors, getTransactions);
router.get('/summary', getTransactionSummary);
router.put('/:id', idValidation, transactionValidation, handleValidationErrors, updateTransaction);
router.delete('/:id', idValidation, handleValidationErrors, deleteTransaction);

export default router;