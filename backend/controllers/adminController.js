const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// ─── @desc    Get dashboard stats
// ─── @route   GET /api/admin/stats
// ─── @access  Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find().select('totalPrice orderStatus createdAt'),
  ]);

  const totalRevenue = orders
    .filter((o) => o.isPaid || o.paymentMethod === 'COD')
    .reduce((acc, o) => acc + o.totalPrice, 0);

  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email');

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRevenue = await Order.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Order status breakdown
  const statusBreakdown = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  // Top selling products
  const topProducts = await Product.find()
    .sort({ sold: -1 })
    .limit(5)
    .select('name sold price images category');

  res.json({
    success: true,
    data: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      recentOrders,
      monthlyRevenue,
      statusBreakdown,
      topProducts,
    },
  });
});

// ─── @desc    Get all orders (admin)
// ─── @route   GET /api/admin/orders
// ─── @access  Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const status = req.query.status;

  const query = status ? { orderStatus: status } : {};
  const total = await Order.countDocuments(query);

  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(limit * (page - 1))
    .populate('user', 'name email');

  res.json({
    success: true,
    data: orders,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

// ─── @desc    Update order status
// ─── @route   PUT /api/admin/orders/:id/status
// ─── @access  Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, trackingNumber } = req.body;

  const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(orderStatus)) {
    res.status(400);
    throw new Error('Invalid order status');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.orderStatus = orderStatus;
  if (trackingNumber) order.trackingNumber = trackingNumber;

  if (orderStatus === 'Delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
    if (order.paymentMethod === 'COD') {
      order.isPaid = true;
      order.paidAt = Date.now();
    }
  }

  // Restore stock if cancelled
  if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      });
    }
  }

  const updated = await order.save();
  res.json({ success: true, message: 'Order status updated', data: updated });
});

// ─── @desc    Get all users (admin)
// ─── @route   GET /api/admin/users
// ─── @access  Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  const total = await User.countDocuments();
  const users = await User.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(limit * (page - 1))
    .select('-password -cart');

  res.json({
    success: true,
    data: users,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

// ─── @desc    Update user role
// ─── @route   PUT /api/admin/users/:id/role
// ─── @access  Admin
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    res.status(400);
    throw new Error('Invalid role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, select: '-password' }
  );

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({ success: true, message: 'User role updated', data: user });
});

// ─── @desc    Delete user
// ─── @route   DELETE /api/admin/users/:id
// ─── @access  Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete admin user');
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  updateUserRole,
  deleteUser,
};
