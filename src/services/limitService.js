const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { LIMITS_CONFIG, getISTDateRanges } = require('../config/limits');

/**
 * Aggregates successful outgoing money transfer totals for a user within a specified date window.
 * 
 * @param {string|mongoose.Types.ObjectId} userId
 * @param {Date} startDate
 * @param {Date} endDate
 * @returns {Promise<number>} Total amount transferred
 */
const getAggregatedSpend = async (userId, startDate, endDate) => {
  const result = await Transaction.aggregate([
    {
      $match: {
        sender: new mongoose.Types.ObjectId(userId),
        type: 'TRANSFER',
        status: 'SUCCESS',
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      },
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  return result.length > 0 ? result[0].totalAmount : 0;
};

/**
 * Retrieves the comprehensive transaction limits and current usage for an authenticated user.
 * 
 * @param {string|mongoose.Types.ObjectId} userId
 * @param {Date} [referenceDate] Optional reference date for testing
 * @returns {Promise<{ daily: { limit: number, used: number, remaining: number }, monthly: { limit: number, used: number, remaining: number }, singleTransaction: { limit: number } }>}
 */
const getUserTransactionLimits = async (userId, referenceDate = new Date()) => {
  const { startOfDay, endOfDay, startOfMonth, endOfMonth } = getISTDateRanges(referenceDate);

  const [dailyUsed, monthlyUsed] = await Promise.all([
    getAggregatedSpend(userId, startOfDay, endOfDay),
    getAggregatedSpend(userId, startOfMonth, endOfMonth),
  ]);

  const dailyLimit = LIMITS_CONFIG.DAILY_TRANSACTION_LIMIT;
  const monthlyLimit = LIMITS_CONFIG.MONTHLY_TRANSACTION_LIMIT;
  const singleLimit = LIMITS_CONFIG.SINGLE_TRANSACTION_LIMIT;

  const dailyRemaining = Math.max(0, dailyLimit - dailyUsed);
  const monthlyRemaining = Math.max(0, monthlyLimit - monthlyUsed);

  return {
    daily: {
      limit: dailyLimit,
      used: dailyUsed,
      remaining: dailyRemaining,
    },
    monthly: {
      limit: monthlyLimit,
      used: monthlyUsed,
      remaining: monthlyRemaining,
    },
    singleTransaction: {
      limit: singleLimit,
    },
  };
};

/**
 * Validates a proposed transfer amount against single, daily, and monthly transaction limits.
 * 
 * @param {string|mongoose.Types.ObjectId} userId
 * @param {number} amount
 * @param {Date} [referenceDate] Optional reference date for testing
 * @returns {Promise<{ isValid: boolean, error?: { status: number, message: string, limit?: number, used?: number, remaining?: number } }>}
 */
const validateTransactionLimits = async (userId, amount, referenceDate = new Date()) => {
  const numericAmount = Number(amount);

  if (isNaN(numericAmount) || numericAmount <= 0) {
    return {
      isValid: false,
      error: {
        status: 400,
        message: 'Amount must be a valid number greater than zero',
      },
    };
  }

  // 1. Single Transaction Limit Check
  if (numericAmount > LIMITS_CONFIG.SINGLE_TRANSACTION_LIMIT) {
    return {
      isValid: false,
      error: {
        status: 400,
        message: `Single transaction limit exceeded. Maximum allowed is ₹${LIMITS_CONFIG.SINGLE_TRANSACTION_LIMIT.toLocaleString('en-IN')}`,
        limit: LIMITS_CONFIG.SINGLE_TRANSACTION_LIMIT,
      },
    };
  }

  // 2. Fetch current usage for Daily and Monthly limits
  const limits = await getUserTransactionLimits(userId, referenceDate);

  // 3. Daily Limit Check
  if (limits.daily.used + numericAmount > limits.daily.limit) {
    return {
      isValid: false,
      error: {
        status: 400,
        message: `Daily transaction limit exceeded. You have ₹${limits.daily.remaining.toLocaleString('en-IN')} remaining today.`,
        limit: limits.daily.limit,
        used: limits.daily.used,
        remaining: limits.daily.remaining,
      },
    };
  }

  // 4. Monthly Limit Check
  if (limits.monthly.used + numericAmount > limits.monthly.limit) {
    return {
      isValid: false,
      error: {
        status: 400,
        message: `Monthly transaction limit exceeded. You have ₹${limits.monthly.remaining.toLocaleString('en-IN')} remaining this month.`,
        limit: limits.monthly.limit,
        used: limits.monthly.used,
        remaining: limits.monthly.remaining,
      },
    };
  }

  return { isValid: true };
};

module.exports = {
  getUserTransactionLimits,
  validateTransactionLimits,
};
