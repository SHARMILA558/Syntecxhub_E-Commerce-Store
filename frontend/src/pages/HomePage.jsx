import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, TrendingUp, Zap, Award } from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import { Pagination, ProductCardSkeleton, EmptyState } from '../components/common/UIComponents';
import { productAPI } from '../utils/api';
import { CATEGORIES, getErrorMessage } from '../utils/helpers';
import './HomePage.css';

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'popular',   label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc',label: 'Price: High to Low' },
  { value: 'rating',    label: 'Top Rated' },
];

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [total, setTotal]         = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Read filters from URL
  const searchQuery = searchParams.get('search') || '';
  const category    = searchParams.get('category') || 'All';
  const sort        = searchParams.get('sort') || 'newest';
  const featured    = searchParams.get('featured') || '';
  const minPrice    = searchParams.get('minPrice') || '';
  const maxPrice    = searchParams.get('maxPrice') || '';

  const [priceRange, setPriceRange] = useState({ min: minPrice, max: maxPrice });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page,
        limit: 12,
        sort,
        ...(searchQuery && { search: searchQuery }),
        ...(category && category !== 'All' && { category }),
        ...(featured && { featured }),
        ...(minPrice && { minPrice }),
        ...(maxPrice && { maxPrice }),
      };
      const res = await productAPI.getAll(params);
      setProducts(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, category, sort, featured, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchProducts]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [searchQuery, category, sort, featured, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const applyPriceFilter = () => {
    const next = new URLSearchParams(searchParams);
    if (priceRange.min) next.set('minPrice', priceRange.min);
    else next.delete('minPrice');
    if (priceRange.max) next.set('maxPrice', priceRange.max);
    else next.delete('maxPrice');
    setSearchParams(next);
    setFiltersOpen(false);
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setPriceRange({ min: '', max: '' });
  };

  const hasFilters = searchQuery || (category && category !== 'All') || featured || minPrice || maxPrice;

  return (
    <div className="home-page">
      {/* ─── Hero Banner ─────────────────────────────────── */}
      {!hasFilters && !searchQuery && (
        <section className="hero">
          <div className="container">
            <div className="hero-content">
              <div className="hero-text">
                <div className="hero-eyebrow">
                  <Zap size={14} /> New Arrivals Every Week
                </div>
                <h1 className="hero-title">
                  Shop the Best.<br />
                  <span className="hero-accent">Wave Your Way.</span>
                </h1>
                <p className="hero-desc">
                  Discover thousands of products across electronics, fashion, books, and more — all with fast delivery and easy returns.
                </p>
                <div className="hero-actions">
                  <button className="btn btn-primary btn-lg" onClick={() => document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' })}>
                    Shop Now
                  </button>
                  <button className="btn btn-outline btn-lg" onClick={() => updateParam('featured', 'true')}>
                    <Award size={18} /> Featured Picks
                  </button>
                </div>
              </div>
              <div className="hero-stats">
                <div className="hero-stat"><span>10K+</span><p>Products</p></div>
                <div className="hero-stat"><span>50K+</span><p>Customers</p></div>
                <div className="hero-stat"><span>4.8★</span><p>Avg Rating</p></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Category Pills ───────────────────────────────── */}
      <div className="category-strip">
        <div className="container">
          <div className="category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${(category || 'All') === cat ? 'active' : ''}`}
                onClick={() => updateParam('category', cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Products Section ─────────────────────────────── */}
      <section id="products-section" className="products-section">
        <div className="container">
          {/* Toolbar */}
          <div className="products-toolbar">
            <div className="toolbar-left">
              {loading ? (
                <div className="skeleton" style={{ height: '22px', width: '140px' }} />
              ) : (
                <p className="results-count">
                  {searchQuery && <><strong>"{searchQuery}"</strong> — </>}
                  <strong>{total}</strong> product{total !== 1 ? 's' : ''} found
                </p>
              )}
              {hasFilters && (
                <button className="clear-filters-btn" onClick={clearAllFilters}>
                  <X size={13} /> Clear filters
                </button>
              )}
            </div>

            <div className="toolbar-right">
              {/* Price Filter */}
              <div className="filter-dropdown-wrap">
                <button
                  className={`toolbar-btn ${filtersOpen ? 'active' : ''}`}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  <SlidersHorizontal size={15} /> Filters
                  {(minPrice || maxPrice) && <span className="filter-dot" />}
                </button>
                {filtersOpen && (
                  <div className="filter-panel">
                    <h4>Price Range (₹)</h4>
                    <div className="price-inputs">
                      <input
                        type="number"
                        placeholder="Min"
                        className="form-input"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange(p => ({ ...p, min: e.target.value }))}
                      />
                      <span>—</span>
                      <input
                        type="number"
                        placeholder="Max"
                        className="form-input"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange(p => ({ ...p, max: e.target.value }))}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <button className="btn btn-primary btn-sm btn-full" onClick={applyPriceFilter}>Apply</button>
                      <button className="btn btn-outline btn-sm" onClick={() => { setPriceRange({ min: '', max: '' }); setFiltersOpen(false); updateParam('minPrice', ''); updateParam('maxPrice', ''); }}>Clear</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sort */}
              <div className="sort-wrap">
                <ChevronDown size={14} className="sort-icon" />
                <select
                  className="sort-select"
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Trending tag if popular sort */}
          {sort === 'popular' && !loading && (
            <div className="trending-banner">
              <TrendingUp size={16} /> Trending products this week
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="products-grid">
              {Array.from({ length: 12 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : error ? (
            <EmptyState
              title="Something went wrong"
              description={error}
              action={<button className="btn btn-primary" onClick={fetchProducts}>Try Again</button>}
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No products found"
              description="Try adjusting your search or filter criteria."
              action={<button className="btn btn-outline" onClick={clearAllFilters}>Clear Filters</button>}
            />
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </div>
      </section>
    </div>
  );
};

export default HomePage;
