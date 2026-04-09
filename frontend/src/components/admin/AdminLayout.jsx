import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, ArrowLeft,
} from 'lucide-react';
import './AdminLayout.css';

const NAV = [
  { to: '/admin',          icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/admin/products', icon: <Package size={18} />,         label: 'Products'  },
  { to: '/admin/orders',   icon: <ShoppingBag size={18} />,     label: 'Orders'    },
  { to: '/admin/users',    icon: <Users size={18} />,           label: 'Users'     },
];

const AdminLayout = ({ children, title }) => {
  const { pathname } = useLocation();

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <Link to="/" className="admin-logo">🌊 ShopWave</Link>
          <span className="admin-badge">Admin</span>
        </div>

        <nav className="admin-nav">
          {NAV.map(({ to, icon, label }) => {
            const active = to === '/admin' ? pathname === '/admin' : pathname.startsWith(to);
            return (
              <Link key={to} to={to} className={`admin-nav-link ${active ? 'active' : ''}`}>
                {icon}
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <Link to="/" className="admin-back-link">
          <ArrowLeft size={16} /> Back to Store
        </Link>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {title && (
          <div className="admin-page-header">
            <h1>{title}</h1>
          </div>
        )}
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;
