const express = require('express');
const router = express.Router();
const { sendMoney, getUserLimits, getTransactionHistory } = require('../controllers/txnController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/send', protect, sendMoney);
router.get('/limits', protect, getUserLimits);
router.get('/history', protect, getTransactionHistory);

module.exports = router;
