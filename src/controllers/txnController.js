const Transaction = require('../models/Transaction');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { validateTransactionLimits, getUserTransactionLimits } = require('../services/limitService');

// @desc    Send money via Phone Number OR UPI ID with Limit Enforcement
// @route   POST /api/transactions/send
// @access  Private
const sendMoney = async (req, res) => {
  try {
    const { receiverIdentifier, amount, mpin } = req.body; // identifier can be Phone OR UPI ID
    const senderId = req.user._id;

    if (!mpin) {
      return res.status(400).json({ message: 'MPIN is required for transactions' });
    }
    
    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than zero' });
    }

    // 1. Transaction Limit Validations (Single, Daily, Monthly in IST)
    const limitCheck = await validateTransactionLimits(senderId, numericAmount);
    if (!limitCheck.isValid) {
      return res.status(limitCheck.error.status || 400).json({
        success: false,
        message: limitCheck.error.message,
        limit: limitCheck.error.limit,
        used: limitCheck.error.used,
        remaining: limitCheck.error.remaining,
      });
    }

    const sender = await User.findById(senderId);

    // 2. Verify MPIN
    if (!sender.mpin) {
      return res.status(400).json({ message: 'Please setup your MPIN first' });
    }
    const isMpinCorrect = await bcrypt.compare(mpin.toString(), sender.mpin);
    if (!isMpinCorrect) {
      return res.status(401).json({ message: 'Incorrect MPIN' });
    }

    // 3. Find the receiver either by Phone or UPI ID
    const receiver = await User.findOne({
      $or: [{ phone: receiverIdentifier }, { upiId: receiverIdentifier }]
    });

    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found (Invalid Phone/UPI)' });
    }

    if (senderId.toString() === receiver._id.toString()) {
      return res.status(400).json({ message: 'You cannot send money to yourself' });
    }

    // 4. Verify Account Balance
    if (sender.balance < numericAmount) {
      return res.status(400).json({ success: false, message: 'Insufficient balance.' });
    }

    // 5. Transfer Logic
    sender.balance -= numericAmount;
    receiver.balance += numericAmount;

    await sender.save();
    await receiver.save();

    // 6. Log the transaction
    const transaction = await Transaction.create({
      sender: senderId,
      receiver: receiver._id,
      type: 'TRANSFER',
      amount: numericAmount,
      status: 'SUCCESS',
    });

    // 7. Retrieve updated limits
    const updatedLimits = await getUserTransactionLimits(senderId);

    res.status(201).json({
      success: true,
      message: 'Money Transfer Successful',
      transaction,
      newBalance: sender.balance,
      limits: updatedLimits,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's daily, monthly, and single transaction limits & usage
// @route   GET /api/transactions/limits
// @access  Private
const getUserLimits = async (req, res) => {
  try {
    const limits = await getUserTransactionLimits(req.user._id);
    res.json({
      success: true,
      ...limits,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user transaction history
// @route   GET /api/transactions/history
// @access  Private
const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const transactions = await Transaction.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'name phone upiId')
      .populate('receiver', 'name phone upiId')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendMoney, getUserLimits, getTransactionHistory };
