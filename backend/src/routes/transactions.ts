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

/**
 * @route   POST /api/transactions
 * @desc    Create a new transaction
 * @access  Private
 */
router.post('/', transactionValidation, handleValidationErrors, createTransaction);

/**
 * @route   GET /api/transactions
 * @desc    Get all transactions with optional filtering
 * @access  Private
 */
router.get('/', transactionQueryValidation, handleValidationErrors, getTransactions);

/**
 * @route   GET /api/transactions/summary
 * @desc    Get transaction summary statistics
 * @access  Private
 */
router.get('/summary', getTransactionSummary);

/**
 * @route   PUT /api/transactions/:id
 * @desc    Update a transaction
 * @access  Private
 */
router.put('/:id', idValidation, transactionValidation, handleValidationErrors, updateTransaction);

/**
 * @route   DELETE /api/transactions/:id
 * @desc    Delete a transaction
 * @access  Private
 */
router.delete('/:id', idValidation, handleValidationErrors, deleteTransaction);

export default router;