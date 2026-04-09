import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, getProductImage } from '../utils/helpers';
import { EmptyState, Spinner } from '../components/common/UIComponents';
import './CartPage.css';

const CartPage = () => {
  const { items, loading, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const shippingPrice = cartTotal > 999 ? 0 : 99;
  const taxPrice      = Math.round(cartTotal * 0.18 * 100) / 100;
  const totalPrice    = cartTotal + shippingPrice + taxPrice;

  if (loading) return <Spinner text="Loading cart..." />;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Shopping Cart</h1>
          {items.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={clearCart}>
              <Trash2 size={14} /> Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon="🛒"
            title="Your cart is empty"
            description="Looks like you haven't added anything yet."
            action={<Link to="/" className="btn btn-primary btn-lg">Start Shopping</Link>}
          />
        ) : (
          <div className="cart-layout">
            {/* Cart Items */}
            <div className="cart-items">
              {items.map((item) => {
                if (!item.product) return null;
                const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
                const image = getProductImage(item.product);

                return (
                  <div key={item.product._id} className="cart-item">
                    <Link to={`/products/${item.product._id}`} className="cart-item-img-wrap">
                      <img src={image} alt={item.product.name} className="cart-item-img" />
                    </Link>

                    <div className="cart-item-info">
                      <Link to={`/products/${item.product._id}`} className="cart-item-name">
                        {item.product.name}
                      </Link>
                      <p className="cart-item-category">{item.product.category}</p>
                      <div className="cart-item-price">{formatPrice(price)}</div>

                      {item.product.stock < 5 && item.product.stock > 0 && (
                        <span className="low-stock-warning">
                          <Tag size={12} /> Only {item.product.stock} left!
                        </span>
                      )}
                    </div>

                    <div className="cart-item-controls">
                      <div className="qty-control">
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="cart-item-subtotal">
                        {formatPrice(price * item.quantity)}
                      </div>

                      <button
                        className="btn btn-ghost remove-btn"
                        onClick={() => removeFromCart(item.product._id)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="cart-summary">
              <div className="summary-card card">
                <div className="summary-header">
                  <ShoppingBag size={20} />
                  <h2>Order Summary</h2>
                </div>

                <div className="summary-lines">
                  <div className="summary-line">
                    <span>Subtotal ({items.reduce((a, i) => a + i.quantity, 0)} items)</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                  <div className="summary-line">
                    <span>Shipping</span>
                    <span className={shippingPrice === 0 ? 'free-text' : ''}>
                      {shippingPrice === 0 ? '🎉 FREE' : formatPrice(shippingPrice)}
                    </span>
                  </div>
                  <div className="summary-line">
                    <span>Tax (18% GST)</span>
                    <span>{formatPrice(taxPrice)}</span>
                  </div>
                </div>

                {cartTotal <= 999 && (
                  <div className="free-shipping-hint">
                    Add {formatPrice(999 - cartTotal)} more for free shipping!
                  </div>
                )}

                <div className="summary-total">
                  <span>Total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>

                <button
                  className="btn btn-primary btn-lg btn-full"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout <ArrowRight size={18} />
                </button>

                <Link to="/" className="btn btn-outline btn-full" style={{ marginTop: '0.625rem', justifyContent: 'center' }}>
                  Continue Shopping
                </Link>
              </div>

              {/* Offers */}
              <div className="cart-offers">
                <div className="offer-item">🚀 <span>Express delivery available</span></div>
                <div className="offer-item">🔒 <span>Secure 256-bit SSL checkout</span></div>
                <div className="offer-item">↩️ <span>Easy 7-day returns</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
