import React from 'react';
import { ChevronLeft, ChevronRight, Star, PackageOpen } from 'lucide-react';

// ─── Spinner ─────────────────────────────────────────────────────────────────
export const Spinner = ({ size = 'md', text = '' }) => (
  <div className="loading-container">
    <div className={`spinner ${size === 'sm' ? 'spinner-sm' : ''}`} />
    {text && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{text}</p>}
  </div>
);

// ─── Inline Spinner (for buttons) ────────────────────────────────────────────
export const ButtonSpinner = () => (
  <div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} />
);

// ─── Pagination ───────────────────────────────────────────────────────────────
export const Pagination = ({ page, pages, onPageChange }) => {
  if (pages <= 1) return null;

  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, page - delta); i <= Math.min(pages - 1, page + delta); i++) {
      range.push(i);
    }

    if (page - delta > 2) rangeWithDots.push(1, '...');
    else rangeWithDots.push(1);

    rangeWithDots.push(...range);

    if (page + delta < pages - 1) rangeWithDots.push('...', pages);
    else if (pages > 1) rangeWithDots.push(pages);

    return rangeWithDots;
  };

  return (
    <div className="pagination">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {getPageNumbers().map((num, idx) =>
        num === '...' ? (
          <span key={`dots-${idx}`} style={{ padding: '0 0.25rem', color: 'var(--text-muted)' }}>…</span>
        ) : (
          <button
            key={num}
            className={`pagination-btn ${page === num ? 'active' : ''}`}
            onClick={() => onPageChange(num)}
          >
            {num}
          </button>
        )
      )}

      <button
        className="pagination-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

// ─── Star Rating Display ──────────────────────────────────────────────────────
export const StarRating = ({ rating = 0, size = 16, showCount = false, count = 0 }) => {
  const stars = Array.from({ length: 5 }, (_, i) => {
    if (i + 1 <= Math.floor(rating)) return 'full';
    if (i < rating) return 'half';
    return 'empty';
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      {stars.map((type, i) => (
        <Star
          key={i}
          size={size}
          fill={type !== 'empty' ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
          strokeWidth={1.5}
        />
      ))}
      {showCount && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '4px' }}>
          ({count})
        </span>
      )}
    </div>
  );
};

// ─── Interactive Star Rating (for review form) ────────────────────────────────
export const StarInput = ({ value, onChange }) => {
  const [hovered, setHovered] = React.useState(0);

  return (
    <div style={{ display: 'flex', gap: '4px', cursor: 'pointer' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={28}
          fill={(hovered || value) >= star ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
          strokeWidth={1.5}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          style={{ transition: 'transform 0.15s', transform: hovered >= star ? 'scale(1.15)' : 'scale(1)' }}
        />
      ))}
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
  <div className="empty-state">
    <div style={{ fontSize: '3.5rem' }}>{icon || <PackageOpen size={56} strokeWidth={1} color="var(--text-muted)" />}</div>
    <h3>{title || 'Nothing here yet'}</h3>
    {description && <p>{description}</p>}
    {action && <div style={{ marginTop: '0.5rem' }}>{action}</div>}
  </div>
);

// ─── Alert Banner ─────────────────────────────────────────────────────────────
export const Alert = ({ type = 'info', message }) => {
  if (!message) return null;
  const styles = {
    info: { bg: '#dbeafe', color: '#1e40af', border: '#bfdbfe' },
    success: { bg: '#d1fae5', color: '#065f46', border: '#a7f3d0' },
    error: { bg: '#fee2e2', color: '#991b1b', border: '#fecaca' },
    warning: { bg: '#fef3c7', color: '#92400e', border: '#fde68a' },
  };
  const s = styles[type];
  return (
    <div style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      borderRadius: 'var(--radius)', padding: '0.75rem 1rem', fontSize: '0.875rem',
      fontWeight: 500,
    }}>
      {message}
    </div>
  );
};

// ─── Skeleton Card ────────────────────────────────────────────────────────────
export const ProductCardSkeleton = () => (
  <div className="card" style={{ overflow: 'hidden' }}>
    <div className="skeleton" style={{ aspectRatio: '1', borderRadius: 0 }} />
    <div style={{ padding: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div className="skeleton" style={{ height: '12px', width: '50%' }} />
      <div className="skeleton" style={{ height: '16px', width: '90%' }} />
      <div className="skeleton" style={{ height: '14px', width: '70%' }} />
      <div className="skeleton" style={{ height: '20px', width: '60%' }} />
      <div className="skeleton" style={{ height: '34px', marginTop: '4px' }} />
    </div>
  </div>
);

// ─── Order Status Badge ───────────────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const map = {
    Pending:    'badge-warning',
    Processing: 'badge-info',
    Shipped:    'badge-purple',
    Delivered:  'badge-success',
    Cancelled:  'badge-error',
  };
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
};
