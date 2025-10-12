import express from 'express';
import {
  basicCalculation,
  financeCalculations,
  getCalculatorInfo,
} from '../controllers/calculatorController.js';
import { body } from 'express-validator';
import { handleValidationErrors } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

const basicCalculationValidation = [
  body('operation')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Operation is required')
    .isIn(['add', 'addition', 'subtract', 'subtraction', 'multiply', 'multiplication', 'divide', 'division', 'power', 'sqrt', 'square_root', 'percentage'])
    .withMessage('Invalid operation type'),
  body('operands')
    .isArray({ min: 1 })
    .withMessage('Operands must be a non-empty array'),
  body('operands.*')
    .isNumeric()
    .withMessage('All operands must be valid numbers'),
];

const financeCalculationValidation = [
  body('type')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Calculation type is required')
    .isIn(['compound_interest', 'simple_interest', 'loan_payment', 'savings_goal', 'budget_allocation'])
    .withMessage('Invalid finance calculation type'),
];

router.use(authenticate);

router.get('/', getCalculatorInfo);
router.post('/basic', basicCalculationValidation, handleValidationErrors, basicCalculation);
router.post('/finance', financeCalculationValidation, handleValidationErrors, financeCalculations);

export default router;