import { Request, Response } from 'express';
import { CalculatorUsage } from '../models/CalculatorUsage.js';
import { SavedCalculation } from '../models/SavedCalculation.js';
import logger from '../utils/logger.js';

// Safe evaluation function to prevent code injection
const evaluateExpression = (expression: string): number => {
  // Remove any non-mathematical characters and validate
  const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
  
  // Prevent division by zero and invalid expressions
  if (sanitized.includes('/0') || !sanitized.match(/^[0-9+\-*/().\s]+$/)) {
    throw new Error('Invalid expression');
  }
  
  try {
    // Use Function constructor instead of eval for safer evaluation
    const result = new Function('return ' + sanitized)();
    
    if (!isFinite(result)) {
      throw new Error('Result is not finite');
    }
    
    return result;
  } catch (error) {
    throw new Error('Invalid mathematical expression');
  }
};

export const calculate = async (req: Request, res: Response) => {
  try {
    const { expression, operation } = req.body;
    const userId = req.user?._id; // Optional user ID for tracking

    if (!expression || typeof expression !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Expression is required and must be a string',
      });
    }

    if (!operation || !['add', 'subtract', 'multiply', 'divide', 'percentage', 'clear'].includes(operation)) {
      return res.status(400).json({
        success: false,
        message: 'Valid operation is required',
      });
    }

    let result: string;

    try {
      if (operation === 'clear') {
        result = '0';
      } else {
        const numericResult = evaluateExpression(expression);
        result = numericResult.toString();
      }
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mathematical expression',
      });
    }

    // Track the calculation usage only if user is authenticated
    if (userId) {
      const calculatorUsage = new CalculatorUsage({
        userId,
        operation,
        expression: expression.substring(0, 500), // Limit length
        result: result.substring(0, 100), // Limit length
      });

      await calculatorUsage.save();

      logger.info('Calculator operation performed', {
        userId,
        operation,
        expression: expression.substring(0, 50) + (expression.length > 50 ? '...' : ''),
      });
    } else {
      logger.info('Anonymous calculator operation performed', {
        operation,
        expression: expression.substring(0, 50) + (expression.length > 50 ? '...' : ''),
      });
    }

    res.json({
      success: true,
      result,
      operation,
    });
  } catch (error) {
    logger.error('Calculator operation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const getCalculatorStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;
    const { startDate, endDate } = req.query;

    // If no user is authenticated, return empty stats
    if (!userId) {
      return res.json({
        success: true,
        stats: {
          totalCalculations: 0,
          operationsBreakdown: [],
          recentCalculations: [],
          dailyUsage: [],
        },
      });
    }

    // Build date filter
    const dateFilter: any = { userId };
    if (startDate || endDate) {
      dateFilter.timestamp = {};
      if (startDate) {
        dateFilter.timestamp.$gte = new Date(startDate as string);
      }
      if (endDate) {
        dateFilter.timestamp.$lte = new Date(endDate as string);
      }
    }

    // Get total calculations count
    const totalCalculations = await CalculatorUsage.countDocuments(dateFilter);

    // Get operations breakdown
    const operationsBreakdown = await CalculatorUsage.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$operation',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Get recent calculations
    const recentCalculations = await CalculatorUsage.find(dateFilter)
      .sort({ timestamp: -1 })
      .limit(10)
      .select('operation expression result timestamp');

    // Get daily usage for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyUsage = await CalculatorUsage.aggregate([
      {
        $match: {
          userId,
          timestamp: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$timestamp',
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalCalculations,
        operationsBreakdown,
        recentCalculations,
        dailyUsage,
      },
    });
  } catch (error) {
    logger.error('Get calculator stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Save a calculation for later reference
export const saveCalculation = async (req: Request, res: Response) => {
  try {
    const { title, expression, result, operation, description, tags } = req.body;
    const userId = req.user?._id;
    const sessionId = req.sessionID || req.headers['x-session-id'] || 'anonymous';

    if (!title || !expression || !result || !operation) {
      return res.status(400).json({
        success: false,
        message: 'Title, expression, result, and operation are required',
      });
    }

    const savedCalculation = new SavedCalculation({
      userId,
      sessionId: userId ? undefined : sessionId, // Only use sessionId for anonymous users
      title: title.substring(0, 100),
      expression: expression.substring(0, 500),
      result: result.substring(0, 100),
      operation,
      description: description ? description.substring(0, 500) : undefined,
      tags: tags ? tags.slice(0, 10).map((tag: string) => tag.substring(0, 50)) : [],
    });

    await savedCalculation.save();

    logger.info('Calculation saved', {
      userId,
      sessionId: userId ? undefined : sessionId,
      title,
      operation,
    });

    res.status(201).json({
      success: true,
      message: 'Calculation saved successfully',
      calculation: savedCalculation,
    });
  } catch (error) {
    logger.error('Save calculation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get saved calculations
export const getSavedCalculations = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;
    const sessionId = req.sessionID || req.headers['x-session-id'] || 'anonymous';
    const { search, tags, operation, page = 1, limit = 20, favorites } = req.query;

    // Build filter
    const filter: any = {};
    if (userId) {
      filter.userId = userId;
    } else {
      filter.sessionId = sessionId;
      filter.userId = { $exists: false };
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      filter.tags = { $in: tagArray };
    }

    if (operation && operation !== 'all') {
      filter.operation = operation;
    }

    if (favorites === 'true') {
      filter.isFavorite = true;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [calculations, totalCount] = await Promise.all([
      SavedCalculation.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      SavedCalculation.countDocuments(filter)
    ]);

    res.json({
      success: true,
      calculations,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        pages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (error) {
    logger.error('Get saved calculations error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Update a saved calculation
export const updateSavedCalculation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, tags, isFavorite } = req.body;
    const userId = req.user?._id;
    const sessionId = req.sessionID || req.headers['x-session-id'] || 'anonymous';

    // Build filter to ensure user can only update their own calculations
    const filter: any = { _id: id };
    if (userId) {
      filter.userId = userId;
    } else {
      filter.sessionId = sessionId;
      filter.userId = { $exists: false };
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title.substring(0, 100);
    if (description !== undefined) updateData.description = description ? description.substring(0, 500) : '';
    if (tags !== undefined) updateData.tags = tags ? tags.slice(0, 10).map((tag: string) => tag.substring(0, 50)) : [];
    if (isFavorite !== undefined) updateData.isFavorite = Boolean(isFavorite);

    const updatedCalculation = await SavedCalculation.findOneAndUpdate(
      filter,
      updateData,
      { new: true }
    );

    if (!updatedCalculation) {
      return res.status(404).json({
        success: false,
        message: 'Calculation not found',
      });
    }

    logger.info('Calculation updated', {
      userId,
      sessionId: userId ? undefined : sessionId,
      calculationId: id,
    });

    res.json({
      success: true,
      message: 'Calculation updated successfully',
      calculation: updatedCalculation,
    });
  } catch (error) {
    logger.error('Update saved calculation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Delete a saved calculation
export const deleteSavedCalculation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;
    const sessionId = req.sessionID || req.headers['x-session-id'] || 'anonymous';

    // Build filter to ensure user can only delete their own calculations
    const filter: any = { _id: id };
    if (userId) {
      filter.userId = userId;
    } else {
      filter.sessionId = sessionId;
      filter.userId = { $exists: false };
    }

    const deletedCalculation = await SavedCalculation.findOneAndDelete(filter);

    if (!deletedCalculation) {
      return res.status(404).json({
        success: false,
        message: 'Calculation not found',
      });
    }

    logger.info('Calculation deleted', {
      userId,
      sessionId: userId ? undefined : sessionId,
      calculationId: id,
    });

    res.json({
      success: true,
      message: 'Calculation deleted successfully',
    });
  } catch (error) {
    logger.error('Delete saved calculation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get calculation history (recent usage)
export const getCalculationHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;
    const { page = 1, limit = 50 } = req.query;

    if (!userId) {
      return res.json({
        success: true,
        history: [],
        pagination: {
          page: 1,
          limit: parseInt(limit as string),
          total: 0,
          pages: 0,
        },
      });
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [history, totalCount] = await Promise.all([
      CalculatorUsage.find({ userId })
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limitNum)
        .select('operation expression result timestamp')
        .lean(),
      CalculatorUsage.countDocuments({ userId })
    ]);

    res.json({
      success: true,
      history,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        pages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (error) {
    logger.error('Get calculation history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};