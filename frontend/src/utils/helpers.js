// ─── Format currency (Indian Rupees) ─────────────────────────────────────────
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
};

// ─── Truncate text ────────────────────────────────────────────────────────────
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

// ─── Get error message from API response ──────────────────────────────────────
export const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};

// ─── Calculate discount percentage ───────────────────────────────────────────
export const getDiscountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

// ─── Get product image URL ────────────────────────────────────────────────────
export const getProductImage = (product) => {
  return (
    product?.images?.[0]?.url ||
    'https://via.placeholder.com/400x400?text=No+Image'
  );
};

// ─── Format date ──────────────────────────────────────────────────────────────
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateString));
};

// ─── Order status color ───────────────────────────────────────────────────────
export const getStatusColor = (status) => {
  const colors = {
    Pending: '#f59e0b',
    Processing: '#3b82f6',
    Shipped: '#8b5cf6',
    Delivered: '#10b981',
    Cancelled: '#ef4444',
  };
  return colors[status] || '#6b7280';
};

// ─── Star rating array ────────────────────────────────────────────────────────
export const getStarArray = (rating) => {
  return Array.from({ length: 5 }, (_, i) => {
    if (i < Math.floor(rating)) return 'full';
    if (i < rating) return 'half';
    return 'empty';
  });
};

// ─── Categories list ──────────────────────────────────────────────────────────
export const CATEGORIES = [
  'All',
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys',
  'Beauty',
  'Food',
  'Automotive',
  'Other',
];

// ─── Storage helpers ──────────────────────────────────────────────────────────
export const storage = {
  get: (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(key),
};
