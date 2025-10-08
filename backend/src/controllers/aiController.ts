import { Request, Response } from 'express';
import { AIInsightService } from '../services/aiInsightService.js';
import logger from '../utils/logger.js';

export const generateInsights = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;
    
    await AIInsightService.generateInsights(userId);
    
    res.json({
      success: true,
      message: 'AI insights generated successfully',
    });
  } catch (error) {
    logger.error('Generate insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const getInsights = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;
    const { limit = 10 } = req.query;
    
    const insights = await AIInsightService.getInsights(userId, parseInt(limit as string));
    
    res.json({
      success: true,
      insights,
    });
  } catch (error) {
    logger.error('Get insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const markInsightAsRead = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    
    const insight = await AIInsightService.markInsightAsRead(userId, id);
    
    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Insight marked as read',
      insight,
    });
  } catch (error) {
    logger.error('Mark insight as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};