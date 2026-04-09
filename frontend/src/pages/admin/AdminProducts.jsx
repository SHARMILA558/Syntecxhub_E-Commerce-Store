import React, { useState, useEffect, useRef } from 'react';
import { Plus, Pencil, Trash2, Search, X, ImagePlus, Star } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { productAPI } from '../../utils/api';
import { formatPrice, getErrorMessage, CATEGORIES } from '../../utils/helpers';
import { Spinner, Pagination, Alert, ButtonSpinner } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import './AdminPages.css';

const EMPTY_FORM = {
  name: '', description: '', price: '', discountPrice: '',
  category: 'Electronics', brand: '', stock: '', featured: false,
};

const ProductModal = ({ product, onClose, onSave }) => {
  const [form, setForm] = useState(product ? {
    name: product.name, description: product.description,
    price: product.price, discountPrice: product.discountPrice || '',
    category: product.category, brand: product.brand || '',
    stock: product.stock, featured: product.featured,
  } : EMPTY_FORM);
  const [images, setImages]     = useState([]);
  const [preview, setPreview]   = useState(product?.images?.[0]?.url || '');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const fileRef = useRef();

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFile = e => {
    const files = Array.from(e.target.files);
    setImages(files);
    if (files[0]) setPreview(URL.createObjectURL(files[0]));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock || !form.category || !form.description) {
      setError('Please fill all required fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      images.forEach(img => fd.append('images', img));

      if (product) {
        await productAPI.update(product._id, fd);
        toast.success('Product updated!');
      } else {
        await productAPI.create(fd);
        toast.success('Product created!');
      }
      onSave();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Image Upload */}
            <div
              className="image-upload-zone"
              onClick={() => fileRef.current.click()}
              style={{ backgroundImage: preview ? `url(${preview})` : 'none' }}
            >
              {!preview && (
                <div className="image-upload-placeholder">
                  <ImagePlus size={32} strokeWidth={1.5} />
                  <p>Click to upload product images</p>
                  <small>JPG, PNG, WebP up to 5MB</small>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFile} hidden />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input name="name" className="form-input" value={form.name} onChange={handleChange} placeholder="iPhone 15 Pro" required />
              </div>
              <div className="form-group">
                <label className="form-label">Brand</label>
                <input name="brand" className="form-input" value={form.brand} onChange={handleChange} placeholder="Apple" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea name="description" className="form-input form-textarea" value={form.description} onChange={handleChange} placeholder="Describe the product..." required />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input name="price" type="number" min="0" className="form-input" value={form.price} onChange={handleChange} placeholder="99999" required />
              </div>
              <div className="form-group">
                <label className="form-label">Discount Price (₹)</label>
                <input name="discountPrice" type="number" min="0" className="form-input" value={form.discountPrice} onChange={handleChange} placeholder="89999" />
              </div>
              <div className="form-group">
                <label className="form-label">Stock *</label>
                <input name="stock" type="number" min="0" className="form-input" value={form.stock} onChange={handleChange} placeholder="50" required />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select name="category" className="form-select" value={form.category} onChange={handleChange}>
                  {CATEGORIES.filter(c => c !== 'All').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <label className="checkbox-label">
                  <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} />
                  <Star size={14} />
                  Mark as Featured
                </label>
              </div>
            </div>

            {error && <Alert type="error" message={error} />}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <ButtonSpinner /> : null}
              {loading ? 'Saving...' : (product ? 'Update Product' : 'Create Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [modal, setModal]       = useState(null); // null | 'create' | product object
  const [deleting, setDeleting] = useState('');

  const fetchProducts = async (p = page) => {
    try {
      setLoading(true);
      const res = await productAPI.getAll({ page: p, limit: 15, search });
      setProducts(res.data.data);
      setPages(res.data.pages);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, search]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting('');
    }
  };

  return (
    <AdminLayout title="Products">
      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={16} color="var(--text-muted)" />
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={14} /></button>}
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {loading ? <Spinner text="Loading products..." /> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sold</th>
                  <th>Rating</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No products found</td></tr>
                ) : products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={p.images?.[0]?.url || 'https://via.placeholder.com/40'}
                          alt={p.name}
                          style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.85rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-gray">{p.category}</span></td>
                    <td>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: '0.875rem' }}>{formatPrice(p.discountPrice > 0 ? p.discountPrice : p.price)}</p>
                        {p.discountPrice > 0 && <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatPrice(p.price)}</p>}
                      </div>
                    </td>
                    <td>
                      <span className={p.stock === 0 ? 'badge badge-error' : p.stock < 10 ? 'badge badge-warning' : 'badge badge-success'}>
                        {p.stock}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.sold}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.8rem' }}>
                        <Star size={12} fill="#f59e0b" stroke="#f59e0b" />
                        {p.rating?.toFixed(1)}
                      </div>
                    </td>
                    <td>
                      {p.featured
                        ? <span className="badge badge-warning">⭐ Yes</span>
                        : <span className="badge badge-gray">No</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setModal(p)}>
                          <Pencil size={13} />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(p._id, p.name)}
                          disabled={deleting === p._id}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      {modal && (
        <ProductModal
          product={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => fetchProducts()}
        />
      )}
    </AdminLayout>
  );
};

export default AdminProducts;
