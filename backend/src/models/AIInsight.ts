import mongoose from 'mongoose';

const aiInsightSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['spending_pattern', 'budget_recommendation', 'savings_opportunity'],
    required: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

aiInsightSchema.index({ userId: 1, isRead: 1 });
aiInsightSchema.index({ userId: 1, createdAt: -1 });

export const AIInsight = mongoose.model('AIInsight', aiInsightSchema);