import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">🌊 ShopWave</Link>
            <p>Your one-stop destination for quality products at unbeatable prices. Shop smart, live better.</p>
            <div className="footer-socials">
              <a href="#!" aria-label="Facebook">📘</a>
              <a href="#!" aria-label="Twitter">🐦</a>
              <a href="#!" aria-label="Instagram">📸</a>
              <a href="#!" aria-label="YouTube">📺</a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <Link to="/">All Products</Link>
            <Link to="/?category=Electronics">Electronics</Link>
            <Link to="/?category=Clothing">Clothing</Link>
            <Link to="/?featured=true">Featured</Link>
            <Link to="/?sort=popular">Best Sellers</Link>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/profile">My Profile</Link>
            <Link to="/orders">My Orders</Link>
            <Link to="/cart">Shopping Cart</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <a href="#!">Help Center</a>
            <a href="#!">Shipping Policy</a>
            <a href="#!">Returns & Refunds</a>
            <a href="#!">Privacy Policy</a>
            <a href="#!">Terms of Service</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} ShopWave. All rights reserved.</p>
          <div className="payment-icons">
            <span>💳</span>
            <span>🏦</span>
            <span>📱</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
