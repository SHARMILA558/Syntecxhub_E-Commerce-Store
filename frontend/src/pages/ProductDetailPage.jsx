import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart, Zap, ChevronLeft, ChevronRight, Truck,
  RotateCcw, Shield, Minus, Plus, Send
} from 'lucide-react';
import { productAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatDate, getDiscountPercent, getErrorMessage } from '../utils/helpers';
import { Spinner, StarRating, StarInput, Alert } from '../components/common/UIComponents';
import toast from 'react-hot-toast';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [quantity, setQuantity]     = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const res = await productAPI.getById(id);
        setProduct(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleAddToCart = async () => {
    setAddingToCart(true);
    await addToCart(product._id, quantity);
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    const success = await addToCart(product._id, quantity);
    if (success) navigate('/cart');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to submit a review'); return; }
    if (!reviewRating) { setReviewError('Please select a rating'); return; }
    if (!reviewComment.trim()) { setReviewError('Please write a comment'); return; }

    try {
      setReviewLoading(true);
      setReviewError('');
      await productAPI.createReview(id, { rating: reviewRating, comment: reviewComment });
      toast.success('Review submitted!');
      setReviewRating(0);
      setReviewComment('');
      // Refresh product
      const res = await productAPI.getById(id);
      setProduct(res.data.data);
    } catch (err) {
      setReviewError(getErrorMessage(err));
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return <Spinner text="Loading product..." />;
  if (error) return (
    <div className="page container">
      <Alert type="error" message={error} />
      <button className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={() => navigate(-1)}>Go Back</button>
    </div>
  );
  if (!product) return null;

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const inStock = product.stock > 0;

  return (
    <div className="page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/">Home</Link> <span>/</span>
          <Link to={`/?category=${product.category}`}>{product.category}</Link> <span>/</span>
          <span>{product.name}</span>
        </nav>

        {/* Product Layout */}
        <div className="product-detail-layout">
          {/* Images */}
          <div className="product-images">
            <div className="main-image-wrap">
              <img
                src={product.images[activeImage]?.url || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="main-image"
              />
              {discount > 0 && <span className="detail-discount-badge">{discount}% OFF</span>}
              {product.images.length > 1 && (
                <>
                  <button className="img-nav prev" onClick={() => setActiveImage(i => Math.max(0, i - 1))}><ChevronLeft size={20} /></button>
                  <button className="img-nav next" onClick={() => setActiveImage(i => Math.min(product.images.length - 1, i + 1))}><ChevronRight size={20} /></button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="thumbnail-strip">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    className={`thumbnail ${activeImage === i ? 'active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={img.url} alt={`View ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-info">
            <div className="product-info-top">
              <span className="detail-category">{product.category}</span>
              {product.brand && <span className="detail-brand">{product.brand}</span>}
            </div>

            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-rating-row">
              <StarRating rating={product.rating} size={18} />
              <span className="rating-value">{product.rating?.toFixed(1)}</span>
              <span className="rating-count">({product.numReviews} reviews)</span>
              <span className="sold-count">{product.sold} sold</span>
            </div>

            {/* Pricing */}
            <div className="detail-pricing">
              <span className="detail-price">{formatPrice(displayPrice)}</span>
              {discount > 0 && (
                <>
                  <span className="detail-original">{formatPrice(product.price)}</span>
                  <span className="detail-savings">Save {formatPrice(product.price - displayPrice)}</span>
                </>
              )}
            </div>

            {/* Stock Status */}
            <div className={`stock-status ${inStock ? 'in-stock' : 'out-of-stock'}`}>
              <span className="stock-dot" />
              {inStock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </div>

            {/* Description */}
            <p className="detail-description">{product.description}</p>

            {/* Quantity */}
            {inStock && (
              <div className="quantity-row">
                <span className="qty-label">Quantity:</span>
                <div className="qty-control">
                  <button
                    className="qty-btn"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="detail-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAddToCart}
                disabled={!inStock || addingToCart}
                style={{ flex: 1 }}
              >
                {addingToCart ? <div className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : <ShoppingCart size={18} />}
                Add to Cart
              </button>
              <button
                className="btn btn-dark btn-lg"
                onClick={handleBuyNow}
                disabled={!inStock}
                style={{ flex: 1 }}
              >
                <Zap size={18} /> Buy Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className="trust-badges">
              <div className="trust-badge">
                <Truck size={18} />
                <div>
                  <p>Free Delivery</p>
                  <small>On orders above ₹999</small>
                </div>
              </div>
              <div className="trust-badge">
                <RotateCcw size={18} />
                <div>
                  <p>Easy Returns</p>
                  <small>7-day return policy</small>
                </div>
              </div>
              <div className="trust-badge">
                <Shield size={18} />
                <div>
                  <p>Secure Payment</p>
                  <small>100% safe checkout</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Reviews Section ─────────────────────────────── */}
        <div className="reviews-section">
          <h2 className="section-title">Customer Reviews</h2>

          {/* Rating Summary */}
          <div className="review-summary">
            <div className="avg-rating">
              <span className="avg-number">{product.rating?.toFixed(1) || '0.0'}</span>
              <StarRating rating={product.rating} size={24} />
              <p>{product.numReviews} reviews</p>
            </div>
          </div>

          {/* Review List */}
          {product.reviews?.length === 0 ? (
            <div className="no-reviews">
              <p>No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            <div className="review-list">
              {product.reviews?.map((review) => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-avatar">{review.name?.charAt(0).toUpperCase()}</div>
                    <div className="reviewer-info">
                      <strong>{review.name}</strong>
                      <div className="review-meta">
                        <StarRating rating={review.rating} size={13} />
                        <span>{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>
          )}

          {/* Write Review Form */}
          <div className="write-review">
            <h3>Write a Review</h3>
            {!isAuthenticated ? (
              <Alert type="info" message="Please login to write a review." />
            ) : (
              <form onSubmit={handleSubmitReview} className="review-form">
                <div className="form-group">
                  <label className="form-label">Your Rating</label>
                  <StarInput value={reviewRating} onChange={setReviewRating} />
                </div>
                <div className="form-group">
                  <label className="form-label">Your Review</label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Share your experience with this product..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={4}
                  />
                </div>
                {reviewError && <Alert type="error" message={reviewError} />}
                <button type="submit" className="btn btn-primary" disabled={reviewLoading}>
                  {reviewLoading ? <div className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : <Send size={16} />}
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
