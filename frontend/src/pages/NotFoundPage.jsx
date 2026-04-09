import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div style={{
    minHeight: 'calc(100vh - 68px)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '2rem',
  }}>
    <div style={{ fontSize: '7rem', lineHeight: 1, marginBottom: '1rem' }}>🌊</div>
    <h1 style={{ fontSize: 'clamp(4rem, 12vw, 8rem)', fontWeight: 800, color: 'var(--border)', lineHeight: 1, margin: 0 }}>404</h1>
    <h2 style={{ fontSize: '1.5rem', marginTop: '0.5rem', marginBottom: '0.75rem' }}>Page Not Found</h2>
    <p style={{ color: 'var(--text-secondary)', maxWidth: '360px', marginBottom: '2rem' }}>
      The page you're looking for doesn't exist or has been moved.
    </p>
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
      <Link to="/" className="btn btn-primary btn-lg">🏠 Go Home</Link>
      <Link to="/" className="btn btn-outline btn-lg">Browse Products</Link>
    </div>
  </div>
);

export default NotFoundPage;
