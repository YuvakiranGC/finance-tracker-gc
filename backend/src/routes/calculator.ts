import express from 'express';
import { body, param, query } from 'express-validator';
import { handleValidationErrors } from '../middleware/validation.js';
import { 
  calculate, 
  getCalculatorStats,
  saveCalculation,
  getSavedCalculations,
  updateSavedCalculation,
  deleteSavedCalculation,
  getCalculationHistory
} from '../controllers/calculatorController.js';

const router = express.Router();

// Calculator routes are public (no authentication required)

// Calculate route with validation
router.post('/calculate',
  [
    body('expression')
      .isString()
      .isLength({ min: 1, max: 500 })
      .withMessage('Expression must be a string between 1 and 500 characters'),
    body('operation')
      .isIn(['add', 'subtract', 'multiply', 'divide', 'percentage', 'clear'])
      .withMessage('Operation must be one of: add, subtract, multiply, divide, percentage, clear'),
  ],
  handleValidationErrors,
  calculate
);

// Get calculator usage statistics
router.get('/stats', getCalculatorStats);

// Save a calculation
router.post('/save',
  [
    body('title')
      .isString()
      .isLength({ min: 1, max: 100 })
      .withMessage('Title must be a string between 1 and 100 characters'),
    body('expression')
      .isString()
      .isLength({ min: 1, max: 500 })
      .withMessage('Expression must be a string between 1 and 500 characters'),
    body('result')
      .isString()
      .isLength({ min: 1, max: 100 })
      .withMessage('Result must be a string between 1 and 100 characters'),
    body('operation')
      .isIn(['add', 'subtract', 'multiply', 'divide', 'percentage', 'complex'])
      .withMessage('Operation must be one of: add, subtract, multiply, divide, percentage, complex'),
    body('description')
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage('Description must be a string with max 500 characters'),
    body('tags')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Tags must be an array with max 10 items'),
  ],
  handleValidationErrors,
  saveCalculation
);

// Get saved calculations
router.get('/saved', getSavedCalculations);

// Update a saved calculation
router.put('/saved/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid calculation ID'),
    body('title')
      .optional()
      .isString()
      .isLength({ min: 1, max: 100 })
      .withMessage('Title must be a string between 1 and 100 characters'),
    body('description')
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage('Description must be a string with max 500 characters'),
    body('tags')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Tags must be an array with max 10 items'),
    body('isFavorite')
      .optional()
      .isBoolean()
      .withMessage('isFavorite must be a boolean'),
  ],
  handleValidationErrors,
  updateSavedCalculation
);

// Delete a saved calculation
router.delete('/saved/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid calculation ID'),
  ],
  handleValidationErrors,
  deleteSavedCalculation
);

// Get calculation history
router.get('/history', getCalculationHistory);

export default router;