import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, CheckCircle, ChevronRight, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, paymentAPI } from '../utils/api';
import { formatPrice, getProductImage, getErrorMessage } from '../utils/helpers';
import { Alert, ButtonSpinner } from '../components/common/UIComponents';
import toast from 'react-hot-toast';
import './CheckoutPage.css';

const STEPS = ['Shipping', 'Payment', 'Review'];

const initialAddress = {
  fullName: '', address: '', city: '', state: '',
  postalCode: '', country: 'India', phone: '',
};

const CheckoutPage = () => {
  const { items, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep]               = useState(0);
  const [shippingAddress, setAddress] = useState({ ...initialAddress, fullName: user?.name || '' });
  const [paymentMethod, setPayment]   = useState('Dummy');
  const [dummyCard, setDummyCard]     = useState({ number: '4111111111111111', expiry: '12/26', cvv: '123', name: user?.name || '' });
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const shippingPrice = cartTotal > 999 ? 0 : 99;
  const taxPrice      = Math.round(cartTotal * 0.18 * 100) / 100;
  const totalPrice    = cartTotal + shippingPrice + taxPrice;

  // ─── Address change handler ──────────────────────────────
  const handleAddrChange = (e) => {
    setAddress(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ─── Validate shipping address ───────────────────────────
  const validateAddress = () => {
    const required = ['fullName', 'address', 'city', 'state', 'postalCode', 'phone'];
    for (const field of required) {
      if (!shippingAddress[field]?.trim()) {
        setError(`Please fill in: ${field.replace(/([A-Z])/g, ' $1')}`);
        return false;
      }
    }
    if (!/^\d{6}$/.test(shippingAddress.postalCode)) {
      setError('Postal code must be 6 digits');
      return false;
    }
    if (!/^\d{10}$/.test(shippingAddress.phone)) {
      setError('Phone number must be 10 digits');
      return false;
    }
    setError('');
    return true;
  };

  // ─── Place order ─────────────────────────────────────────
  const placeOrder = async () => {
    try {
      setLoading(true);
      setError('');

      let paymentResult = {};

      // Process dummy payment
      if (paymentMethod === 'Dummy') {
        const payRes = await paymentAPI.dummy({
          amount: totalPrice,
          cardNumber: dummyCard.number.replace(/\s/g, ''),
        });
        paymentResult = payRes.data.data;
      }

      // Build order items
      const orderItems = items.map(item => ({
        product: item.product._id,
        name: item.product.name,
        image: getProductImage(item.product),
        price: item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price,
        quantity: item.quantity,
      }));

      const res = await orderAPI.create({
        orderItems,
        shippingAddress,
        paymentMethod,
        paymentResult,
      });

      await clearCart();
      navigate(`/order-success/${res.data.data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      toast.error('Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="page">
      <div className="container">
        <h1 className="checkout-title">Checkout</h1>

        {/* Step Indicator */}
        <div className="step-indicator">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <button
                className={`step-item ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}
                onClick={() => i < step && setStep(i)}
              >
                <span className="step-num">
                  {i < step ? <CheckCircle size={16} /> : i + 1}
                </span>
                <span className="step-label">{s}</span>
              </button>
              {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          {/* ─── Left: Steps ─── */}
          <div className="checkout-steps">

            {/* STEP 0: Shipping */}
            {step === 0 && (
              <div className="checkout-card card">
                <div className="checkout-card-header">
                  <MapPin size={20} />
                  <h2>Shipping Address</h2>
                </div>
                <div className="checkout-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input name="fullName" value={shippingAddress.fullName} onChange={handleAddrChange} className="form-input" placeholder="John Doe" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input name="phone" value={shippingAddress.phone} onChange={handleAddrChange} className="form-input" placeholder="10-digit mobile number" maxLength={10} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Street Address *</label>
                    <input name="address" value={shippingAddress.address} onChange={handleAddrChange} className="form-input" placeholder="House/Flat No., Street, Locality" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input name="city" value={shippingAddress.city} onChange={handleAddrChange} className="form-input" placeholder="Mumbai" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input name="state" value={shippingAddress.state} onChange={handleAddrChange} className="form-input" placeholder="Maharashtra" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Postal Code *</label>
                      <input name="postalCode" value={shippingAddress.postalCode} onChange={handleAddrChange} className="form-input" placeholder="400001" maxLength={6} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <input name="country" value={shippingAddress.country} onChange={handleAddrChange} className="form-input" />
                    </div>
                  </div>
                  {error && <Alert type="error" message={error} />}
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() => { if (validateAddress()) { setStep(1); setError(''); } }}
                  >
                    Continue to Payment <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: Payment */}
            {step === 1 && (
              <div className="checkout-card card">
                <div className="checkout-card-header">
                  <CreditCard size={20} />
                  <h2>Payment Method</h2>
                </div>

                {/* Payment Method Selection */}
                <div className="payment-options">
                  {[
                    { value: 'Dummy', label: 'Credit / Debit Card', icon: '💳' },
                    { value: 'COD', label: 'Cash on Delivery', icon: '💵' },
                  ].map(opt => (
                    <label key={opt.value} className={`payment-option ${paymentMethod === opt.value ? 'selected' : ''}`}>
                      <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={(e) => setPayment(e.target.value)} />
                      <span className="payment-icon">{opt.icon}</span>
                      <span className="payment-label">{opt.label}</span>
                    </label>
                  ))}
                </div>

                {/* Card Details (Dummy) */}
                {paymentMethod === 'Dummy' && (
                  <div className="card-details">
                    <div className="dummy-card-visual">
                      <div className="dcv-chip">💳</div>
                      <div className="dcv-number">{dummyCard.number || '•••• •••• •••• ••••'}</div>
                      <div className="dcv-footer">
                        <span>{dummyCard.name || 'CARD HOLDER'}</span>
                        <span>{dummyCard.expiry || 'MM/YY'}</span>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Card Number</label>
                      <input className="form-input" value={dummyCard.number} onChange={e => setDummyCard(p => ({ ...p, number: e.target.value }))} placeholder="4111 1111 1111 1111" maxLength={19} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Cardholder Name</label>
                      <input className="form-input" value={dummyCard.name} onChange={e => setDummyCard(p => ({ ...p, name: e.target.value }))} placeholder="John Doe" />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Expiry Date</label>
                        <input className="form-input" value={dummyCard.expiry} onChange={e => setDummyCard(p => ({ ...p, expiry: e.target.value }))} placeholder="MM/YY" maxLength={5} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">CVV</label>
                        <input className="form-input" value={dummyCard.cvv} onChange={e => setDummyCard(p => ({ ...p, cvv: e.target.value }))} placeholder="123" maxLength={3} type="password" />
                      </div>
                    </div>
                    <div className="test-cards-hint">
                      <strong>Test cards:</strong> Use <code>4111 1111 1111 1111</code> to succeed, <code>4000 0000 0000 0002</code> to decline.
                    </div>
                  </div>
                )}

                {paymentMethod === 'COD' && (
                  <div className="cod-note">
                    <p>Pay with cash upon delivery. No online payment required.</p>
                    <small>COD charges may apply for orders above certain value.</small>
                  </div>
                )}

                {error && <Alert type="error" message={error} />}

                <div className="step-nav">
                  <button className="btn btn-outline" onClick={() => setStep(0)}>Back</button>
                  <button className="btn btn-primary btn-lg" onClick={() => { setError(''); setStep(2); }}>
                    Review Order <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Review & Place */}
            {step === 2 && (
              <div className="checkout-card card">
                <div className="checkout-card-header">
                  <CheckCircle size={20} />
                  <h2>Review Your Order</h2>
                </div>

                {/* Shipping Summary */}
                <div className="review-section">
                  <div className="review-section-header">
                    <h3>Delivering to</h3>
                    <button className="btn btn-ghost btn-sm" onClick={() => setStep(0)}>Edit</button>
                  </div>
                  <div className="review-address">
                    <p><strong>{shippingAddress.fullName}</strong></p>
                    <p>{shippingAddress.address}</p>
                    <p>{shippingAddress.city}, {shippingAddress.state} - {shippingAddress.postalCode}</p>
                    <p>{shippingAddress.country}</p>
                    <p>📱 {shippingAddress.phone}</p>
                  </div>
                </div>

                <div className="review-section">
                  <div className="review-section-header">
                    <h3>Payment</h3>
                    <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>Edit</button>
                  </div>
                  <p className="review-payment">
                    {paymentMethod === 'COD' ? '💵 Cash on Delivery' : `💳 Card ending in ${dummyCard.number?.slice(-4)}`}
                  </p>
                </div>

                {/* Items */}
                <div className="review-section">
                  <h3>Items ({items.length})</h3>
                  <div className="review-items">
                    {items.map(item => {
                      if (!item.product) return null;
                      const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
                      return (
                        <div key={item.product._id} className="review-item">
                          <img src={getProductImage(item.product)} alt={item.product.name} className="review-item-img" />
                          <div className="review-item-info">
                            <p>{item.product.name}</p>
                            <span>Qty: {item.quantity}</span>
                          </div>
                          <span className="review-item-price">{formatPrice(price * item.quantity)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {error && <Alert type="error" message={error} />}

                <div className="step-nav">
                  <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                  <button className="btn btn-primary btn-lg" onClick={placeOrder} disabled={loading}>
                    {loading ? <ButtonSpinner /> : <Lock size={16} />}
                    {loading ? 'Placing Order...' : `Place Order • ${formatPrice(totalPrice)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ─── Right: Order Summary ─── */}
          <div className="checkout-summary">
            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Price Breakdown</h3>
              <div className="summary-lines">
                <div className="summary-line">
                  <span>Subtotal</span><span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="summary-line">
                  <span>Shipping</span>
                  <span style={{ color: shippingPrice === 0 ? 'var(--success)' : 'inherit' }}>
                    {shippingPrice === 0 ? 'FREE' : formatPrice(shippingPrice)}
                  </span>
                </div>
                <div className="summary-line">
                  <span>GST (18%)</span><span>{formatPrice(taxPrice)}</span>
                </div>
                <div className="summary-total">
                  <span>Total</span><span>{formatPrice(totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
