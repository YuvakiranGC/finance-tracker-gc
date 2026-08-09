export interface User {
  _id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  _id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: Date;
  tags: string[];
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: Date;
  updatedAt: Date;
}

export interface Budget {
  _id: string;
  userId: string;
  category: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  spent: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AIInsight {
  _id: string;
  userId: string;
  type: 'spending_pattern' | 'budget_recommendation' | 'savings_opportunity';
  message: string;
  confidence: number;
  isRead: boolean;
  createdAt: Date;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export interface BasicCalculationRequest {
  operation: string;
  operands: number[];
}

export interface FinanceCalculationRequest {
  type: string;
  [key: string]: unknown;
}

export interface CalculationResult {
  success: boolean;
  result: number | { [key: string]: number };
  operation?: string;
  type?: string;
  operands?: number[];
  params?: { [key: string]: unknown };
}