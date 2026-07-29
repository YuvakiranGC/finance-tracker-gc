import OpenAI from 'openai';
import { Transaction } from '../models/Transaction.js';
import { Budget } from '../models/Budget.js';
import { AIInsight } from '../models/AIInsight.js';
import logger from '../utils/logger.js';

let openai: OpenAI | null = null;

if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-test-key-not-configured') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

interface FinancialAnalysis {
  totalIncome: number;
  totalExpenses: number;
  netIncome: number;
  topExpenseCategories: Array<{ category: string; amount: number; percentage: number }>;
  monthlyTrend: Array<{ month: string; income: number; expenses: number }>;
  budgetPerformance: Array<{ category: string; budgeted: number; spent: number; variance: number }>;
}

export class AIInsightService {
  static async generateInsights(userId: string): Promise<void> {
    try {
      if (!process.env.OPENAI_API_KEY) {
        logger.warn('OpenAI API key not provided, skipping AI insights generation');
        return;
      }

      const analysis = await this.analyzeFinancialData(userId);
      const insights = await this.getAIRecommendations(analysis);
      
      await this.saveInsights(userId, insights);
      
      logger.info('AI insights generated successfully', { userId });
    } catch (error) {
      logger.error('Error generating AI insights:', error);
    }
  }

  private static async analyzeFinancialData(userId: string): Promise<FinancialAnalysis> {
    try {
      const endDate = new Date();
      const startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 5, 1);

      const transactions = await Transaction.find({
        userId,
        date: { $gte: startDate, $lte: endDate },
      }).sort({ date: -1 });

      const budgets = await Budget.find({
        userId,
        isActive: true,
      });

      const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      const expensesByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        }, {} as Record<string, number>);

      const topExpenseCategories = Object.entries(expensesByCategory)
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: (amount / totalExpenses) * 100,
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      const monthlyData = transactions.reduce((acc, t) => {
        const month = t.date.toISOString().slice(0, 7);
        if (!acc[month]) {
          acc[month] = { income: 0, expenses: 0 };
        }
        if (t.type === 'income') {
          acc[month].income += t.amount;
        } else {
          acc[month].expenses += t.amount;
        }
        return acc;
      }, {} as Record<string, { income: number; expenses: number }>);

      const monthlyTrend = Object.entries(monthlyData)
        .map(([month, data]) => ({ month, ...data }))
        .sort((a, b) => a.month.localeCompare(b.month));

      const budgetPerformance = budgets.map(budget => ({
        category: budget.category,
        budgeted: budget.amount,
        spent: budget.spent,
        variance: budget.amount - budget.spent,
      }));

      return {
        totalIncome,
        totalExpenses,
        netIncome: totalIncome - totalExpenses,
        topExpenseCategories,
        monthlyTrend,
        budgetPerformance,
      };
    } catch (error) {
      logger.error('Error analyzing financial data:', error);
      throw error;
    }
  }

  private static async getAIRecommendations(analysis: FinancialAnalysis): Promise<Array<{
    type: 'spending_pattern' | 'budget_recommendation' | 'savings_opportunity';
    message: string;
    confidence: number;
  }>> {
    try {
      if (!openai) {
        logger.info('OpenAI not configured, using fallback insights');
        return this.getFallbackInsights(analysis);
      }

      const prompt = `
        Analyze the following financial data and provide 3-5 actionable insights and recommendations:

        Financial Summary:
        - Total Income: $${analysis.totalIncome.toFixed(2)}
        - Total Expenses: $${analysis.totalExpenses.toFixed(2)}
        - Net Income: $${analysis.netIncome.toFixed(2)}

        Top Expense Categories:
        ${analysis.topExpenseCategories.map(cat => 
          `- ${cat.category}: $${cat.amount.toFixed(2)} (${cat.percentage.toFixed(1)}%)`
        ).join('\n')}

        Budget Performance:
        ${analysis.budgetPerformance.map(bp => 
          `- ${bp.category}: Budgeted $${bp.budgeted.toFixed(2)}, Spent $${bp.spent.toFixed(2)}, Variance $${bp.variance.toFixed(2)}`
        ).join('\n')}

        Monthly Trend (last 6 months):
        ${analysis.monthlyTrend.map(mt => 
          `- ${mt.month}: Income $${mt.income.toFixed(2)}, Expenses $${mt.expenses.toFixed(2)}`
        ).join('\n')}

        Please provide insights in the following JSON format:
        [
          {
            "type": "spending_pattern|budget_recommendation|savings_opportunity",
            "message": "Clear, actionable insight (max 200 characters)",
            "confidence": 0.0-1.0
          }
        ]

        Focus on:
        1. Spending patterns and anomalies
        2. Budget optimization opportunities
        3. Savings potential
        4. Financial health improvements
        5. Realistic, actionable advice

        Keep messages concise and actionable. Confidence should reflect how certain the AI is about the recommendation based on the data quality and patterns.
      `;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a financial advisor AI that provides practical, actionable insights based on spending data. Always respond with valid JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      });

      const response = completion.choices[0].message.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(response);
    } catch (error) {
      logger.error('Error getting AI recommendations:', error);
      
      return this.getFallbackInsights(analysis);
    }
  }

  private static getFallbackInsights(analysis: FinancialAnalysis): Array<{
    type: 'spending_pattern' | 'budget_recommendation' | 'savings_opportunity';
    message: string;
    confidence: number;
  }> {
    const insights = [];

    if (analysis.netIncome < 0) {
      insights.push({
        type: 'budget_recommendation' as const,
        message: 'Your expenses exceed income. Consider reducing spending in your top expense categories.',
        confidence: 0.9,
      });
    }

    if (analysis.topExpenseCategories.length > 0) {
      const topCategory = analysis.topExpenseCategories[0];
      if (topCategory.percentage > 30) {
        insights.push({
          type: 'spending_pattern' as const,
          message: `${topCategory.category} represents ${topCategory.percentage.toFixed(1)}% of your spending. Consider if this is optimal.`,
          confidence: 0.8,
        });
      }
    }

    const overBudgetCategories = analysis.budgetPerformance.filter(bp => bp.variance < 0);
    if (overBudgetCategories.length > 0) {
      insights.push({
        type: 'budget_recommendation' as const,
        message: `You're over budget in ${overBudgetCategories.length} categories. Review and adjust these budgets.`,
        confidence: 0.9,
      });
    }

    if (analysis.netIncome > 0) {
      const savingsRate = (analysis.netIncome / analysis.totalIncome) * 100;
      if (savingsRate < 20) {
        insights.push({
          type: 'savings_opportunity' as const,
          message: `Your savings rate is ${savingsRate.toFixed(1)}%. Aim for 20% or higher for better financial health.`,
          confidence: 0.7,
        });
      }
    }

    return insights;
  }

  private static async saveInsights(userId: string, insights: Array<{
    type: 'spending_pattern' | 'budget_recommendation' | 'savings_opportunity';
    message: string;
    confidence: number;
  }>): Promise<void> {
    try {
      for (const insight of insights) {
        const aiInsight = new AIInsight({
          userId,
          type: insight.type,
          message: insight.message,
          confidence: insight.confidence,
        });

        await aiInsight.save();
      }
    } catch (error) {
      logger.error('Error saving AI insights:', error);
      throw error;
    }
  }

  static async getInsights(userId: string, limit: number = 10) {
    try {
      return await AIInsight.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Error fetching AI insights:', error);
      throw error;
    }
  }

  static async markInsightAsRead(userId: string, insightId: string) {
    try {
      return await AIInsight.findOneAndUpdate(
        { _id: insightId, userId },
        { isRead: true },
        { new: true }
      );
    } catch (error) {
      logger.error('Error marking insight as read:', error);
      throw error;
    }
  }
}