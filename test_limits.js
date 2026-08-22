/**
 * Comprehensive Automated Test Suite for RupeeGo Transaction Limits System
 * Tests all 12 required test cases across single, daily, monthly limits, resets, and edge cases.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Transaction = require('./src/models/Transaction');
const { validateTransactionLimits, getUserTransactionLimits } = require('./src/services/limitService');
const { getISTDateRanges, LIMITS_CONFIG } = require('./src/config/limits');

const runTests = async () => {
  console.log('====================================================');
  console.log('🧪 RUNNING RUPEEGO TRANSACTION LIMITS TEST SUITE');
  console.log('====================================================\n');

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rupeego-db';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB for testing.\n');

    // Create unique test users
    const testSender = await User.create({
      name: 'Test Limit User',
      email: `test_limit_${Date.now()}@example.com`,
      phone: `99${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'password123',
      upiId: `testuser_${Date.now()}@rupeego`,
      balance: 100000,
    });

    const testReceiver = await User.create({
      name: 'Test Receiver User',
      email: `test_rec_${Date.now()}@example.com`,
      phone: `98${Math.floor(10000000 + Math.random() * 90000000)}`,
      password: 'password123',
      upiId: `testrec_${Date.now()}@rupeego`,
      balance: 5000,
    });

    let passedTests = 0;
    let totalTests = 12;

    // --- TEST 1: Transaction = ₹1,000 -> Expected = SUCCESS ---
    console.log('Test 1: Normal Transfer ₹1,000 (Within single, daily, monthly limits)');
    const t1 = await validateTransactionLimits(testSender._id, 1000);
    if (t1.isValid) {
      console.log('  PASSED: ₹1,000 transfer is valid.');
      passedTests++;
    } else {
      console.error('  FAILED:', t1.error);
    }

    // --- TEST 6: Single Transaction = ₹5,001 -> Expected = REJECT ---
    console.log('\nTest 6: Single Transaction ₹5,001 (Above Single limit of ₹5,000)');
    const t6 = await validateTransactionLimits(testSender._id, 5001);
    if (!t6.isValid && t6.error.message.includes('The maximum amount allowed for a single transaction is ₹5,000.')) {
      console.log(`  PASSED: Correctly rejected with message: "${t6.error.message}"`);
      passedTests++;
    } else {
      console.error('  FAILED: Expected rejection, got:', t6);
    }

    // --- TEST 7: Transaction = ₹0 -> Expected = REJECT ---
    console.log('\nTest 7: Zero Amount ₹0');
    const t7 = await validateTransactionLimits(testSender._id, 0);
    if (!t7.isValid && t7.error.message === 'Please enter a valid transaction amount.') {
      console.log(`  PASSED: Rejected zero amount: "${t7.error.message}"`);
      passedTests++;
    } else {
      console.error('  FAILED: Expected rejection, got:', t7);
    }

    // --- TEST 8: Transaction = -₹100 (Negative Amount) -> Expected = REJECT ---
    console.log('\nTest 8: Negative Amount -₹100');
    const t8 = await validateTransactionLimits(testSender._id, -100);
    if (!t8.isValid && t8.error.message === 'Please enter a valid transaction amount.') {
      console.log(`  PASSED: Rejected negative amount: "${t8.error.message}"`);
      passedTests++;
    } else {
      console.error('  FAILED: Expected rejection, got:', t8);
    }

    // --- TEST 9: Failed Transactions do NOT increase daily/monthly usage ---
    console.log('\nTest 9: Failed Transaction Exclusion');
    // Create a failed transaction of ₹4,000
    await Transaction.create({
      sender: testSender._id,
      receiver: testReceiver._id,
      type: 'TRANSFER',
      amount: 4000,
      status: 'FAILED',
      createdAt: new Date(),
    });
    const limitsAfterFailed = await getUserTransactionLimits(testSender._id);
    if (limitsAfterFailed.daily.used === 0) {
      console.log('  PASSED: FAILED transaction did not increment daily usage (Used = ₹0).');
      passedTests++;
    } else {
      console.error('  FAILED: Expected daily.used = 0, got:', limitsAfterFailed.daily.used);
    }

    // --- TEST 2: Daily Used = ₹9,000, new = ₹1,000 -> Expected = SUCCESS (Used = ₹10,000) ---
    console.log('\nTest 2: Daily used ₹9,000, new transfer ₹1,000 (Exact Daily Quota of ₹10,000)');
    // Seed two ₹4,500 successful transfers today (total ₹9,000)
    await Transaction.create({
      sender: testSender._id,
      receiver: testReceiver._id,
      type: 'TRANSFER',
      amount: 4500,
      status: 'SUCCESS',
      createdAt: new Date(),
    });
    await Transaction.create({
      sender: testSender._id,
      receiver: testReceiver._id,
      type: 'TRANSFER',
      amount: 4500,
      status: 'SUCCESS',
      createdAt: new Date(),
    });
    const t2 = await validateTransactionLimits(testSender._id, 1000);
    if (t2.isValid) {
      console.log('  PASSED: ₹1,000 permitted when current daily usage is ₹9,000 (Reaches exact ₹10,000 limit).');
      passedTests++;
    } else {
      console.error('  FAILED: Expected success, got:', t2);
    }

    // --- TEST 3: Daily Used = ₹9,000, new = ₹1,001 -> Expected = REJECT ---
    console.log('\nTest 3: Daily used ₹9,000, new transfer ₹1,001 (Exceeds Daily Limit of ₹10,000)');
    const t3 = await validateTransactionLimits(testSender._id, 1001);
    if (!t3.isValid && t3.error.message.includes('Daily transaction limit exceeded. Please try again tomorrow.')) {
      console.log(`  PASSED: Correctly rejected: "${t3.error.message}"`);
      passedTests++;
    } else {
      console.error('  FAILED: Expected daily limit rejection, got:', t3);
    }

    // Clean up test transactions for monthly test isolation
    await Transaction.deleteMany({ sender: testSender._id });

    // --- TEST 4: Monthly Used = ₹49,000, new = ₹1,000 -> Expected = SUCCESS ---
    console.log('\nTest 4: Monthly used ₹49,000, new transfer ₹1,000 (Exact Monthly Quota of ₹50,000)');
    const { startOfMonth } = getISTDateRanges();
    const pastDateInCurrentMonth = new Date(startOfMonth.getTime() + 1000 * 60 * 60 * 12); // Day 1 of month

    for (let i = 0; i < 10; i++) {
      await Transaction.create({
        sender: testSender._id,
        receiver: testReceiver._id,
        type: 'TRANSFER',
        amount: 4900,
        status: 'SUCCESS',
        createdAt: pastDateInCurrentMonth,
      });
    }

    const t4 = await validateTransactionLimits(testSender._id, 1000);
    if (t4.isValid) {
      console.log('  PASSED: ₹1,000 permitted when monthly usage is ₹49,000 (Reaches exact ₹50,000 limit).');
      passedTests++;
    } else {
      console.error('  FAILED: Expected success, got:', t4);
    }

    // --- TEST 5: Monthly Used = ₹49,000, new = ₹1,001 -> Expected = REJECT ---
    console.log('\nTest 5: Monthly used ₹49,000, new transfer ₹1,001 (Exceeds Monthly Limit of ₹50,000)');
    const t5 = await validateTransactionLimits(testSender._id, 1001);
    if (!t5.isValid && t5.error.message.includes('Monthly transaction limit exceeded. Please try again next month.')) {
      console.log(`  PASSED: Correctly rejected: "${t5.error.message}"`);
      passedTests++;
    } else {
      console.error('  FAILED: Expected monthly limit rejection, got:', t5);
    }

    // --- TEST 10: New Calendar Day Reset (IST 00:00) ---
    console.log('\nTest 10: New Calendar Day in IST Starts Daily Limit from ₹0');
    const tomorrowRef = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const tomorrowLimits = await getUserTransactionLimits(testSender._id, tomorrowRef);
    if (tomorrowLimits.daily.used === 0 && tomorrowLimits.daily.remaining === 10000) {
      console.log('  PASSED: Daily usage resets automatically on new calendar day in IST.');
      passedTests++;
    } else {
      console.error('  FAILED: Expected daily.used = 0 on next day, got:', tomorrowLimits.daily);
    }

    // --- TEST 11: New Calendar Month Reset (IST 1st of Month) ---
    console.log('\nTest 11: New Calendar Month in IST Starts Monthly Limit from ₹0');
    const nextMonthRef = new Date(Date.now() + 32 * 24 * 60 * 60 * 1000);
    const nextMonthLimits = await getUserTransactionLimits(testSender._id, nextMonthRef);
    if (nextMonthLimits.monthly.used === 0 && nextMonthLimits.monthly.remaining === 50000) {
      console.log('  PASSED: Monthly usage resets automatically on new calendar month in IST.');
      passedTests++;
    } else {
      console.error('  FAILED: Expected monthly.used = 0 in next month, got:', nextMonthLimits.monthly);
    }

    // --- TEST 12: Rapid Concurrency / Multi-transfer Limit Enforcement ---
    console.log('\nTest 12: Rapid Successive Limit Check Enforcement');
    await Transaction.deleteMany({ sender: testSender._id });
    
    // First transfer of ₹4,500
    const step1 = await validateTransactionLimits(testSender._id, 4500);
    if (step1.isValid) {
      await Transaction.create({
        sender: testSender._id,
        receiver: testReceiver._id,
        type: 'TRANSFER',
        amount: 4500,
        status: 'SUCCESS',
        createdAt: new Date(),
      });
    }

    // Second transfer of ₹4,500
    const step2 = await validateTransactionLimits(testSender._id, 4500);
    if (step2.isValid) {
      await Transaction.create({
        sender: testSender._id,
        receiver: testReceiver._id,
        type: 'TRANSFER',
        amount: 4500,
        status: 'SUCCESS',
        createdAt: new Date(),
      });
    }

    // Third transfer of ₹2,000 (total would be ₹11,000 > ₹10,000)
    const step3 = await validateTransactionLimits(testSender._id, 2000);
    if (!step3.isValid && step3.error.message.includes('Daily transaction limit exceeded.')) {
      console.log('  PASSED: Backend successfully prevented cumulative limit bypass across rapid transactions.');
      passedTests++;
    } else {
      console.error('  FAILED: Rapid sequence check failed, got:', step3);
    }

    // Clean up test data
    await User.deleteMany({ _id: { $in: [testSender._id, testReceiver._id] } });
    await Transaction.deleteMany({ sender: testSender._id });

    console.log('\n====================================================');
    console.log(`🎉 TEST SUMMARY: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log('====================================================\n');

    process.exit(passedTests === totalTests ? 0 : 1);
  } catch (error) {
    console.error('❌ Test execution error:', error);
    process.exit(1);
  }
};

runTests();
