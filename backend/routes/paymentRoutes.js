const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  processDummyPayment,
  stripeWebhook,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// Stripe webhook needs raw body - must be before express.json()
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

router.post('/create-payment-intent', protect, createPaymentIntent);
router.post('/dummy', protect, processDummyPayment);

module.exports = router;
