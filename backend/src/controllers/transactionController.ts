import { Request, Response } from 'express';
import { Transaction } from '../models/Transaction.js';
import { Budget } from '../models/Budget.js';
import logger from '../utils/logger.js';

export const createTransaction = async (req: Request, res: Response) => {
  try {
    const { type, amount, category, description, date, tags, isRecurring, recurringPattern } = req.body;
    const userId = req.user._id;

    const transaction = new Transaction({
      userId,
      type,
      amount,
      category,
      description,
      date: new Date(date),
      tags: tags || [],
      isRecurring: isRecurring || false,
      recurringPattern,
    });

    await transaction.save();

    if (type === 'expense') {
      await updateBudgetSpent(userId, category, amount);
    }

    logger.info('Transaction created', {
      userId,
      transactionId: transaction._id,
      type,
      amount,
      category,
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      transaction,
    });
  } catch (error) {
    logger.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;
    const {
      page = 1,
      limit = 20,
      type,
      category,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'desc',
    } = req.query;

    const query: any = { userId };

    if (type && ['income', 'expense'].includes(type as string)) {
      query.type = type;
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate as string);
      if (endDate) query.date.$lte = new Date(endDate as string);
    }

    const sortOptions: any = {};
    sortOptions[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit as string)),
      Transaction.countDocuments(query),
    ]);

    res.json({
      success: true,
      transactions,
      pagination: {
        current: parseInt(page as string),
        pages: Math.ceil(total / parseInt(limit as string)),
        total,
      },
    });
  } catch (error) {
    logger.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const updateTransaction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updates = req.body;

    const transaction = await Transaction.findOneAndUpdate(
      { _id: id, userId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    logger.info('Transaction updated', {
      userId,
      transactionId: id,
    });

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      transaction,
    });
  } catch (error) {
    logger.error('Update transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const deleteTransaction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const transaction = await Transaction.findOneAndDelete({ _id: id, userId });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    logger.info('Transaction deleted', {
      userId,
      transactionId: id,
    });

    res.json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    logger.error('Delete transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const getTransactionSummary = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;
    const { period = 'month' } = req.query;

    let startDate: Date;
    const endDate = new Date();

    switch (period) {
      case 'week':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(endDate.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
    }

    const summary = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryBreakdown = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { total: -1 },
      },
    ]);

    res.json({
      success: true,
      summary: {
        period,
        startDate,
        endDate,
        totals: summary,
        categoryBreakdown,
      },
    });
  } catch (error) {
    logger.error('Get transaction summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

const updateBudgetSpent = async (userId: string, category: string, amount: number) => {
  try {
    const currentDate = new Date();
    await Budget.updateOne(
      {
        userId,
        category,
        startDate: { $lte: currentDate },
        endDate: { $gte: currentDate },
        isActive: true,
      },
      { $inc: { spent: amount } }
    );
  } catch (error) {
    logger.error('Update budget spent error:', error);
  }
};