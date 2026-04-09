import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Package, ShoppingBag, DollarSign,
  TrendingUp, ArrowRight,
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { adminAPI } from '../../utils/api';
import { formatPrice, formatDate, getErrorMessage } from '../../utils/helpers';
import { Spinner, StatusBadge, Alert } from '../../components/common/UIComponents';
import '../../components/admin/AdminLayout.css';
import './AdminDashboard.css';

// Simple bar chart rendered with CSS
const BarChart = ({ data }) => {
  if (!data || data.length === 0) return <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No data available</p>;

  const max = Math.max(...data.map(d => d.revenue), 1);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="bar-chart">
      {data.map((d, i) => {
        const pct = (d.revenue / max) * 100;
        return (
          <div key={i} className="bar-group">
            <div className="bar-tooltip">{formatPrice(d.revenue)}</div>
            <div className="bar-wrapper">
              <div className="bar" style={{ height: `${Math.max(pct, 2)}%` }} />
            </div>
            <span className="bar-label">{months[(d._id.month - 1)]}</span>
          </div>
        );
      })}
    </div>
  );
};

// Donut-like status breakdown
const StatusBreakdown = ({ data }) => {
  if (!data || data.length === 0) return null;
  const total = data.reduce((a, d) => a + d.count, 0);
  const colors = { Pending:'#f59e0b', Processing:'#3b82f6', Shipped:'#8b5cf6', Delivered:'#10b981', Cancelled:'#ef4444' };

  return (
    <div className="status-breakdown">
      {data.map(d => (
        <div key={d._id} className="status-row">
          <div className="status-row-label">
            <span className="status-dot" style={{ background: colors[d._id] || '#6b7280' }} />
            <span>{d._id}</span>
          </div>
          <div className="status-bar-wrap">
            <div className="status-bar" style={{ width: `${(d.count / total) * 100}%`, background: colors[d._id] || '#6b7280' }} />
          </div>
          <span className="status-count">{d.count}</span>
        </div>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminAPI.getStats()
      .then(r => setStats(r.data.data))
      .catch(err => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: '💰', color: '#fef3c7', trend: '+12%' },
    { label: 'Total Orders',  value: stats.totalOrders,             icon: '📦', color: '#dbeafe', trend: '+8%'  },
    { label: 'Products',      value: stats.totalProducts,           icon: '🛍️', color: '#d1fae5', trend: '+3%'  },
    { label: 'Customers',     value: stats.totalUsers,              icon: '👥', color: '#ede9fe', trend: '+15%' },
  ] : [];

  return (
    <AdminLayout title="Dashboard">
      {loading ? <Spinner text="Loading dashboard..." /> :
       error ? <Alert type="error" message={error} /> : (
        <>
          {/* Stat Cards */}
          <div className="stat-cards">
            {statCards.map(s => (
              <div key={s.label} className="stat-card">
                <div className="stat-icon" style={{ background: s.color }}>
                  {s.icon}
                </div>
                <div className="stat-info">
                  <p>{s.label}</p>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-trend">
                    <TrendingUp size={11} color="var(--success)" />
                    <span style={{ color: 'var(--success)', fontSize: '0.72rem', fontWeight: 700 }}>{s.trend} this month</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="admin-grid-2" style={{ marginBottom: '1.25rem' }}>
            {/* Revenue Chart */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div className="dashboard-card-header">
                <h2>Monthly Revenue</h2>
                <span className="badge badge-success">Last 6 months</span>
              </div>
              <BarChart data={stats.monthlyRevenue} />
            </div>

            {/* Order Status */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div className="dashboard-card-header">
                <h2>Order Status Breakdown</h2>
              </div>
              <StatusBreakdown data={stats.statusBreakdown} />
            </div>
          </div>

          {/* Bottom Row */}
          <div className="admin-grid-2">
            {/* Recent Orders */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div className="dashboard-card-header">
                <h2>Recent Orders</h2>
                <Link to="/admin/orders" className="btn btn-ghost btn-sm">
                  View all <ArrowRight size={13} />
                </Link>
              </div>
              <div className="recent-orders-list">
                {stats.recentOrders?.map(order => (
                  <div key={order._id} className="recent-order-row">
                    <div className="ro-info">
                      <p className="ro-id">#{order._id.slice(-6).toUpperCase()}</p>
                      <p className="ro-user">{order.user?.name || 'Unknown'}</p>
                    </div>
                    <div className="ro-right">
                      <StatusBadge status={order.orderStatus} />
                      <span className="ro-amount">{formatPrice(order.totalPrice)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Products */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div className="dashboard-card-header">
                <h2>Top Selling Products</h2>
                <Link to="/admin/products" className="btn btn-ghost btn-sm">
                  View all <ArrowRight size={13} />
                </Link>
              </div>
              <div className="top-products-list">
                {stats.topProducts?.map((product, i) => (
                  <div key={product._id} className="top-product-row">
                    <span className="top-product-rank">#{i + 1}</span>
                    <img
                      src={product.images?.[0]?.url || 'https://via.placeholder.com/40'}
                      alt={product.name}
                      className="top-product-img"
                    />
                    <div className="top-product-info">
                      <p>{product.name}</p>
                      <span>{product.category}</span>
                    </div>
                    <div className="top-product-stats">
                      <span className="tp-sold">{product.sold} sold</span>
                      <span className="tp-price">{formatPrice(product.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
