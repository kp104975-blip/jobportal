const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');

// Helper to instantiate Razorpay safely
const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

// Create a premium checkout order
const createOrder = async (req, res) => {
  const userId = req.user.id;
  const amount = 99900; // 999 INR in paise (1 INR = 100 paise)
  const currency = 'INR';

  try {
    // 1. Prevent duplicate purchase (check if user is already Premium)
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.isPremium === 1) {
      return res.status(400).json({ message: 'You already have an active Premium Subscription.' });
    }

    const razorpay = getRazorpayInstance();
    
    // Fallback: Simulator mode if API keys are missing
    if (!razorpay) {
      const mockOrderId = 'order_mock_' + crypto.randomBytes(8).toString('hex');
      const newPayment = new Payment({
        userId,
        orderId: mockOrderId,
        amount,
        currency,
        status: 'Created'
      });
      await newPayment.save();
      
      console.log(`[PAYMENT] Mock order created: ${mockOrderId} for user: ${userId}`);
      return res.status(200).json({
        isMock: true,
        orderId: mockOrderId,
        amount: amount,
        currency: currency,
        key: 'rzp_test_mock_public_key'
      });
    }

    // Official order creation
    const order = await razorpay.orders.create({
      amount: amount,
      currency: currency,
      receipt: `receipt_user_${userId}_${Date.now()}`
    });

    // Save transaction state
    const newPayment = new Payment({
      userId,
      orderId: order.id,
      amount,
      currency,
      status: 'Created'
    });
    await newPayment.save();

    console.log(`[PAYMENT] Official Razorpay order created: ${order.id} for user: ${userId}`);
    res.status(200).json({
      isMock: false,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('[PAYMENT] Error creating checkout order:', error);
    res.status(500).json({ message: 'Failed to initiate checkout order. Please try again.' });
  }
};

// Verify payment details returned from client
const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, isMock } = req.body;
  const userId = req.user.id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.isPremium === 1) {
      return res.status(400).json({ message: 'Premium subscription is already active.' });
    }

    // Verification for Simulated Sandbox Mode
    if (isMock) {
      const payment = await Payment.findOne({ orderId: razorpay_order_id });
      if (!payment) {
        return res.status(400).json({ message: 'Simulated payment order not found.' });
      }

      if (payment.status === 'Captured') {
        return res.status(400).json({ message: 'Payment has already been processed.' });
      }

      const mockPaymentId = razorpay_payment_id || 'pay_mock_' + crypto.randomBytes(8).toString('hex');
      
      payment.paymentId = mockPaymentId;
      payment.status = 'Captured';
      await payment.save();

      await User.findByIdAndUpdate(userId, { isPremium: 1 });

      console.log(`[PAYMENT] Mock payment successfully captured for order: ${razorpay_order_id}, User: ${userId}`);
      return res.status(200).json({ message: 'Subscription successfully activated (Mock Verified)!' });
    }

    // Official Verification
    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return res.status(400).json({ message: 'Razorpay integration key parameters missing.' });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing required Razorpay parameters.' });
    }

    // Recreate HMAC signature to verify
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
    const generated_signature = hmac.digest('hex');

    const payment = await Payment.findOne({ orderId: razorpay_order_id });
    if (!payment) {
      return res.status(400).json({ message: 'Payment transaction record not found.' });
    }

    if (payment.status === 'Captured') {
      return res.status(400).json({ message: 'Payment has already been processed.' });
    }

    if (generated_signature === razorpay_signature) {
      payment.paymentId = razorpay_payment_id;
      payment.status = 'Captured';
      await payment.save();

      await User.findByIdAndUpdate(userId, { isPremium: 1 });
      console.log(`[PAYMENT] Verification success: order ${razorpay_order_id}, payment ${razorpay_payment_id}, User: ${userId}`);
      res.status(200).json({ message: 'Premium subscription active! Payment verified.' });
    } else {
      payment.status = 'Failed';
      await payment.save();
      console.log(`[PAYMENT] Verification failed: signature mismatch for order ${razorpay_order_id}, User: ${userId}`);
      res.status(400).json({ message: 'Razorpay signature validation failed.' });
    }
  } catch (error) {
    console.error('[PAYMENT] Error verifying Razorpay payment:', error);
    res.status(500).json({ message: 'Server verification failed.' });
  }
};

// Fail a payment when user cancels checkout or error occurs
const failPayment = async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    return res.status(400).json({ message: 'Order ID is required.' });
  }

  try {
    const payment = await Payment.findOne({ orderId });
    if (!payment) {
      return res.status(400).json({ message: 'Payment record not found.' });
    }

    if (payment.status === 'Created') {
      payment.status = 'Failed';
      await payment.save();
      console.log(`[PAYMENT] Transaction failed/cancelled: order ${orderId}`);
    }

    res.status(200).json({ message: 'Payment transaction marked as failed.' });
  } catch (error) {
    console.error('[PAYMENT] Error updating failed payment:', error);
    res.status(500).json({ message: 'Failed to update transaction status.' });
  }
};

// Webhook for reliable asynchronous status verification
const verifyWebhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return res.status(400).json({ message: 'Webhook secret is not configured.' });
  }

  const signature = req.headers['x-razorpay-signature'];
  if (!signature) {
    return res.status(400).json({ message: 'Missing Razorpay signature header.' });
  }

  try {
    // Generate signature using raw request body
    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(req.rawBody || '');
    const digest = shasum.digest('hex');

    if (digest !== signature) {
      return res.status(400).json({ message: 'Invalid webhook signature.' });
    }

    const event = req.body.event;
    console.log(`[PAYMENT WEBHOOK] Event Received: ${event}`);

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = req.body.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;

      const payment = await Payment.findOne({ orderId });
      if (payment && payment.status !== 'Captured') {
        payment.status = 'Captured';
        payment.paymentId = paymentId;
        await payment.save();

        await User.findByIdAndUpdate(payment.userId, { isPremium: 1 });
        console.log(`[PAYMENT WEBHOOK] Success: Upgraded User ${payment.userId} for Order ${orderId}`);
      }
    }

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('[PAYMENT WEBHOOK] Webhook processing failure:', error);
    res.status(500).json({ message: 'Internal server error processing webhook.' });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  failPayment,
  verifyWebhook
};
