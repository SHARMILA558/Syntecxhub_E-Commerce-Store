import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Package } from 'lucide-react';
import { orderAPI } from '../utils/api';
import { formatPrice, formatDate, getErrorMessage } from '../utils/helpers';
import { Spinner, Alert, StatusBadge } from '../components/common/UIComponents';

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orderAPI.getById(id)
      .then(r => setOrder(r.data.data))
      .catch(err => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading order..." />;
  if (error) return <div className="page container"><Alert type="error" message={error} /></div>;
  if (!order) return null;

  const { shippingAddress: addr } = order;

  return (
    <div className="page">
      <div className="container">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} /> Back to Orders
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem' }}>Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Placed on {formatDate(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.orderStatus} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card" style={{ padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Package size={18} /> Order Items</h2>
              {order.orderItems.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 0', borderBottom: i < order.orderItems.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <img src={item.image} alt={item.name} style={{ width: 64, height: 64, borderRadius: 'var(--radius)', objectFit: 'cover', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Qty: {item.quantity}</p>
                  </div>
                  <span style={{ fontWeight: 700 }}>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="card" style={{ padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={18} /> Shipping Address</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <strong style={{ color: 'var(--text-primary)' }}>{addr.fullName}</strong><br />
                {addr.address}<br />
                {addr.city}, {addr.state} - {addr.postalCode}<br />
                {addr.country}<br />
                📱 {addr.phone}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CreditCard size={18} /> Order Summary</h2>
            {[
              ['Subtotal', formatPrice(order.itemsPrice)],
              ['Shipping', order.shippingPrice === 0 ? 'FREE' : formatPrice(order.shippingPrice)],
              ['Tax (GST)', formatPrice(order.taxPrice)],
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <span>{label}</span><span>{val}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', paddingTop: '0.75rem', marginTop: '0.25rem', borderTop: '2px solid var(--border)' }}>
              <span>Total</span><span>{formatPrice(order.totalPrice)}</span>
            </div>

            <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'var(--bg-muted)', borderRadius: 'var(--radius)', fontSize: '0.8rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '4px' }}>Payment Method</p>
              <p style={{ color: 'var(--text-secondary)' }}>{order.paymentMethod}</p>
              <p style={{ fontWeight: 600, marginBottom: '4px', marginTop: '0.5rem' }}>Payment Status</p>
              <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>{order.isPaid ? 'Paid' : 'Pending'}</span>
            </div>

            {order.trackingNumber && (
              <div style={{ marginTop: '0.75rem', padding: '0.875rem', background: '#dbeafe', borderRadius: 'var(--radius)', fontSize: '0.82rem', color: '#1e40af' }}>
                <p style={{ fontWeight: 700 }}>Tracking Number</p>
                <p style={{ fontFamily: 'monospace', marginTop: '4px' }}>{order.trackingNumber}</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/" className="btn btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
