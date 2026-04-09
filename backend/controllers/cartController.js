const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');

// ─── @desc    Get user cart
// ─── @route   GET /api/cart
// ─── @access  Private
const getCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    'cart.product',
    'name price discountPrice images stock category'
  );

  res.json({ success: true, data: user.cart });
});

// ─── @desc    Add item to cart
// ─── @route   POST /api/cart
// ─── @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    res.status(400);
    throw new Error('Product ID is required');
  }

  // Check product exists and has stock
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (product.stock < quantity) {
    res.status(400);
    throw new Error(`Only ${product.stock} items available in stock`);
  }

  const user = await User.findById(req.user._id);

  // Check if product already in cart
  const existingItem = user.cart.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    // Update quantity
    const newQty = existingItem.quantity + parseInt(quantity);
    if (newQty > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} items available in stock`);
    }
    existingItem.quantity = newQty;
  } else {
    // Add new item
    user.cart.push({ product: productId, quantity: parseInt(quantity) });
  }

  await user.save();

  // Return populated cart
  const updatedUser = await User.findById(req.user._id).populate(
    'cart.product',
    'name price discountPrice images stock category'
  );

  res.json({ success: true, message: 'Item added to cart', data: updatedUser.cart });
});

// ─── @desc    Update cart item quantity
// ─── @route   PUT /api/cart/:productId
// ─── @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  if (!quantity || quantity < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (quantity > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} items available in stock`);
  }

  const user = await User.findById(req.user._id);
  const item = user.cart.find((i) => i.product.toString() === productId);

  if (!item) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  item.quantity = parseInt(quantity);
  await user.save();

  const updatedUser = await User.findById(req.user._id).populate(
    'cart.product',
    'name price discountPrice images stock category'
  );

  res.json({ success: true, message: 'Cart updated', data: updatedUser.cart });
});

// ─── @desc    Remove item from cart
// ─── @route   DELETE /api/cart/:productId
// ─── @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.cart = user.cart.filter(
    (item) => item.product.toString() !== req.params.productId
  );

  await user.save();

  const updatedUser = await User.findById(req.user._id).populate(
    'cart.product',
    'name price discountPrice images stock category'
  );

  res.json({ success: true, message: 'Item removed from cart', data: updatedUser.cart });
});

// ─── @desc    Clear entire cart
// ─── @route   DELETE /api/cart
// ─── @access  Private
const clearCart = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { cart: [] });
  res.json({ success: true, message: 'Cart cleared', data: [] });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
