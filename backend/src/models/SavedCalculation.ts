import mongoose from 'mongoose';

const savedCalculationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Allow anonymous users to save locally
  },
  title: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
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
  operation: {
    type: String,
    required: true,
    enum: ['add', 'subtract', 'multiply', 'divide', 'percentage', 'complex'],
  },
  description: {
    type: String,
    maxlength: 500,
    trim: true,
  },
  tags: [{
    type: String,
    maxlength: 50,
    trim: true,
  }],
  isFavorite: {
    type: Boolean,
    default: false,
  },
  sessionId: {
    type: String,
    required: false, // For anonymous users
  },
}, {
  timestamps: true,
});

// Indexes for efficient queries
savedCalculationSchema.index({ userId: 1, createdAt: -1 });
savedCalculationSchema.index({ sessionId: 1, createdAt: -1 });
savedCalculationSchema.index({ userId: 1, isFavorite: 1 });
savedCalculationSchema.index({ tags: 1 });
savedCalculationSchema.index({ title: 'text', description: 'text' }); // Text search

export const SavedCalculation = mongoose.model('SavedCalculation', savedCalculationSchema);