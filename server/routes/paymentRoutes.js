const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, failPayment, verifyWebhook } = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.post('/create-order', authenticateToken, createOrder);
router.post('/verify-payment', authenticateToken, verifyPayment);
router.post('/payment-failed', authenticateToken, failPayment);
router.post('/webhook', verifyWebhook); // Webhook callback URL from Razorpay (no auth headers required)

module.exports = router;
