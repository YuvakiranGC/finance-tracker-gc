import mongoose from 'mongoose';

const calculatorUsageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  operation: {
    type: String,
    required: true,
    enum: ['add', 'subtract', 'multiply', 'divide', 'percentage', 'clear'],
  },
  expression: {
    type: String,
    required: true,
    maxlength: 500,
  },
  result: {
    type: String,
    required: true,
    maxlength: 100,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
calculatorUsageSchema.index({ userId: 1, timestamp: -1 });
calculatorUsageSchema.index({ userId: 1, operation: 1 });

export const CalculatorUsage = mongoose.model('CalculatorUsage', calculatorUsageSchema);