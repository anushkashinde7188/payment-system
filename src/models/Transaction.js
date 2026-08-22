const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // Optional now because we might have BILL_PAY or WITHDRAW where receiver is not a user
    },
    // New Feature: Keep track of transaction types
    type: {
      type: String,
      enum: ['TRANSFER', 'ADD_MONEY', 'WITHDRAW', 'BILL_PAY'],
      default: 'TRANSFER',
    },
    billerName: {
      type: String, // e.g. "Jio Mobile Recharge" or "Adani Electricity"
    },
    amount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILED', 'PENDING'],
      default: 'SUCCESS',
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast query execution on limit calculations and history
transactionSchema.index({ sender: 1, type: 1, status: 1, createdAt: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
module.exports = Transaction;
