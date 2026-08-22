/**
 * RupeeGo Transaction Limits Configuration
 * Centralized settings and IST (Asia/Kolkata) date helpers for transaction limit enforcements.
 */

const LIMITS_CONFIG = {
  DAILY_TRANSACTION_LIMIT: Number(process.env.DAILY_TRANSACTION_LIMIT) || 10000,
  MONTHLY_TRANSACTION_LIMIT: Number(process.env.MONTHLY_TRANSACTION_LIMIT) || 50000,
  SINGLE_TRANSACTION_LIMIT: Number(process.env.SINGLE_TRANSACTION_LIMIT) || 5000,
  TIMEZONE: 'Asia/Kolkata',
};

/**
 * Calculates start and end timestamps for the current calendar day and month
 * in Indian Standard Time (IST: UTC+05:30).
 * 
 * @param {Date} [referenceDate=new Date()] Optional reference date for testing
 * @returns {{ startOfDay: Date, endOfDay: Date, startOfMonth: Date, endOfMonth: Date }}
 */
const getISTDateRanges = (referenceDate = new Date()) => {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // 5 hours 30 mins in ms
  const istNow = new Date(referenceDate.getTime() + IST_OFFSET_MS);

  const istYear = istNow.getUTCFullYear();
  const istMonth = istNow.getUTCMonth();
  const istDate = istNow.getUTCDate();

  // Start of Day in IST (00:00:00.000 IST converted to UTC)
  const startOfDay = new Date(Date.UTC(istYear, istMonth, istDate, 0, 0, 0, 0) - IST_OFFSET_MS);
  // End of Day in IST (23:59:59.999 IST converted to UTC)
  const endOfDay = new Date(Date.UTC(istYear, istMonth, istDate, 23, 59, 59, 999) - IST_OFFSET_MS);

  // Start of Month in IST (1st of month 00:00:00.000 IST converted to UTC)
  const startOfMonth = new Date(Date.UTC(istYear, istMonth, 1, 0, 0, 0, 0) - IST_OFFSET_MS);
  // End of Month in IST (End of last day of month converted to UTC)
  const endOfMonth = new Date(Date.UTC(istYear, istMonth + 1, 1, 0, 0, 0, 0) - 1 - IST_OFFSET_MS);

  return {
    startOfDay,
    endOfDay,
    startOfMonth,
    endOfMonth,
  };
};

module.exports = {
  LIMITS_CONFIG,
  getISTDateRanges,
};
