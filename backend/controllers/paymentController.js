const asyncHandler = require('express-async-handler');
const stripe = process.env.STRIPE_SECRET_KEY
  ? require('stripe')(process.env.STRIPE_SECRET_KEY)
  : null;

// ─── @desc    Create Stripe payment intent
// ─── @route   POST /api/payment/create-payment-intent
// ─── @access  Private
const createPaymentIntent = asyncHandler(async (req, res) => {
  if (!stripe) {
    res.status(503);
    throw new Error('Stripe is not configured. Use dummy payment.');
  }

  const { amount, currency = 'inr' } = req.body;

  if (!amount || amount <= 0) {
    res.status(400);
    throw new Error('Valid amount is required');
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to paise
    currency,
    metadata: { userId: req.user._id.toString() },
  });

  res.json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
  });
});

// ─── @desc    Process dummy payment
// ─── @route   POST /api/payment/dummy
// ─── @access  Private
const processDummyPayment = asyncHandler(async (req, res) => {
  const { amount, cardNumber } = req.body;

  // Simulate payment processing delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Simulate decline for specific test card
  if (cardNumber === '4000000000000002') {
    res.status(400);
    throw new Error('Payment declined. Please use a different card.');
  }

  // Generate dummy payment result
  const paymentResult = {
    id: 'dummy_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    status: 'succeeded',
    update_time: new Date().toISOString(),
    email_address: req.user.email,
    amount,
  };

  res.json({
    success: true,
    message: 'Payment processed successfully',
    data: paymentResult,
  });
});

// ─── @desc    Stripe webhook
// ─── @route   POST /api/payment/webhook
// ─── @access  Public
const stripeWebhook = asyncHandler(async (req, res) => {
  if (!stripe) {
    return res.json({ received: true });
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    res.status(400);
    throw new Error(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      console.log('✅ Payment succeeded:', event.data.object.id);
      break;
    case 'payment_intent.payment_failed':
      console.log('❌ Payment failed:', event.data.object.id);
      break;
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

module.exports = { createPaymentIntent, processDummyPayment, stripeWebhook };
