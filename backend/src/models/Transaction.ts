import mongoose from 'mongoose';
import { encrypt, decrypt } from '../utils/crypto.js';

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
    set: (value: number) => parseFloat(value.toFixed(2)),
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
    set: (value: string) => encrypt(value),
    get: (value: string) => value ? decrypt(value) : value,
  },
  date: {
    type: Date,
    required: true,
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 30,
  }],
  isRecurring: {
    type: Boolean,
    default: false,
  },
  recurringPattern: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    required: function(this: any) {
      return this.isRecurring;
    },
  },
}, {
  timestamps: true,
  toJSON: { getters: true },
  toObject: { getters: true },
});

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1 });
transactionSchema.index({ userId: 1, type: 1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);