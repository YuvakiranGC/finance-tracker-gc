import { Request, Response } from 'express';
import logger from '../utils/logger.js';

export const performCalculation = async (req: Request, res: Response) => {
  try {
    const { operation, operand1, operand2 } = req.body;

    if (typeof operand1 !== 'number' || (operation !== 'sqrt' && typeof operand2 !== 'number')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid operands. Numbers are required.',
      });
    }

    let result: number;

    switch (operation) {
      case 'add':
        result = operand1 + operand2;
        break;
      case 'subtract':
        result = operand1 - operand2;
        break;
      case 'multiply':
        result = operand1 * operand2;
        break;
      case 'divide':
        if (operand2 === 0) {
          return res.status(400).json({
            success: false,
            message: 'Division by zero is not allowed.',
          });
        }
        result = operand1 / operand2;
        break;
      case 'power':
        result = Math.pow(operand1, operand2);
        break;
      case 'sqrt':
        if (operand1 < 0) {
          return res.status(400).json({
            success: false,
            message: 'Square root of negative number is not allowed.',
          });
        }
        result = Math.sqrt(operand1);
        break;
      case 'percentage':
        result = (operand1 * operand2) / 100;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid operation. Supported operations: add, subtract, multiply, divide, power, sqrt, percentage',
        });
    }

    logger.info(`Calculator operation: ${operation}(${operand1}, ${operand2}) = ${result}`);

    res.json({
      success: true,
      data: {
        operation,
        operand1,
        operand2: operation === 'sqrt' ? undefined : operand2,
        result,
      },
    });
  } catch (error) {
    logger.error('Calculator operation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during calculation',
    });
  }
};

export const evaluateExpression = async (req: Request, res: Response) => {
  try {
    const { expression } = req.body;

    if (typeof expression !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Expression must be a string.',
      });
    }

    const sanitizedExpression = expression.replace(/[^0-9+\-*/.() ]/g, '');
    
    if (sanitizedExpression !== expression) {
      return res.status(400).json({
        success: false,
        message: 'Expression contains invalid characters. Only numbers and operators (+, -, *, /, (, )) are allowed.',
      });
    }

    if (sanitizedExpression.includes('/0')) {
      return res.status(400).json({
        success: false,
        message: 'Division by zero is not allowed.',
      });
    }

    const result = Function(`"use strict"; return (${sanitizedExpression})`)();

    if (!isFinite(result)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expression or result.',
      });
    }

    logger.info(`Calculator expression: ${expression} = ${result}`);

    res.json({
      success: true,
      data: {
        expression,
        result,
      },
    });
  } catch (error) {
    logger.error('Calculator expression evaluation error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid mathematical expression.',
    });
  }
};

export const getCalculatorInfo = async (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      name: 'Finance Tracker Calculator',
      version: '1.0.0',
      supportedOperations: [
        'add',
        'subtract', 
        'multiply',
        'divide',
        'power',
        'sqrt',
        'percentage'
      ],
      endpoints: {
        '/api/calculator/calculate': 'Perform basic mathematical operations',
        '/api/calculator/evaluate': 'Evaluate mathematical expressions',
        '/api/calculator/info': 'Get calculator information'
      }
    }
  });
};