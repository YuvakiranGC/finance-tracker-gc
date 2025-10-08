import { Request, Response } from 'express';
import { Budget } from '../models/Budget.js';
import logger from '../utils/logger.js';

export const createBudget = async (req: Request, res: Response) => {
  try {
    const { category, amount, period } = req.body;
    const userId = req.user._id;

    let startDate: Date;
    let endDate: Date;
    const now = new Date();

    switch (period) {
      case 'weekly':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
        endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    await Budget.updateMany(
      { userId, category, isActive: true },
      { isActive: false }
    );

    const budget = new Budget({
      userId,
      category,
      amount,
      period,
      startDate,
      endDate,
    });

    await budget.save();

    logger.info('Budget created', {
      userId,
      budgetId: budget._id,
      category,
      amount,
      period,
    });

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      budget,
    });
  } catch (error) {
    logger.error('Create budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const getBudgets = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;
    const { isActive = true } = req.query;

    const query: any = { userId };
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const budgets = await Budget.find(query).sort({ createdAt: -1 });

    const budgetsWithProgress = budgets.map(budget => ({
      ...budget.toObject(),
      progress: budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0,
      remaining: Math.max(0, budget.amount - budget.spent),
      isOverBudget: budget.spent > budget.amount,
    }));

    res.json({
      success: true,
      budgets: budgetsWithProgress,
    });
  } catch (error) {
    logger.error('Get budgets error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const updateBudget = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updates = req.body;

    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    logger.info('Budget updated', {
      userId,
      budgetId: id,
    });

    res.json({
      success: true,
      message: 'Budget updated successfully',
      budget,
    });
  } catch (error) {
    logger.error('Update budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const deleteBudget = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const budget = await Budget.findOneAndDelete({ _id: id, userId });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    logger.info('Budget deleted', {
      userId,
      budgetId: id,
    });

    res.json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (error) {
    logger.error('Delete budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};