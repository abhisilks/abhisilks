// server/routes/payments.js
const router = require('express').Router();
const { authMiddleware } = require('../middleware/auth');
const { createRazorpayOrder, verifyPaymentSignature } = require('../services/razorpayService');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { sendOrderConfirmation } = require('../services/whatsappService');
const logger = require('../utils/logger');

// POST /api/payments/create-order
// Frontend calls this to get Razorpay order ID before showing payment modal
router.post('/create-order', authMiddleware, async (req, res, next) => {
  try {
    const { amount, orderId } = req.body;
    if (!amount) return res.status(400).json({ message: 'Amount required' });

    const receipt = orderId || `abhisilks_${Date.now()}`;
    const rzpOrder = await createRazorpayOrder(amount, receipt);

    return res.json({
      razorpayOrderId: rzpOrder.id,
      amount:          rzpOrder.amount,
      currency:        rzpOrder.currency,
      keyId:           process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    logger.error(`[Payment] create-order failed: ${err.message}`);
    // If Razorpay not configured, return graceful fallback
    if (err.message.includes('not set') || err.message.includes('not installed')) {
      return res.status(503).json({ message: 'Payment gateway not configured', code: 'PAYMENT_NOT_CONFIGURED' });
    }
    next(err);
  }
});

// POST /api/payments/verify
// Called after Razorpay payment success to verify signature and mark order paid
router.post('/verify', authMiddleware, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const isValid = verifyPaymentSignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
    if (!isValid) return res.status(400).json({ message: 'Invalid payment signature' });

    // Update order payment status
    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus: 'paid',
        paymentMethod: 'Razorpay',
        razorpayOrderId:   razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        updatedAt:         new Date(),
      },
      { new: true }
    );

    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Send WhatsApp confirmation
    const lang = req.body.language || 'en';
    const waResult = await sendOrderConfirmation(order, lang);

    // Log notification
    if (order.customerInfo?.phone) {
      await Notification.create({
        type:    'whatsapp',
        to:      order.customerInfo.phone,
        channel: 'order_confirm',
        orderId: order._id,
        userId:  req.user._id,
        status:  waResult.sent ? 'sent' : 'failed',
        message: `Order confirmation for #${order.orderNumber}`,
        externalId: waResult.messageId || '',
        language: lang,
        sentAt:  waResult.sent ? new Date() : undefined,
      });
    }

    logger.info(`[Payment] Verified for order ${order.orderNumber}`);
    return res.json({ success: true, order });
  } catch (err) {
    logger.error(`[Payment] verify failed: ${err.message}`);
    next(err);
  }
});

// POST /api/payments/webhook
// Razorpay sends events here (configure in Razorpay dashboard)
router.post('/webhook', async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (secret) {
      const crypto = require('crypto');
      const sig = req.headers['x-razorpay-signature'];
      const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');
      if (sig !== expected) return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const { event, payload } = req.body;
    logger.info(`[Razorpay Webhook] ${event}`);

    if (event === 'payment.captured') {
      const paymentId = payload.payment.entity.id;
      const notes     = payload.payment.entity.notes;
      logger.info(`[Razorpay] Payment captured: ${paymentId}`);
      // Additional handling if needed
    }

    return res.json({ status: 'ok' });
  } catch (err) {
    logger.error(`[Razorpay Webhook] Error: ${err.message}`);
    return res.status(500).json({ message: 'Webhook error' });
  }
});

module.exports = router;
