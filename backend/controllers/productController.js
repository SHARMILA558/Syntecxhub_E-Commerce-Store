const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const { cloudinary } = require('../config/cloudinary');

// ─── @desc    Get all products (with search, filter, pagination)
// ─── @route   GET /api/products
// ─── @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const pageSize = parseInt(req.query.limit) || 12;
  const page = parseInt(req.query.page) || 1;

  // Build query
  const query = {};

  // Search by keyword
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } },
      { brand: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  // Filter by category
  if (req.query.category && req.query.category !== 'All') {
    query.category = req.query.category;
  }

  // Filter by price range
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
  }

  // Filter by rating
  if (req.query.minRating) {
    query.rating = { $gte: Number(req.query.minRating) };
  }

  // Filter featured products
  if (req.query.featured === 'true') {
    query.featured = true;
  }

  // Sorting
  let sortOption = {};
  switch (req.query.sort) {
    case 'price_asc':
      sortOption = { price: 1 };
      break;
    case 'price_desc':
      sortOption = { price: -1 };
      break;
    case 'rating':
      sortOption = { rating: -1 };
      break;
    case 'newest':
      sortOption = { createdAt: -1 };
      break;
    case 'popular':
      sortOption = { sold: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sortOption)
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .select('-reviews');

  res.json({
    success: true,
    data: products,
    page,
    pages: Math.ceil(total / pageSize),
    total,
  });
});

// ─── @desc    Get single product
// ─── @route   GET /api/products/:id
// ─── @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('reviews.user', 'name avatar');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ success: true, data: product });
});

// ─── @desc    Create product
// ─── @route   POST /api/products
// ─── @access  Admin
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, discountPrice, category, brand, stock, featured } = req.body;

  // Handle images from Cloudinary upload
  let images = [];
  if (req.files && req.files.length > 0) {
    images = req.files.map((file) => ({
      url: file.path,
      public_id: file.filename,
    }));
  } else if (req.body.images) {
    // Accept image URLs directly
    const imgArr = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    images = imgArr.map((url) => ({ url }));
  }

  // Default placeholder image if none provided
  if (images.length === 0) {
    images = [{ url: 'https://via.placeholder.com/400x400?text=No+Image' }];
  }

  const product = await Product.create({
    name,
    description,
    price: Number(price),
    discountPrice: Number(discountPrice) || 0,
    category,
    brand: brand || '',
    stock: Number(stock),
    featured: featured === 'true' || featured === true,
    images,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Product created', data: product });
});

// ─── @desc    Update product
// ─── @route   PUT /api/products/:id
// ─── @access  Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const { name, description, price, discountPrice, category, brand, stock, featured } = req.body;

  // Update fields
  product.name = name || product.name;
  product.description = description || product.description;
  product.price = price !== undefined ? Number(price) : product.price;
  product.discountPrice = discountPrice !== undefined ? Number(discountPrice) : product.discountPrice;
  product.category = category || product.category;
  product.brand = brand !== undefined ? brand : product.brand;
  product.stock = stock !== undefined ? Number(stock) : product.stock;
  product.featured = featured !== undefined ? (featured === 'true' || featured === true) : product.featured;

  // Handle new images
  if (req.files && req.files.length > 0) {
    // Delete old images from Cloudinary
    for (const img of product.images) {
      if (img.public_id) {
        await cloudinary.uploader.destroy(img.public_id);
      }
    }
    product.images = req.files.map((file) => ({
      url: file.path,
      public_id: file.filename,
    }));
  }

  const updated = await product.save();
  res.json({ success: true, message: 'Product updated', data: updated });
});

// ─── @desc    Delete product
// ─── @route   DELETE /api/products/:id
// ─── @access  Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Delete images from Cloudinary
  for (const img of product.images) {
    if (img.public_id) {
      await cloudinary.uploader.destroy(img.public_id);
    }
  }

  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});

// ─── @desc    Create product review
// ─── @route   POST /api/products/:id/reviews
// ─── @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating || !comment) {
    res.status(400);
    throw new Error('Rating and comment are required');
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if user already reviewed
  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

  await product.save();
  res.status(201).json({ success: true, message: 'Review added' });
});

// ─── @desc    Get product categories
// ─── @route   GET /api/products/categories
// ─── @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  res.json({ success: true, data: categories });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
  getCategories,
};
