import express from 'express';
import { 
  performCalculation, 
  evaluateExpression, 
  getCalculatorInfo 
} from '../controllers/calculatorController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { body } from 'express-validator';

const router = express.Router();

const calculationValidation = [
  body('operation')
    .isIn(['add', 'subtract', 'multiply', 'divide', 'power', 'sqrt', 'percentage'])
    .withMessage('Invalid operation'),
  body('operand1')
    .isNumeric()
    .withMessage('First operand must be a number'),
  body('operand2')
    .optional()
    .isNumeric()
    .withMessage('Second operand must be a number'),
];

const expressionValidation = [
  body('expression')
    .isString()
    .isLength({ min: 1, max: 100 })
    .withMessage('Expression must be a string between 1 and 100 characters'),
];

router.get('/info', getCalculatorInfo);

router.post('/calculate', 
  authenticate, 
  calculationValidation, 
  handleValidationErrors, 
  performCalculation
);

router.post('/evaluate', 
  authenticate, 
  expressionValidation, 
  handleValidationErrors, 
  evaluateExpression
);

export default router;