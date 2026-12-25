import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, Upload, Star, Layers } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { HIGHLIGHT_ICON_OPTIONS } from '../../utils/highlightIcons';
import { isTechProductCategory } from '../../utils/categoryHelpers';

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports', 'Accessories'];

const SPEC_SECTION_PRESETS = [
  'General',
  'Display Features',
  'OS & Processor Features',
  'Camera Features',
  'Battery & Power Features',
  'Dimensions',
  'Memory & Storage Features',
  'Connectivity Features',
  'Call Features',
  'Multimedia Features',
  'Other Details',
];

const emptyForm = {
  name: '',
  description: '',
  price: '',
  compareAtPrice: '',
  category: 'Electronics',
  brand: 'ShopZone',
  stock: '10',
  sku: '',
  rating: '0',
  colorRows: [{ name: '', image: '' }],
  sizeRows: [],
  highlightRows: [],
  specGroupRows: [],
  legacySpecs: [],
  warranty: {
    summary: '',
    serviceType: '',
    covered: '',
    notCovered: '',
  },
  manufacturerInfo: {
    genericName: '',
    countryOfOrigin: '',
    manufacturer: '',
    packer: '',
  },
  isFeatured: false,
  isActive: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('basic');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [productReviews, setProductReviews] = useState([]);
  const [newReview, setNewReview] = useState({ name: '', rating: 5, comment: '' });
  const [reviewSaving, setReviewSaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    api
      .get('/admin/products', { params: { q: q || undefined, category: category !== 'All' ? category : undefined } })
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => showToast('Could not load products', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [q, category]);

  useEffect(() => {
    if (!modalOpen) return;
    const html = document.documentElement;
    html.classList.add('sz-scroll-locked');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      html.classList.remove('sz-scroll-locked');
      document.body.style.overflow = prevOverflow;
    };
  }, [modalOpen]);

  const openCreate = () => {
    setEditingId(null);
    setModalTab('basic');
    setProductReviews([]);
    setNewReview({ name: '', rating: 5, comment: '' });
    setForm({
      ...emptyForm,
      colorRows: [{ name: '', image: '' }],
      sizeRows: [],
      highlightRows: [],
      specGroupRows: [],
      legacySpecs: [],
      warranty: { summary: '', serviceType: '', covered: '', notCovered: '' },
      manufacturerInfo: { genericName: '', countryOfOrigin: '', manufacturer: '', packer: '' },
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setModalTab('basic');
    setProductReviews(p.reviews || []);
    setNewReview({ name: '', rating: 5, comment: '' });

    const colorMap = p.variants?.colorImages || {};
    const existingColors = (p.variants?.colors || []).map((c, idx) => ({
      name: c,
      image: colorMap[c] || p.images?.[idx] || p.images?.[0] || '',
    }));

    const sizePrices = p.variants?.sizePrices || {};
    const sizeCompare = p.variants?.sizeCompareAtPrices || {};
    const existingSizes = (p.variants?.sizes || []).map((s) => ({
      name: s,
      price: sizePrices[s] != null ? String(sizePrices[s]) : '',
      compareAtPrice: sizeCompare[s] != null ? String(sizeCompare[s]) : '',
    }));

    const existingHighlights = (p.highlights || []).map((h) => ({
      icon: h.icon || 'sparkles',
      text: h.text || '',
    }));

    const existingGroups = (p.specGroups || []).map((g) => ({
      title: g.title || '',
      items: (g.items || []).map((i) => ({ label: i.label || '', value: i.value || '' })),
    }));

    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      category: p.category,
      brand: p.brand || '',
      stock: String(p.stock),
      sku: p.sku || '',
      rating: p.rating != null ? String(p.rating) : '0',
      colorRows: existingColors.length ? existingColors : [{ name: 'Default', image: p.images?.[0] || '' }],
      sizeRows: existingSizes,
      highlightRows: existingHighlights,
      specGroupRows: existingGroups,
      legacySpecs: p.specs || [],
      warranty: {
        summary: p.warranty?.summary || '',
        serviceType: p.warranty?.serviceType || '',
        covered: p.warranty?.covered || '',
        notCovered: p.warranty?.notCovered || '',
      },
      manufacturerInfo: {
        genericName: p.manufacturerInfo?.genericName || '',
        countryOfOrigin: p.manufacturerInfo?.countryOfOrigin || '',
        manufacturer: p.manufacturerInfo?.manufacturer || '',
        packer: p.manufacturerInfo?.packer || '',
      },
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false,
    });
    setModalOpen(true);
  };

  // Color rows
  const updateColorRow = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      colorRows: prev.colorRows.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };
  const addColorRow = () => setForm((prev) => ({ ...prev, colorRows: [...prev.colorRows, { name: '', image: '' }] }));
  const removeColorRow = (idx) => {
    setForm((prev) =>
      prev.colorRows.length <= 1 ? prev : { ...prev, colorRows: prev.colorRows.filter((_, i) => i !== idx) }
    );
  };

  // Size rows
  const updateSizeRow = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      sizeRows: prev.sizeRows.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };
  const addSizeRow = () => {
    setForm((prev) => ({
      ...prev,
      sizeRows: [...prev.sizeRows, { name: '', price: prev.price || '', compareAtPrice: prev.compareAtPrice || '' }],
    }));
  };
  const removeSizeRow = (idx) => setForm((prev) => ({ ...prev, sizeRows: prev.sizeRows.filter((_, i) => i !== idx) }));

  // Highlight rows
  const addHighlightRow = () => {
    setForm((prev) => ({ ...prev, highlightRows: [...prev.highlightRows, { icon: 'sparkles', text: '' }] }));
  };
  const updateHighlightRow = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      highlightRows: prev.highlightRows.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };
  const removeHighlightRow = (idx) => {
    setForm((prev) => ({ ...prev, highlightRows: prev.highlightRows.filter((_, i) => i !== idx) }));
  };

  // Spec Group (section-by-section) rows
  const addSpecGroup = (title = '') => {
    setForm((prev) => ({
      ...prev,
      specGroupRows: [...prev.specGroupRows, { title, items: [{ label: '', value: '' }] }],
    }));
  };
  const updateSpecGroupTitle = (gIdx, title) => {
    setForm((prev) => ({
      ...prev,
      specGroupRows: prev.specGroupRows.map((g, i) => (i === gIdx ? { ...g, title } : g)),
    }));
  };
  const removeSpecGroup = (gIdx) => {
    setForm((prev) => ({
      ...prev,
      specGroupRows: prev.specGroupRows.filter((_, i) => i !== gIdx),
    }));
  };
  const addSpecGroupItem = (gIdx) => {
    setForm((prev) => ({
      ...prev,
      specGroupRows: prev.specGroupRows.map((g, i) =>
        i === gIdx ? { ...g, items: [...g.items, { label: '', value: '' }] } : g
      ),
    }));
  };
  const updateSpecGroupItem = (gIdx, iIdx, field, value) => {
    setForm((prev) => ({
      ...prev,
      specGroupRows: prev.specGroupRows.map((g, gi) =>
        gi === gIdx
          ? { ...g, items: g.items.map((it, ii) => (ii === iIdx ? { ...it, [field]: value } : it)) }
          : g
      ),
    }));
  };
  const removeSpecGroupItem = (gIdx, iIdx) => {
    setForm((prev) => ({
      ...prev,
      specGroupRows: prev.specGroupRows.map((g, gi) =>
        gi === gIdx ? { ...g, items: g.items.filter((_, ii) => ii !== iIdx) } : g
      ),
    }));
  };

  const importLegacySpecs = () => {
    if (!form.legacySpecs?.length) return;
    setForm((prev) => ({
      ...prev,
      specGroupRows: [
        ...prev.specGroupRows,
        {
          title: 'General Specifications',
          items: prev.legacySpecs.map((s) => ({ label: s.label, value: s.value })),
        },
      ],
      legacySpecs: [],
    }));
    showToast('Imported specifications into editable section!');
  };

  // Upload image for color row
  const handleUploadColor = async (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingIdx(idx);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const { data } = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateColorRow(idx, 'image', data.url);
      showToast('Variant image uploaded');
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploadingIdx(null);
      e.target.value = '';
    }
  };

  // Admin review actions
  const handleAddAdminReview = async () => {
    if (!editingId) return;
    if (!newReview.name.trim() || !newReview.comment.trim()) {
      showToast('Enter reviewer name and comment', 'error');
      return;
    }
    setReviewSaving(true);
    try {
      const { data } = await api.post(`/admin/products/${editingId}/reviews`, {
        name: newReview.name.trim(),
        rating: Number(newReview.rating),
        comment: newReview.comment.trim(),
      });
      setProductReviews(data.product.reviews || []);
      setForm((prev) => ({ ...prev, rating: String(data.product.rating ?? 0) }));
      setNewReview({ name: '', rating: 5, comment: '' });
      setProducts((prev) => prev.map((p) => (p._id === editingId ? data.product : p)));
      showToast('Review added & rating recalculated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add review', 'error');
    } finally {
      setReviewSaving(false);
    }
  };

  const handleDeleteAdminReview = async (reviewId) => {
    if (!editingId) return;
    try {
      const { data } = await api.delete(`/admin/products/${editingId}/reviews/${reviewId}`);
      setProductReviews(data.product.reviews || []);
      setForm((prev) => ({ ...prev, rating: String(data.product.rating ?? 0) }));
      setProducts((prev) => prev.map((p) => (p._id === editingId ? data.product : p)));
      showToast('Review removed');
    } catch {
      showToast('Could not delete review', 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const validColors = form.colorRows
      .map((r) => ({ name: r.name.trim(), image: r.image.trim() }))
      .filter((r) => r.name);

    if (validColors.length === 0) {
      setModalTab('basic');
      showToast('Please add at least one color variant name.', 'error');
      return;
    }
    const missingImg = validColors.find((r) => !r.image);
    if (missingImg) {
      setModalTab('basic');
      showToast(`Please add an image URL or upload for color "${missingImg.name}".`, 'error');
      return;
    }

    const colorImages = {};
    const gallery = [];
    validColors.forEach((r) => {
      colorImages[r.name] = r.image;
      if (!gallery.includes(r.image)) gallery.push(r.image);
    });

    const validSizes = form.sizeRows
      .map((r) => ({
        name: r.name.trim(),
        price: r.price !== '' ? Number(r.price) : null,
        compareAtPrice: r.compareAtPrice !== '' ? Number(r.compareAtPrice) : null,
      }))
      .filter((r) => r.name);

    const sizePrices = {};
    const sizeCompareAtPrices = {};
    validSizes.forEach((s) => {
      if (s.price != null && !Number.isNaN(s.price)) sizePrices[s.name] = s.price;
      if (s.compareAtPrice != null && !Number.isNaN(s.compareAtPrice)) {
        sizeCompareAtPrices[s.name] = s.compareAtPrice;
      }
    });

    const cleanHighlights = form.highlightRows
      .filter((h) => h.text.trim())
      .map((h) => ({ icon: h.icon || 'sparkles', text: h.text.trim() }));

    const cleanSpecGroups = form.specGroupRows
      .map((g) => ({
        title: g.title.trim(),
        items: (g.items || [])
          .filter((i) => i.label.trim() && i.value.trim())
          .map((i) => ({ label: i.label.trim(), value: i.value.trim() })),
      }))
      .filter((g) => g.title && g.items.length > 0);

    // Flatten groups to legacy specs too only if legacy empty
    const flatSpecs =
      form.legacySpecs?.length > 0
        ? form.legacySpecs
        : cleanSpecGroups.flatMap((g) => g.items);

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      category: form.category,
      brand: form.brand.trim() || 'ShopZone',
      stock: Number(form.stock),
      sku: form.sku.trim(),
      rating: form.rating !== '' ? Math.max(0, Math.min(5, Number(form.rating) || 0)) : 0,
      images: gallery,
      variants: {
        colors: validColors.map((c) => c.name),
        sizes: validSizes.map((s) => s.name),
        colorImages,
        sizePrices,
        sizeCompareAtPrices,
      },
      highlights: cleanHighlights,
      specGroups: cleanSpecGroups,
      specs: flatSpecs,
      warranty: {
        summary: form.warranty.summary.trim(),
        serviceType: form.warranty.serviceType.trim(),
        covered: form.warranty.covered.trim(),
        notCovered: form.warranty.notCovered.trim(),
      },
      manufacturerInfo: {
        genericName: form.manufacturerInfo.genericName.trim(),
        countryOfOrigin: form.manufacturerInfo.countryOfOrigin.trim(),
        manufacturer: form.manufacturerInfo.manufacturer.trim(),
        packer: form.manufacturerInfo.packer.trim(),
      },
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        showToast('Product updated');
      } else {
        await api.post('/admin/products', payload);
        showToast('Product created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/products/${p._id}`);
      showToast('Product deleted');
      load();
    } catch {
      showToast('Failed to delete product', 'error');
    }
  };

  const isTechProduct = isTechProductCategory(form.category);

  const MODAL_TABS = [
    { key: 'basic', label: 'Basic & Variants' },
    { key: 'specs', label: isTechProduct ? 'Highlights & Details' : 'All Details' },
    ...(isTechProduct ? [{ key: 'warranty', label: 'Warranty & Info' }] : []),
    { key: 'reviews', label: `Reviews (${productReviews.length})` },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold h3 mb-1">Products</h1>
          <p className="text-muted small mb-0">
            Manage catalog, variants, highlights, grouped specs, warranty, and reviews.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-sz-primary py-2">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="sz-card p-3 mb-4 d-flex flex-wrap gap-2 align-items-center">
        <div className="position-relative flex-grow-1" style={{ minWidth: 220 }}>
          <Search size={16} className="text-muted position-absolute top-50 start-0 translate-middle-y ms-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, SKU, or brand..."
            className="form-control sz-input ps-5 py-2"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="form-select sz-input py-2"
          style={{ width: 'auto', minWidth: 170 }}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="sz-card overflow-hidden">
        <div className="table-responsive">
          <table className="table mb-0 sz-admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-5 text-muted">Loading catalog...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-5 text-muted">No products found.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={p.images?.[0]}
                          alt={p.name}
                          className="rounded-3 border"
                          style={{ width: 46, height: 46, objectFit: 'cover', background: '#f6f7f9' }}
                        />
                        <div className="min-w-0">
                          <div className="fw-semibold small d-flex align-items-center gap-1">
                            {p.name}
                            {p.isFeatured && <Star size={12} fill="#f59e0b" color="#f59e0b" />}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                            {p.brand} · {p.sku}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge rounded-pill bg-light text-dark border">{p.category}</span></td>
                    <td className="fw-bold sz-tabular">₹{Number(p.price).toFixed(2)}</td>
                    <td className="sz-tabular">
                      <span
                        className={`badge rounded-pill ${
                          p.stock === 0
                            ? 'bg-danger-subtle text-danger'
                            : p.stock <= 10
                            ? 'bg-warning-subtle text-warning-emphasis'
                            : 'bg-success-subtle text-success'
                        }`}
                      >
                        {p.stock} in stock
                      </span>
                    </td>
                    <td>
                      <span className={`sz-status-badge ${p.isActive ? 'sz-status-delivered' : 'sz-status-pending'}`}>
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="btn btn-sm btn-light border rounded-circle me-1 p-2"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="btn btn-sm btn-light border text-danger rounded-circle p-2"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Tabbed Modal */}
      {modalOpen && (
        <>
          <div className="sz-drawer-backdrop" onClick={() => setModalOpen(false)} />
          <div
            className="position-fixed top-50 start-50 translate-middle bg-white rounded-4 border shadow-lg d-flex flex-column overflow-hidden"
            style={{ width: 'min(820px, calc(100vw - 20px))', height: 'min(90vh, 760px)', zIndex: 1070 }}
          >
            {/* Header */}
            <div className="p-3 p-md-4 pb-2 border-bottom bg-white">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">{editingId ? 'Edit Product' : 'Add New Product'}</h5>
                <button type="button" className="sz-icon-btn" onClick={() => setModalOpen(false)}>
                  <X size={19} />
                </button>
              </div>
              <div className="sz-details-tabs">
                {MODAL_TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setModalTab(t.key)}
                    className={`sz-details-tab ${modalTab === t.key ? 'active' : ''}`}
                    style={{ padding: '0.42rem 0.9rem', fontSize: '0.82rem' }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Form Body */}
            <form
              onSubmit={handleSave}
              className="d-flex flex-column flex-grow-1"
              style={{ minHeight: 0, overflow: 'hidden' }}
            >
              <div
                className="p-3 p-md-4 overflow-auto flex-grow-1"
                style={{ minHeight: 0, overscrollBehavior: 'contain' }}
              >
                {/* TAB 1: BASIC & VARIANTS */}
                {modalTab === 'basic' && (
                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="small fw-medium mb-1">Product Name *</label>
                      <input
                        required
                        className="form-control sz-input"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="small fw-medium mb-1">Category *</label>
                      <select
                        className="form-select sz-input"
                        value={form.category}
                        onChange={(e) => {
                          const nextCat = e.target.value;
                          setForm({ ...form, category: nextCat });
                          if (!isTechProductCategory(nextCat) && modalTab === 'warranty') {
                            setModalTab('basic');
                          }
                        }}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="small fw-medium mb-1">Base Price (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        className="form-control sz-input"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="small fw-medium mb-1">Compare-at Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control sz-input"
                        value={form.compareAtPrice}
                        onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="small fw-medium mb-1">Stock *</label>
                      <input
                        type="number"
                        min="0"
                        required
                        className="form-control sz-input"
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="small fw-medium mb-1">Brand</label>
                      <input
                        className="form-control sz-input"
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="small fw-medium mb-1">SKU</label>
                      <input
                        className="form-control sz-input"
                        placeholder="Auto-generated if blank"
                        value={form.sku}
                        onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      />
                    </div>

                    {/* Mandatory Color Variants */}
                    <div className="col-12">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div>
                          <label className="small fw-semibold mb-0">
                            Color Variants &amp; Images <span className="text-danger">*</span>
                          </label>
                          <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                            At least 1 color required. First image becomes the main cover photo.
                          </div>
                        </div>
                        <button type="button" onClick={addColorRow} className="btn-sz-soft py-1 px-3 small">
                          <Plus size={14} /> Add Color
                        </button>
                      </div>
                      <div className="d-flex flex-column gap-2 p-3 rounded-4 border" style={{ background: '#f8fafc' }}>
                        {form.colorRows.map((row, idx) => (
                          <div className="d-flex flex-wrap flex-sm-nowrap gap-2 align-items-center" key={idx}>
                            <img
                              src={row.image || '/images/product-headphones.jpg'}
                              alt={row.name || `Variant ${idx + 1}`}
                              className="rounded-3 border bg-white flex-shrink-0"
                              style={{ width: 42, height: 42, objectFit: 'cover' }}
                            />
                            <input
                              required
                              className="form-control sz-input py-2"
                              style={{ maxWidth: 165 }}
                              placeholder="Color (e.g. Black)"
                              value={row.name}
                              onChange={(e) => updateColorRow(idx, 'name', e.target.value)}
                            />
                            <input
                              required
                              className="form-control sz-input py-2 flex-grow-1"
                              placeholder="Image URL (https://... or /images/...)"
                              value={row.image}
                              onChange={(e) => updateColorRow(idx, 'image', e.target.value)}
                            />
                            <label className="btn-sz-outline py-2 px-3 mb-0 flex-shrink-0 small" style={{ cursor: 'pointer' }}>
                              <Upload size={14} /> {uploadingIdx === idx ? '...' : 'Upload'}
                              <input type="file" accept="image/*" hidden onChange={(e) => handleUploadColor(idx, e)} />
                            </label>
                            {form.colorRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeColorRow(idx)}
                                className="btn btn-sm btn-light border text-danger rounded-circle p-2 flex-shrink-0"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Optional Size / Price Options */}
                    <div className="col-12">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div>
                          <label className="small fw-semibold mb-0">Size / Price Options (Optional)</label>
                          <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                            Each size can have its own price (e.g. 256 GB / 512 GB or S / M / L).
                          </div>
                        </div>
                        <button type="button" onClick={addSizeRow} className="btn-sz-soft py-1 px-3 small">
                          <Plus size={14} /> Add Size
                        </button>
                      </div>
                      {form.sizeRows.length > 0 && (
                        <div className="d-flex flex-column gap-2 p-3 rounded-4 border" style={{ background: '#f8fafc' }}>
                          {form.sizeRows.map((row, idx) => (
                            <div className="d-flex flex-wrap flex-sm-nowrap gap-2 align-items-center" key={idx}>
                              <input
                                required
                                className="form-control sz-input py-2"
                                placeholder="Size (e.g. M, 512 GB)"
                                value={row.name}
                                onChange={(e) => updateSizeRow(idx, 'name', e.target.value)}
                              />
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className="form-control sz-input py-2"
                                placeholder="Price (₹)"
                                value={row.price}
                                onChange={(e) => updateSizeRow(idx, 'price', e.target.value)}
                              />
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className="form-control sz-input py-2"
                                placeholder="Compare-at (₹)"
                                value={row.compareAtPrice}
                                onChange={(e) => updateSizeRow(idx, 'compareAtPrice', e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={() => removeSizeRow(idx)}
                                className="btn btn-sm btn-light border text-danger rounded-circle p-2 flex-shrink-0"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <label className="small fw-semibold mb-1">Description *</label>
                      <textarea
                        rows={3}
                        required
                        className="form-control sz-input"
                        placeholder="Short overview shown right below the product title and price"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>

                    <div className="col-12 d-flex flex-wrap gap-4">
                      <div className="form-check form-switch">
                        <input
                          id="featSwitch"
                          type="checkbox"
                          className="form-check-input"
                          checked={form.isFeatured}
                          onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                        />
                        <label htmlFor="featSwitch" className="form-check-label small fw-medium">Featured on Home</label>
                      </div>
                      <div className="form-check form-switch">
                        <input
                          id="activeSwitch"
                          type="checkbox"
                          className="form-check-input"
                          checked={form.isActive}
                          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                        />
                        <label htmlFor="activeSwitch" className="form-check-label small fw-medium">Visible in Store</label>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: PRODUCT HIGHLIGHTS & SPECS (Tech) OR SIMPLE ALL DETAILS (Non-Tech) */}
                {modalTab === 'specs' && (
                  <div className="d-flex flex-column gap-4">
                    {/* Product Highlights Builder — Mobiles, Laptops & Electronics ONLY */}
                    {isTechProduct && (
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div>
                          <label className="small fw-bold mb-0">Product Highlights</label>
                          <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                            Key bullet highlights with icons shown in the top accordion (e.g. &ldquo;12 GB RAM | 512 GB ROM&rdquo;).
                          </div>
                        </div>
                        <button type="button" onClick={addHighlightRow} className="btn-sz-soft py-1 px-3 small">
                          <Plus size={14} /> Add Highlight
                        </button>
                      </div>

                      {form.highlightRows.length === 0 ? (
                        <div className="p-3 rounded-4 border text-muted small" style={{ background: '#f8fafc' }}>
                          No highlights added yet. Click <strong>Add Highlight</strong> to add key features.
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-2 p-3 rounded-4 border" style={{ background: '#f8fafc' }}>
                          {form.highlightRows.map((h, idx) => (
                            <div className="d-flex flex-wrap flex-sm-nowrap gap-2 align-items-center" key={idx}>
                              <select
                                className="form-select sz-input py-2"
                                style={{ maxWidth: 185 }}
                                value={h.icon}
                                onChange={(e) => updateHighlightRow(idx, 'icon', e.target.value)}
                              >
                                {HIGHLIGHT_ICON_OPTIONS.map((opt) => (
                                  <option key={opt.key} value={opt.key}>{opt.label}</option>
                                ))}
                              </select>
                              <input
                                className="form-control sz-input py-2 flex-grow-1"
                                placeholder="e.g. 8000 mAh Battery"
                                value={h.text}
                                onChange={(e) => updateHighlightRow(idx, 'text', e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={() => removeHighlightRow(idx)}
                                className="btn btn-sm btn-light border text-danger rounded-circle p-2 flex-shrink-0"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    )}

                    {/* All Details — Grouped Specs for Tech, Simple Key-Value Details for Non-Tech */}
                    <div>
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                          <label className="small fw-bold mb-0">
                            {isTechProduct ? 'All Details — Specification Sections' : 'All Details'}
                          </label>
                          <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                            {isTechProduct
                              ? 'Organize technical details by section (Display Features, Battery, Camera, General, etc.).'
                              : 'Add simple product details shown under All details (e.g. Material, Capacity, Dimensions).'}
                          </div>
                        </div>
                        <button type="button" onClick={() => addSpecGroup(isTechProduct ? '' : 'Product Details')} className="btn-sz-primary py-1 px-3 small">
                          <Plus size={14} /> {isTechProduct ? 'Add Section' : 'Add Details Group'}
                        </button>
                      </div>

                      {/* Quick section preset chips (Electronics / Mobiles / Laptops ONLY) */}
                      {isTechProduct && (
                      <div className="d-flex flex-wrap gap-1 mb-3">
                        {SPEC_SECTION_PRESETS.filter(
                          (preset) => !form.specGroupRows.some((g) => g.title.toLowerCase() === preset.toLowerCase())
                        )
                          .slice(0, 7)
                          .map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => addSpecGroup(preset)}
                              className="badge rounded-pill bg-white text-secondary border px-2 py-1 fw-medium"
                              style={{ cursor: 'pointer', fontSize: '0.72rem' }}
                            >
                              + {preset}
                            </button>
                          ))}
                      </div>
                      )}

                      {form.legacySpecs?.length > 0 && form.specGroupRows.length === 0 && (
                        <div className="alert alert-info rounded-4 py-2 px-3 small d-flex flex-wrap justify-content-between align-items-center gap-2 border-0">
                          <span>
                            This product has <strong>{form.legacySpecs.length}</strong> flat spec row(s). Move them into a grouped section to organize them cleanly.
                          </span>
                          <button type="button" onClick={importLegacySpecs} className="btn btn-sm btn-primary rounded-pill px-3">
                            <Layers size={13} className="me-1" /> Import Flat Specs
                          </button>
                        </div>
                      )}

                      {form.specGroupRows.length === 0 ? (
                        <div className="p-3 rounded-4 border text-muted small" style={{ background: '#f8fafc' }}>
                          No specification sections yet. Click a preset pill above or <strong>Add Section</strong>.
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-3">
                          {form.specGroupRows.map((group, gIdx) => (
                            <div key={gIdx} className="p-3 rounded-4 border" style={{ background: '#f8fafc' }}>
                              <div className="d-flex gap-2 align-items-center mb-2">
                                <input
                                  className="form-control sz-input py-2 fw-semibold"
                                  placeholder="Section Title (e.g. Display Features)"
                                  value={group.title}
                                  onChange={(e) => updateSpecGroupTitle(gIdx, e.target.value)}
                                />
                                <button
                                  type="button"
                                  onClick={() => addSpecGroupItem(gIdx)}
                                  className="btn-sz-outline py-2 px-3 small flex-shrink-0"
                                >
                                  <Plus size={13} /> Row
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeSpecGroup(gIdx)}
                                  className="btn btn-sm btn-light border text-danger rounded-circle p-2 flex-shrink-0"
                                  title="Delete section"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>

                              <div className="d-flex flex-column gap-2">
                                {group.items.map((item, iIdx) => (
                                  <div className="d-flex flex-wrap flex-sm-nowrap gap-2 align-items-center" key={iIdx}>
                                    <input
                                      className="form-control sz-input py-2 bg-white"
                                      style={{ maxWidth: 210 }}
                                      placeholder="Label (e.g. Resolution)"
                                      value={item.label}
                                      onChange={(e) => updateSpecGroupItem(gIdx, iIdx, 'label', e.target.value)}
                                    />
                                    <input
                                      className="form-control sz-input py-2 bg-white flex-grow-1"
                                      placeholder="Value (e.g. 2772 × 1272 pixels)"
                                      value={item.value}
                                      onChange={(e) => updateSpecGroupItem(gIdx, iIdx, 'value', e.target.value)}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeSpecGroupItem(gIdx, iIdx)}
                                      className="btn btn-sm btn-light border text-danger rounded-circle p-1 flex-shrink-0"
                                    >
                                      <X size={13} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: WARRANTY & MANUFACTURER INFO (Tech categories ONLY) */}
                {modalTab === 'warranty' && isTechProduct && (
                  <div className="d-flex flex-column gap-4">
                    <div>
                      <h6 className="fw-bold mb-3">Warranty</h6>
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="small fw-medium mb-1">Warranty Summary</label>
                          <textarea
                            rows={2}
                            className="form-control sz-input"
                            placeholder="1 Year Manufacturer Warranty for Device and 6 Months Manufacturer Warranty for Inbox Accessories"
                            value={form.warranty.summary}
                            onChange={(e) =>
                              setForm({ ...form, warranty: { ...form.warranty, summary: e.target.value } })
                            }
                          />
                        </div>
                        <div className="col-12">
                          <label className="small fw-medium mb-1">Warranty Service Type</label>
                          <input
                            className="form-control sz-input"
                            placeholder="e.g. Authorized Service Center / Carry-in"
                            value={form.warranty.serviceType}
                            onChange={(e) =>
                              setForm({ ...form, warranty: { ...form.warranty, serviceType: e.target.value } })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="small fw-medium mb-1">Covered in Warranty</label>
                          <input
                            className="form-control sz-input"
                            placeholder="e.g. Manufacturing defects"
                            value={form.warranty.covered}
                            onChange={(e) =>
                              setForm({ ...form, warranty: { ...form.warranty, covered: e.target.value } })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="small fw-medium mb-1">Not Covered in Warranty</label>
                          <input
                            className="form-control sz-input"
                            placeholder="e.g. Physical or liquid damage"
                            value={form.warranty.notCovered}
                            onChange={(e) =>
                              setForm({ ...form, warranty: { ...form.warranty, notCovered: e.target.value } })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <hr className="my-0" />

                    <div>
                      <h6 className="fw-bold mb-3">Manufacturer Info</h6>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="small fw-medium mb-1">Generic Name</label>
                          <input
                            className="form-control sz-input"
                            placeholder="e.g. Mobiles"
                            value={form.manufacturerInfo.genericName}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                manufacturerInfo: { ...form.manufacturerInfo, genericName: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="small fw-medium mb-1">Country of Origin</label>
                          <input
                            className="form-control sz-input"
                            placeholder="e.g. India"
                            value={form.manufacturerInfo.countryOfOrigin}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                manufacturerInfo: { ...form.manufacturerInfo, countryOfOrigin: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="col-12">
                          <label className="small fw-medium mb-1">Name and address of the Manufacturer</label>
                          <textarea
                            rows={2}
                            className="form-control sz-input"
                            placeholder="Company name & full address"
                            value={form.manufacturerInfo.manufacturer}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                manufacturerInfo: { ...form.manufacturerInfo, manufacturer: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="col-12">
                          <label className="small fw-medium mb-1">Name and address of the Packer</label>
                          <textarea
                            rows={2}
                            className="form-control sz-input"
                            placeholder="Company name & full address"
                            value={form.manufacturerInfo.packer}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                manufacturerInfo: { ...form.manufacturerInfo, packer: e.target.value },
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: REVIEWS & RATING */}
                {modalTab === 'reviews' && (
                  <div className="d-flex flex-column gap-4">
                    <div style={{ maxWidth: 240 }}>
                      <label className="small fw-semibold mb-1">Product Rating (0 – 5)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        className="form-control sz-input"
                        value={form.rating}
                        onChange={(e) => setForm({ ...form, rating: e.target.value })}
                      />
                    </div>

                    {!editingId ? (
                      <div className="p-3 rounded-4 border text-muted small" style={{ background: '#f8fafc' }}>
                        Save the product first, then open <strong>Edit</strong> to add or manage customer reviews.
                      </div>
                    ) : (
                      <div className="p-3 rounded-4 border d-flex flex-column gap-3" style={{ background: '#f8fafc' }}>
                        <div className="small fw-semibold">
                          Customer Reviews ({productReviews.length})
                        </div>

                        {productReviews.length > 0 && (
                          <div className="d-flex flex-column gap-2" style={{ maxHeight: 220, overflowY: 'auto' }}>
                            {productReviews.map((rev) => (
                              <div
                                key={rev._id}
                                className="bg-white rounded-3 border p-2 px-3 d-flex justify-content-between align-items-start gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="d-flex align-items-center gap-2 mb-1">
                                    <span className="small fw-semibold">{rev.name}</span>
                                    <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis sz-tabular d-inline-flex align-items-center gap-1">
                                      <Star size={11} fill="#f59e0b" color="#f59e0b" /> {rev.rating}
                                    </span>
                                  </div>
                                  <div className="small text-secondary">{rev.comment}</div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAdminReview(rev._id)}
                                  className="btn btn-sm btn-light border text-danger rounded-circle p-1 flex-shrink-0"
                                  title="Delete review"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="pt-2 border-top">
                          <div className="small fw-medium text-muted mb-2">Add Customer Review</div>
                          <div className="row g-2 align-items-end">
                            <div className="col-sm-5">
                              <input
                                className="form-control sz-input py-2"
                                placeholder="Customer name"
                                value={newReview.name}
                                onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                              />
                            </div>
                            <div className="col-sm-3">
                              <select
                                className="form-select sz-input py-2"
                                value={newReview.rating}
                                onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                              >
                                {[5, 4, 3, 2, 1].map((n) => (
                                  <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                                ))}
                              </select>
                            </div>
                            <div className="col-sm-4">
                              <button
                                type="button"
                                disabled={reviewSaving}
                                onClick={handleAddAdminReview}
                                className="btn-sz-outline w-100 py-2 small"
                              >
                                <Plus size={14} /> {reviewSaving ? 'Adding...' : 'Add Review'}
                              </button>
                            </div>
                            <div className="col-12">
                              <input
                                className="form-control sz-input py-2"
                                placeholder="Review comment..."
                                value={newReview.comment}
                                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sticky Footer */}
              <div className="p-3 px-md-4 border-top bg-white d-flex justify-content-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-sz-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-sz-primary">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
