// ═══════════════════════════════════════════════════════════
// OrderSuccessPage.jsx
// ═══════════════════════════════════════════════════════════
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle, Package, Truck, Home } from 'lucide-react';
import { orderAPI } from '../utils/api';
import { formatPrice, formatDate } from '../utils/helpers';
import { Spinner } from '../components/common/UIComponents';
import '../pages/OrderSuccessPage.css';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getById(id).then(r => setOrder(r.data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading order..." />;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '600px' }}>
        <div className="success-card card">
          <div className="success-icon-wrap">
            <CheckCircle size={56} color="var(--success)" strokeWidth={1.5} />
          </div>
          <h1>Order Placed!</h1>
          <p className="success-msg">
            Thank you for your purchase. Your order has been confirmed and will be shipped soon.
          </p>

          {order && (
            <div className="order-info-box">
              <div className="order-info-row">
                <span>Order ID</span>
                <span className="order-id-text">#{order._id.slice(-8).toUpperCase()}</span>
              </div>
              <div className="order-info-row">
                <span>Date</span>
                <span>{formatDate(order.createdAt)}</span>
              </div>
              <div className="order-info-row">
                <span>Payment</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="order-info-row">
                <span>Total</span>
                <span className="order-total">{formatPrice(order.totalPrice)}</span>
              </div>
              <div className="order-info-row">
                <span>Status</span>
                <span className="badge badge-warning">{order.orderStatus}</span>
              </div>
            </div>
          )}

          <div className="success-steps">
            <div className="ss-step active"><Package size={20} /><span>Order Confirmed</span></div>
            <div className="ss-line" />
            <div className="ss-step"><Truck size={20} /><span>Shipped</span></div>
            <div className="ss-line" />
            <div className="ss-step"><Home size={20} /><span>Delivered</span></div>
          </div>

          <div className="success-actions">
            <Link to={`/orders/${id}`} className="btn btn-primary btn-lg">Track Order</Link>
            <Link to="/" className="btn btn-outline btn-lg">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
