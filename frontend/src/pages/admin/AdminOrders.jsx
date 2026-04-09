import React, { useState, useEffect } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { adminAPI } from '../../utils/api';
import { formatPrice, formatDate, getErrorMessage } from '../../utils/helpers';
import { Spinner, Pagination, Alert, StatusBadge, ButtonSpinner } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import './AdminPages.css';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// Inline status update dropdown per row
const StatusUpdater = ({ order, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (status) => {
    setLoading(true);
    setOpen(false);
    try {
      await adminAPI.updateOrderStatus(order._id, { orderStatus: status });
      toast.success(`Order marked as ${status}`);
      onUpdate();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        className="btn btn-outline btn-sm"
        onClick={() => setOpen(o => !o)}
        disabled={loading}
        style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
      >
        {loading ? <ButtonSpinner /> : null}
        Update <ChevronDown size={12} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
          zIndex: 100, minWidth: '140px', overflow: 'hidden',
        }}>
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => handleUpdate(s)}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '0.625rem 0.875rem', background: 'none', border: 'none',
                fontSize: '0.82rem', fontWeight: 500, cursor: 'pointer',
                color: order.orderStatus === s ? 'var(--accent)' : 'var(--text-primary)',
                backgroundColor: order.orderStatus === s ? 'rgba(249,115,22,0.06)' : 'transparent',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.target.style.background = 'var(--bg-muted)'}
              onMouseLeave={e => e.target.style.background = order.orderStatus === s ? 'rgba(249,115,22,0.06)' : 'transparent'}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getAllOrders({ page, limit: 20, status: statusFilter || undefined });
      setOrders(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  // Client-side search filter
  const filtered = orders.filter(o =>
    !search ||
    o._id.toLowerCase().includes(search.toLowerCase()) ||
    o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title={`Orders (${total})`}>
      <div className="admin-toolbar">
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
          <div className="admin-search">
            <Search size={16} color="var(--text-muted)" />
            <input
              placeholder="Search by order ID or customer..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}><X size={14} /></button>}
          </div>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {loading ? <Spinner text="Loading orders..." /> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No orders found</td></tr>
                ) : filtered.map(order => (
                  <tr key={order._id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem' }}>
                        #{order._id.slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{order.user?.name || 'N/A'}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{order.user?.email}</p>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{order.orderItems?.length}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}> items</span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatPrice(order.totalPrice)}</td>
                    <td>
                      <div>
                        <span className="badge badge-gray">{order.paymentMethod}</span>
                        <div style={{ marginTop: '3px' }}>
                          <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                            {order.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td><StatusBadge status={order.orderStatus} /></td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {formatDate(order.createdAt)}
                    </td>
                    <td>
                      <StatusUpdater order={order} onUpdate={fetchOrders} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
