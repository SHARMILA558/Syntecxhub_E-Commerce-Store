import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Eye } from 'lucide-react';
import { orderAPI } from '../utils/api';
import { formatPrice, formatDate, getErrorMessage } from '../utils/helpers';
import { Spinner, Pagination, EmptyState, StatusBadge, Alert } from '../components/common/UIComponents';
import './OrdersPage.css';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const res = await orderAPI.getMyOrders({ page, limit: 10 });
        setOrders(res.data.data);
        setPages(res.data.pages);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [page]);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>My Orders</h1>
          <span className="badge badge-gray">{orders.length} orders</span>
        </div>

        {loading ? <Spinner text="Loading orders..." /> :
         error ? <Alert type="error" message={error} /> :
         orders.length === 0 ? (
          <EmptyState
            icon="📦"
            title="No orders yet"
            description="You haven't placed any orders. Start shopping!"
            action={<Link to="/" className="btn btn-primary">Shop Now</Link>}
          />
         ) : (
          <>
            <div className="orders-list">
              {orders.map(order => (
                <div key={order._id} className="order-card card">
                  <div className="order-card-header">
                    <div className="order-meta">
                      <Package size={16} />
                      <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                      <span className="order-date">{formatDate(order.createdAt)}</span>
                    </div>
                    <StatusBadge status={order.orderStatus} />
                  </div>

                  <div className="order-items-preview">
                    {order.orderItems.slice(0, 3).map((item, i) => (
                      <div key={i} className="order-item-preview">
                        <img src={item.image} alt={item.name} className="oi-img" />
                        <div className="oi-info">
                          <p>{item.name}</p>
                          <span>Qty: {item.quantity} × {formatPrice(item.price)}</span>
                        </div>
                      </div>
                    ))}
                    {order.orderItems.length > 3 && (
                      <p className="more-items">+{order.orderItems.length - 3} more items</p>
                    )}
                  </div>

                  <div className="order-card-footer">
                    <div className="order-totals">
                      <span className="order-total-label">Total</span>
                      <span className="order-total-value">{formatPrice(order.totalPrice)}</span>
                      <span className="order-payment-method">{order.paymentMethod}</span>
                    </div>
                    <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">
                      <Eye size={14} /> View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
