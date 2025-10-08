import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
    set: (value: number) => parseFloat(value.toFixed(2)),
  },
  period: {
    type: String,
    enum: ['weekly', 'monthly', 'yearly'],
    required: true,
  },
  spent: {
    type: Number,
    default: 0,
    min: 0,
    set: (value: number) => parseFloat(value.toFixed(2)),
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

budgetSchema.index({ userId: 1, category: 1, isActive: 1 });
budgetSchema.index({ userId: 1, endDate: 1 });

export const Budget = mongoose.model('Budget', budgetSchema);