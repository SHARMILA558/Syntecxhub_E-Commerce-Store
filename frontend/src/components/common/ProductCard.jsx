import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice, getDiscountPercent, getProductImage, truncateText } from '../../utils/helpers';
import './ProductCard.css';

const StarRating = ({ rating }) => (
  <div className="card-stars">
    <Star size={12} fill={rating > 0 ? '#f59e0b' : 'none'} stroke="#f59e0b" />
    <span>{rating?.toFixed(1) || '0.0'}</span>
  </div>
);

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const image = getProductImage(product);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product._id, 1);
  };

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-card-img-wrap">
        <img src={image} alt={product.name} className="product-card-img" loading="lazy" />
        {discount > 0 && <span className="product-badge discount">{discount}% OFF</span>}
        {product.stock === 0 && <span className="product-badge out-of-stock">Out of Stock</span>}
        <button className="wishlist-btn" aria-label="Add to wishlist" onClick={(e) => e.preventDefault()}>
          <Heart size={16} />
        </button>
      </div>

      <div className="product-card-body">
        <p className="product-category">{product.category}</p>
        <h3 className="product-name">{truncateText(product.name, 45)}</h3>

        <div className="product-meta">
          <StarRating rating={product.rating} />
          <span className="product-reviews">({product.numReviews})</span>
        </div>

        <div className="product-pricing">
          <span className="price-current">{formatPrice(displayPrice)}</span>
          {discount > 0 && (
            <span className="price-original">{formatPrice(product.price)}</span>
          )}
        </div>

        <button
          className={`btn btn-primary btn-sm add-to-cart-btn ${product.stock === 0 ? 'disabled' : ''}`}
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          <ShoppingCart size={14} />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;
