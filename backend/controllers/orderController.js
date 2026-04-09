const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// ─── @desc    Create new order
// ─── @route   POST /api/orders
// ─── @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, paymentResult } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  // Validate stock and get current prices
  const validatedItems = [];
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) {
      res.status(404);
      throw new Error(`Product ${item.product} not found`);
    }
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}`);
    }
    validatedItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0]?.url || '',
      price: product.price,
      quantity: item.quantity,
    });
  }

  // Calculate prices
  const itemsPrice = validatedItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100; // 18% GST
  const shippingPrice = itemsPrice > 999 ? 0 : 99; // Free shipping above ₹999
  const totalPrice = Math.round((itemsPrice + taxPrice + shippingPrice) * 100) / 100;

  const order = await Order.create({
    user: req.user._id,
    orderItems: validatedItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'COD',
    paymentResult: paymentResult || {},
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    isPaid: paymentMethod !== 'COD', // Mark paid if not COD
    paidAt: paymentMethod !== 'COD' ? Date.now() : undefined,
  });

  // Deduct stock and update sold count
  for (const item of validatedItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }

  // Clear user cart
  await User.findByIdAndUpdate(req.user._id, { cart: [] });

  res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
});

// ─── @desc    Get logged in user's orders
// ─── @route   GET /api/orders/my-orders
// ─── @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const total = await Order.countDocuments({ user: req.user._id });
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(limit * (page - 1));

  res.json({
    success: true,
    data: orders,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

// ─── @desc    Get order by ID
// ─── @route   GET /api/orders/:id
// ─── @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Ensure user can only see their own orders (unless admin)
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({ success: true, data: order });
});

// ─── @desc    Update order to paid (for Stripe/dummy payment)
// ─── @route   PUT /api/orders/:id/pay
// ─── @access  Private
const updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.orderStatus = 'Processing';
  order.paymentResult = {
    id: req.body.id || 'dummy_' + Date.now(),
    status: req.body.status || 'completed',
    update_time: req.body.update_time || new Date().toISOString(),
    email_address: req.body.email_address || req.user.email,
  };

  const updatedOrder = await order.save();
  res.json({ success: true, message: 'Payment recorded', data: updatedOrder });
});

module.exports = { createOrder, getMyOrders, getOrderById, updateOrderToPaid };
