import { Request, Response } from 'express';
import logger from '../utils/logger.js';

export const basicCalculation = async (req: Request, res: Response) => {
  try {
    const { operation, operands } = req.body;

    if (!operation || !operands || !Array.isArray(operands) || operands.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Operation and operands array are required',
      });
    }

    const numbers = operands.map((op: unknown) => {
      const num = parseFloat(op as string);
      if (isNaN(num)) {
        throw new Error(`Invalid number: ${op}`);
      }
      return num;
    });

    let result: number;

    switch (operation.toLowerCase()) {
      case 'add':
      case 'addition':
        result = numbers.reduce((acc, num) => acc + num, 0);
        break;
      case 'subtract':
      case 'subtraction':
        if (numbers.length < 2) {
          return res.status(400).json({
            success: false,
            message: 'Subtraction requires at least 2 operands',
          });
        }
        result = numbers.reduce((acc, num, index) => index === 0 ? num : acc - num);
        break;
      case 'multiply':
      case 'multiplication':
        result = numbers.reduce((acc, num) => acc * num, 1);
        break;
      case 'divide':
      case 'division':
        if (numbers.length !== 2) {
          return res.status(400).json({
            success: false,
            message: 'Division requires exactly 2 operands',
          });
        }
        if (numbers[1] === 0) {
          return res.status(400).json({
            success: false,
            message: 'Division by zero is not allowed',
          });
        }
        result = numbers[0] / numbers[1];
        break;
      case 'power':
        if (numbers.length !== 2) {
          return res.status(400).json({
            success: false,
            message: 'Power operation requires exactly 2 operands (base, exponent)',
          });
        }
        result = Math.pow(numbers[0], numbers[1]);
        break;
      case 'sqrt':
      case 'square_root':
        if (numbers.length !== 1) {
          return res.status(400).json({
            success: false,
            message: 'Square root requires exactly 1 operand',
          });
        }
        if (numbers[0] < 0) {
          return res.status(400).json({
            success: false,
            message: 'Square root of negative number is not supported',
          });
        }
        result = Math.sqrt(numbers[0]);
        break;
      case 'percentage':
        if (numbers.length !== 2) {
          return res.status(400).json({
            success: false,
            message: 'Percentage calculation requires exactly 2 operands (value, percentage)',
          });
        }
        result = (numbers[0] * numbers[1]) / 100;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: `Unsupported operation: ${operation}`,
        });
    }

    if (!isFinite(result)) {
      return res.status(400).json({
        success: false,
        message: 'Result is not a finite number',
      });
    }

    logger.info('Calculator operation performed', {
      operation,
      operands: numbers,
      result,
      userId: req.user?._id,
    });

    res.json({
      success: true,
      result,
      operation,
      operands: numbers,
    });
  } catch (error) {
    logger.error('Calculator operation error:', error);
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Invalid calculation',
    });
  }
};

export const financeCalculations = async (req: Request, res: Response) => {
  try {
    const { type, ...params } = req.body;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'Calculation type is required',
      });
    }

    let result: number | { [key: string]: number };

    switch (type.toLowerCase()) {
      case 'compound_interest': {
        const { principal, rate, time, compoundFrequency = 1 } = params;
        if (!principal || !rate || !time) {
          return res.status(400).json({
            success: false,
            message: 'Principal, rate, and time are required for compound interest',
          });
        }
        result = principal * Math.pow(1 + rate / (100 * compoundFrequency), compoundFrequency * time);
        break;
      }

      case 'simple_interest': {
        const { principal: p, rate: r, time: t } = params;
        if (!p || !r || !t) {
          return res.status(400).json({
            success: false,
            message: 'Principal, rate, and time are required for simple interest',
          });
        }
        result = p + (p * r * t) / 100;
        break;
      }

      case 'loan_payment': {
        const { loanAmount, interestRate, loanTerm } = params;
        if (!loanAmount || !interestRate || !loanTerm) {
          return res.status(400).json({
            success: false,
            message: 'Loan amount, interest rate, and loan term are required',
          });
        }
        const monthlyRate = interestRate / 100 / 12;
        const numPayments = loanTerm * 12;
        result = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                (Math.pow(1 + monthlyRate, numPayments) - 1);
        break;
      }

      case 'savings_goal': {
        const { targetAmount, currentAmount = 0, monthlyContribution, annualReturn = 0 } = params;
        if (!targetAmount || !monthlyContribution) {
          return res.status(400).json({
            success: false,
            message: 'Target amount and monthly contribution are required',
          });
        }
        const monthlyReturn = annualReturn / 100 / 12;
        const targetRemaining = targetAmount - currentAmount;
        
        if (monthlyReturn === 0) {
          result = Math.ceil(targetRemaining / monthlyContribution);
        } else {
          result = Math.ceil(Math.log(1 + (targetRemaining * monthlyReturn) / monthlyContribution) / Math.log(1 + monthlyReturn));
        }
        break;
      }

      case 'budget_allocation': {
        const { income, expenses = {} } = params;
        if (!income) {
          return res.status(400).json({
            success: false,
            message: 'Income is required for budget allocation',
          });
        }
        
        const totalExpenses = Object.values(expenses).reduce((sum: number, expense: unknown) => sum + parseFloat((expense as string) || '0'), 0);
        const budgetRemaining = income - totalExpenses;
        const savingsRecommendation = income * 0.2; // 20% savings rule
        
        result = {
          totalIncome: income,
          totalExpenses,
          remaining: budgetRemaining,
          savingsRecommendation,
          savingsDeficit: Math.max(0, savingsRecommendation - budgetRemaining),
        };
        break;
      }

      default:
        return res.status(400).json({
          success: false,
          message: `Unsupported finance calculation type: ${type}`,
        });
    }

    if (typeof result === 'number' && !isFinite(result)) {
      return res.status(400).json({
        success: false,
        message: 'Result is not a finite number',
      });
    }

    logger.info('Finance calculation performed', {
      type,
      params,
      result,
      userId: req.user?._id,
    });

    res.json({
      success: true,
      result,
      type,
      params,
    });
  } catch (error) {
    logger.error('Finance calculation error:', error);
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Invalid finance calculation',
    });
  }
};

export const getCalculatorInfo = async (_req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      message: 'Calculator API is working',
      availableOperations: {
        basic: [
          'add/addition',
          'subtract/subtraction',
          'multiply/multiplication',
          'divide/division',
          'power',
          'sqrt/square_root',
          'percentage',
        ],
        finance: [
          'compound_interest',
          'simple_interest',
          'loan_payment',
          'savings_goal',
          'budget_allocation',
        ],
      },
      examples: {
        basic: {
          endpoint: '/api/calculator/basic',
          body: {
            operation: 'add',
            operands: [10, 20, 30],
          },
        },
        finance: {
          endpoint: '/api/calculator/finance',
          body: {
            type: 'compound_interest',
            principal: 1000,
            rate: 5,
            time: 2,
            compoundFrequency: 12,
          },
        },
      },
    });
  } catch (error) {
    logger.error('Get calculator info error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};