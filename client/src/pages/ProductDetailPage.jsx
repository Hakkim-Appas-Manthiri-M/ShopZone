import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  ChevronRight,
  ChevronDown,
  Check,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import { getHighlightIcon } from '../utils/highlightIcons';
import { isTechProductCategory } from '../utils/categoryHelpers';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, openDrawer } = useCart();
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [highlightsOpen, setHighlightsOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [detailTab, setDetailTab] = useState('specs');

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    setQty(1);
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setSelectedColor(data.product.variants?.colors?.[0] || '');
        setSelectedSize(data.product.variants?.sizes?.[0] || '');
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-6">
            <div className="sz-skeleton" style={{ aspectRatio: '1/1' }} />
          </div>
          <div className="col-lg-6">
            <div className="sz-skeleton mb-3" style={{ height: 22, width: '35%' }} />
            <div className="sz-skeleton mb-3" style={{ height: 42, width: '85%' }} />
            <div className="sz-skeleton mb-4" style={{ height: 28, width: '30%' }} />
            <div className="sz-skeleton" style={{ height: 120, width: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center my-5">
        <h3 className="fw-bold mb-2">Product not found</h3>
        <p className="text-muted mb-4">This item may have been removed or moved.</p>
        <Link to="/shop" className="btn-sz-primary">Back to Shop</Link>
      </div>
    );
  }

  const saved = isWishlisted(product._id);
  const sizePriceMap = product.variants?.sizePrices;
  const sizeCompareMap = product.variants?.sizeCompareAtPrices;
  const activePrice =
    selectedSize && sizePriceMap && sizePriceMap[selectedSize] != null
      ? Number(sizePriceMap[selectedSize])
      : Number(product.price);
  const activeCompareAtPrice =
    selectedSize && sizeCompareMap && sizeCompareMap[selectedSize] != null
      ? Number(sizeCompareMap[selectedSize])
      : product.compareAtPrice != null
      ? Number(product.compareAtPrice)
      : null;
  const discountPct =
    activeCompareAtPrice && activeCompareAtPrice > activePrice
      ? Math.round(((activeCompareAtPrice - activePrice) / activeCompareAtPrice) * 100)
      : 0;

  const COLOR_SWATCHES = {
    'Pearl White': '#f3f4f6',
    'Slate Gray': '#64748b',
    Midnight: '#0f172a',
    'Titanium Stone': '#b8b2a6',
    Obsidian: '#111827',
    'Mist Blue': '#93b4d0',
    'White / Sand': '#e7dfd1',
    Chalk: '#efede8',
    Stone: '#a8a29e',
    'Warm Taupe': '#9c8b7e',
    Charcoal: '#334155',
    Ivory: '#f5f0e6',
    'Matte Cream': '#ede7da',
    'Pure White': '#ffffff',
    'Stone Gray': '#8b8f94',
    'Chalk White': '#f4f4f2',
    'Tortoiseshell / Gold': '#6f4222',
    Champagne: '#dfc6a4',
    'Heather Oatmeal': '#d6cbb9',
    'Mist Gray': '#b8bec5',
    Navy: '#1e3a5f',
    'White / Brass': '#e5c07b',
    'Sand / Brass': '#d4be98',
    'Sage Mist': '#9cb1a2',
    'Silver / Slate Blue': '#647da0',
  };

  const getColorImage = (prod, colorName) => {
    if (!prod || !colorName) return null;
    const map = prod.variants?.colorImages;
    return map && typeof map === 'object' ? map[colorName] || null : null;
  };

  const handleSelectColor = (colorName) => {
    setSelectedColor(colorName);
    const matchedUrl = getColorImage(product, colorName);
    if (matchedUrl && Array.isArray(product.images)) {
      const foundIdx = product.images.indexOf(matchedUrl);
      if (foundIdx > -1) setActiveImg(foundIdx);
    }
  };

  const handleSelectThumb = (idx) => {
    setActiveImg(idx);
    const imgUrl = product.images?.[idx];
    const map = product.variants?.colorImages;
    if (imgUrl && map && typeof map === 'object') {
      const matchedColor = Object.entries(map).find(([, url]) => url === imgUrl)?.[0];
      if (matchedColor) setSelectedColor(matchedColor);
    }
  };

  const handleAddToCart = (buyNow = false) => {
    if (product.stock <= 0) {
      showToast('Out of stock', 'error');
      return;
    }
    const activeImageUrl =
      getColorImage(product, selectedColor) || product.images?.[activeImg] || product.images?.[0];
    addItem(product, qty, {
      color: selectedColor,
      size: selectedSize,
      image: activeImageUrl,
      price: activePrice,
      compareAtPrice: activeCompareAtPrice,
    });
    if (buyNow) {
      navigate('/checkout');
    } else {
      showToast(`Added ${qty} × ${product.name}`);
      openDrawer();
    }
  };

  const handleWishlist = async () => {
    if (!user) {
      showToast('Sign in to save wishlist items', 'info');
      navigate('/login');
      return;
    }
    const added = await toggleWishlist(product._id);
    showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProduct(data.product);
      setReviewComment('');
      showToast('Thank you for your review!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not post review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container py-3 py-md-5 overflow-hidden">
      {/* Breadcrumbs */}
      <nav className="d-flex align-items-center gap-1 gap-sm-2 small text-muted mb-3 mb-md-4 flex-wrap">
        <Link to="/" className="text-decoration-none text-muted">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="text-decoration-none text-muted">Shop</Link>
        <ChevronRight size={14} />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="text-decoration-none text-muted">
          {product.category}
        </Link>
        <ChevronRight size={14} />
        <span className="text-dark fw-medium text-truncate" style={{ maxWidth: '100%' }}>{product.name}</span>
      </nav>

      <div className="row g-4 g-lg-5">
        {/* Image Gallery */}
        <div className="col-lg-6 min-w-0">
          <div
            className="rounded-4 overflow-hidden border position-relative"
            style={{ background: '#f6f7f9', aspectRatio: '1/1' }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={getColorImage(product, selectedColor) || product.images?.[activeImg] || 'default'}
                src={getColorImage(product, selectedColor) || product.images?.[activeImg] || '/images/product-headphones.jpg'}
                alt={`${product.name}${selectedColor ? ` — ${selectedColor}` : ''}`}
                initial={{ opacity: 0.25, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25, scale: 0.99 }}
                transition={{ duration: 0.26, ease: 'easeOut' }}
                className="w-100 h-100 d-block"
                style={{ objectFit: 'cover' }}
              />
            </AnimatePresence>
          </div>

          {product.images?.length > 1 && (
            <div className="d-flex flex-wrap gap-2 mt-3">
              {product.images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => handleSelectThumb(i)}
                  className={`p-0 rounded-3 overflow-hidden border ${activeImg === i ? 'border-dark border-2 shadow-sm' : ''}`}
                  style={{ width: 76, height: 76, background: '#f6f7f9', transition: 'transform 0.15s ease' }}
                >
                  <img src={img} alt="" className="w-100 h-100" style={{ objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="col-lg-6 min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="sz-eyebrow">{product.brand}</span>
              <span
                className="badge rounded-pill"
                style={{
                  background: product.stock > 0 ? '#ecfdf5' : '#fef2f2',
                  color: product.stock > 0 ? '#047857' : '#b91c1c',
                }}
              >
                {product.stock > 5 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
              </span>
            </div>

            <h1 className="fw-bold mb-2" style={{ fontSize: 'clamp(1.45rem, 4.5vw, 2.35rem)', lineHeight: 1.2, wordBreak: 'break-word' }}>
              {product.name}
            </h1>

            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <div className="d-flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={16}
                    fill={s <= Math.round(product.rating) ? '#f59e0b' : 'none'}
                    color="#f59e0b"
                  />
                ))}
              </div>
              <span className="small fw-semibold sz-tabular">{Number(product.rating).toFixed(1)}</span>
              <span className="small text-muted">({product.numReviews} reviews)</span>
              {product.sku && <span className="small text-muted">SKU: {product.sku}</span>}
            </div>

            <div className="d-flex flex-wrap align-items-baseline gap-2 gap-sm-3 mb-4">
              <motion.span
                key={activePrice}
                initial={{ opacity: 0.35, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="fw-bold sz-tabular"
                style={{ fontSize: 'clamp(1.5rem, 6vw, 2rem)', color: '#059669' }}
              >
                ₹{activePrice.toFixed(2)}
              </motion.span>
              {activeCompareAtPrice && activeCompareAtPrice > activePrice && (
                <>
                  <span className="text-muted text-decoration-line-through sz-tabular" style={{ fontSize: 'clamp(0.95rem, 3.8vw, 1.2rem)' }}>
                    ₹{activeCompareAtPrice.toFixed(2)}
                  </span>
                  <span className="badge rounded-pill bg-success-subtle text-success fw-bold px-2 py-1">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
              {product.description}
            </p>

            {/* Color Variants */}
            {product.variants?.colors?.length > 0 && (
              <div className="mb-3">
                <div className="small fw-semibold mb-2">
                  Color: <span className="text-muted fw-normal">{selectedColor}</span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {product.variants.colors.map((c) => {
                    const swatch = COLOR_SWATCHES[c];
                    const isSelected = selectedColor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleSelectColor(c)}
                        className={`btn-sz-soft ${isSelected ? 'active' : ''}`}
                      >
                        {swatch && (
                          <span
                            className="rounded-circle border flex-shrink-0"
                            style={{
                              width: 13,
                              height: 13,
                              backgroundColor: swatch,
                              borderColor: isSelected ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.18)',
                            }}
                          />
                        )}
                        {isSelected && <Check size={13} />} {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Variants */}
            {product.variants?.sizes?.length > 0 && (
              <div className="mb-4">
                <div className="small fw-semibold mb-2">
                  Option / Size: <span className="text-muted fw-normal">{selectedSize}</span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {product.variants.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`btn-sz-soft ${selectedSize === s ? 'active' : ''}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Action Buttons */}
            <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
              <div className="sz-qty py-1 px-1">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Minus size={15} />
                </button>
                <span className="sz-tabular fs-6 px-2">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}>
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAddToCart(false)}
                className="btn-sz-primary flex-grow-1 py-3"
              >
                <ShoppingBag size={17} /> Add to Bag
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className="sz-icon-btn border"
                style={{ width: 50, height: 50 }}
                aria-label="Toggle wishlist"
              >
                <Heart size={20} color={saved ? '#ef4444' : '#0f172a'} fill={saved ? '#ef4444' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="btn-sz-accent w-100 py-3 mb-4"
            >
              Buy Now — Express Checkout
            </button>

            {/* Guarantees */}
            <div className="row g-2 pt-3 border-top">
              {[
                { icon: Truck, label: 'Free shipping over ₹50' },
                { icon: RotateCcw, label: '30-day easy returns' },
                { icon: ShieldCheck, label: '2-year quality warranty' },
              ].map((g) => (
                <div className="col-sm-4" key={g.label}>
                  <div className="d-flex align-items-center gap-2 small text-muted p-2 rounded-3" style={{ background: '#f8fafc' }}>
                    <g.icon size={15} className="flex-shrink-0" style={{ color: '#059669' }} />
                    <span>{g.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Redesigned Product Highlights, All Details (Section-by-Section), and Customer Reviews */}
      <div className="mt-5 d-flex flex-column gap-4">
        {/* 1. Product Highlights (Collapsible) — shown ONLY for Mobiles, Laptops & Electronics */}
        {isTechProductCategory(product.category) && (
        <section className="sz-pd-section">
          <button
            type="button"
            className="sz-pd-accordion-btn"
            onClick={() => setHighlightsOpen((o) => !o)}
            aria-expanded={highlightsOpen}
          >
            <div>
              <h5 className="fw-bold mb-0">Product highlights</h5>
              {!highlightsOpen && (
                <div className="text-muted small mt-1">Key product attributes and feature details</div>
              )}
            </div>
            <span className={`sz-pd-chevron-pill ${highlightsOpen ? 'open' : ''}`}>
              <ChevronDown size={18} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {highlightsOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="px-3 px-md-4 pb-4 pt-1 border-top">
                  {product.highlights?.length > 0 ? (
                    <div className="d-flex flex-column gap-3 pt-3">
                      {product.highlights.map((h, idx) => {
                        const Icon = getHighlightIcon(h.icon, h.text);
                        return (
                          <div key={idx} className="d-flex align-items-center gap-3">
                            <span className="sz-highlight-icon">
                              <Icon size={20} strokeWidth={1.9} />
                            </span>
                            <span className="fw-medium" style={{ color: '#1e293b', fontSize: '0.96rem', lineHeight: 1.45 }}>
                              {h.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-muted small pt-3">
                      No key highlights added for this product yet.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        )}

        {/* 2. All Details — Tech items get Specs/Warranty/Manufacturer tabs; normal items show only All details */}
        <section className="sz-pd-section">
          <button
            type="button"
            className="sz-pd-accordion-btn"
            onClick={() => setDetailsOpen((o) => !o)}
            aria-expanded={detailsOpen}
          >
            <h5 className="fw-bold mb-0">All details</h5>
            <span className={`sz-pd-chevron-pill ${detailsOpen ? 'open' : ''}`}>
              <ChevronDown size={18} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {detailsOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="px-3 px-md-4 pb-4 pt-3 border-top">
                  {isTechProductCategory(product.category) ? (
                    <>
                      {/* Horizontal Pill Tabs (Electronics / Mobiles / Laptops only) */}
                      <div className="sz-details-tabs mb-4">
                        {[
                          { key: 'specs', label: 'Specifications' },
                          { key: 'warranty', label: 'Warranty' },
                          { key: 'manufacturer', label: 'Manufacturer info' },
                        ].map((t) => (
                          <button
                            key={t.key}
                            type="button"
                            onClick={() => setDetailTab(t.key)}
                            className={`sz-details-tab ${detailTab === t.key ? 'active' : ''}`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {/* Tab Content */}
                      {detailTab === 'specs' && (() => {
                        const groups =
                          product.specGroups?.length > 0
                            ? product.specGroups
                            : product.specs?.length > 0
                            ? [{ title: 'General Specifications', items: product.specs }]
                            : [];

                        if (groups.length === 0) {
                          return (
                            <p className="text-muted small mb-0">
                              No detailed specifications added for this product yet.
                            </p>
                          );
                        }

                        return (
                          <div className="d-flex flex-column gap-4">
                            {groups.map((group, gIdx) => (
                              <div key={gIdx}>
                                <div className="sz-spec-group-title">{group.title}</div>
                                <div className="sz-spec-grid">
                                  {(group.items || []).map((item, iIdx) => {
                                    const isFull =
                                      (item.value || '').length > 44 ||
                                      (group.items.length === 1 && iIdx === 0);
                                    return (
                                      <div
                                        key={iIdx}
                                        className={`sz-spec-item ${isFull ? 'full' : ''}`}
                                      >
                                        <div className="sz-spec-label">{item.label}</div>
                                        <div className="sz-spec-value">{item.value}</div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}

                      {detailTab === 'warranty' && (() => {
                        const w = product.warranty || {};
                        const hasAny = w.summary || w.serviceType || w.covered || w.notCovered;
                        if (!hasAny) {
                          return (
                            <p className="text-muted small mb-0">
                              No warranty details added for this product yet.
                            </p>
                          );
                        }
                        return (
                          <div className="d-flex flex-column gap-3">
                            {w.summary && (
                              <div>
                                <div className="sz-spec-group-title mb-1">Warranty Summary</div>
                                <p className="sz-spec-value mb-0">{w.summary}</p>
                              </div>
                            )}
                            <div className="sz-spec-grid">
                              {w.serviceType && (
                                <div className="sz-spec-item full">
                                  <div className="sz-spec-label">Warranty Service Type</div>
                                  <div className="sz-spec-value">{w.serviceType}</div>
                                </div>
                              )}
                              {w.covered && (
                                <div className="sz-spec-item">
                                  <div className="sz-spec-label">Covered in Warranty</div>
                                  <div className="sz-spec-value">{w.covered}</div>
                                </div>
                              )}
                              {w.notCovered && (
                                <div className="sz-spec-item">
                                  <div className="sz-spec-label">Not Covered in Warranty</div>
                                  <div className="sz-spec-value">{w.notCovered}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {detailTab === 'manufacturer' && (() => {
                        const m = product.manufacturerInfo || {};
                        const hasAny = m.genericName || m.countryOfOrigin || m.manufacturer || m.packer;
                        if (!hasAny) {
                          return (
                            <p className="text-muted small mb-0">
                              No manufacturer information added for this product yet.
                            </p>
                          );
                        }
                        return (
                          <div className="sz-spec-grid">
                            {m.genericName && (
                              <div className="sz-spec-item">
                                <div className="sz-spec-label">Generic Name</div>
                                <div className="sz-spec-value">{m.genericName}</div>
                              </div>
                            )}
                            {m.countryOfOrigin && (
                              <div className="sz-spec-item">
                                <div className="sz-spec-label">Country of Origin</div>
                                <div className="sz-spec-value">{m.countryOfOrigin}</div>
                              </div>
                            )}
                            {m.manufacturer && (
                              <div className="sz-spec-item full">
                                <div className="sz-spec-label">Name and address of the Manufacturer</div>
                                <div className="sz-spec-value">{m.manufacturer}</div>
                              </div>
                            )}
                            {m.packer && (
                              <div className="sz-spec-item full">
                                <div className="sz-spec-label">Name and address of the Packer</div>
                                <div className="sz-spec-value">{m.packer}</div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </>
                  ) : (
                    (() => {
                      const items =
                        product.specGroups?.length > 0
                          ? product.specGroups.flatMap((g) => g.items || [])
                          : product.specs || [];

                      if (items.length === 0) {
                        return (
                          <p className="text-muted small mb-0">
                            No additional product details added yet.
                          </p>
                        );
                      }

                      return (
                        <div className="sz-spec-grid">
                          {items.map((item, iIdx) => {
                            const isFull =
                              (item.value || '').length > 44 ||
                              (items.length === 1 && iIdx === 0);
                            return (
                              <div
                                key={iIdx}
                                className={`sz-spec-item ${isFull ? 'full' : ''}`}
                              >
                                <div className="sz-spec-label">{item.label}</div>
                                <div className="sz-spec-value">{item.value}</div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* 3. Customer Reviews (Dedicated section right after All details) */}
        <section className="sz-pd-section p-3 p-md-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div>
              <h5 className="fw-bold mb-1">Customer Reviews</h5>
              <div className="d-flex align-items-center gap-2">
                <div className="d-flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={15}
                      fill={s <= Math.round(product.rating || 0) ? '#f59e0b' : 'none'}
                      color="#f59e0b"
                    />
                  ))}
                </div>
                <span className="fw-bold small sz-tabular">{Number(product.rating || 0).toFixed(1)}</span>
                <span className="text-muted small">
                  based on {product.reviews?.length || 0} review{product.reviews?.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              <div className="d-flex flex-column gap-3">
                {product.reviews?.length === 0 && (
                  <div className="p-4 rounded-4 border text-muted small" style={{ background: '#f8fafc' }}>
                    Be the first to review this product!
                  </div>
                )}
                {product.reviews?.map((r, i) => (
                  <div className="p-3 p-md-4 rounded-4 border" style={{ background: '#fafbfe' }} key={r._id || i}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white"
                          style={{ width: 28, height: 28, fontSize: '0.72rem', background: '#0f172a' }}
                        >
                          {(r.name || 'U').charAt(0).toUpperCase()}
                        </span>
                        <span className="fw-semibold small">{r.name}</span>
                      </div>
                      <span className="badge rounded-pill bg-success-subtle text-success sz-tabular d-inline-flex align-items-center gap-1 px-2 py-1">
                        {r.rating} <Star size={11} fill="#f59e0b" color="#f59e0b" />
                      </span>
                    </div>
                    <p className="text-secondary small mb-0" style={{ lineHeight: 1.6 }}>
                      {r.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="p-4 rounded-4 border h-100" style={{ background: '#f8fafc' }}>
                <h6 className="fw-bold mb-3">Write a Review</h6>
                {user ? (
                  <form onSubmit={handleReviewSubmit}>
                    <div className="mb-3">
                      <label className="small fw-medium mb-1 d-block">Your Rating</label>
                      <div className="d-flex gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setReviewRating(s)}
                            className="border-0 bg-transparent p-1"
                          >
                            <Star
                              size={22}
                              fill={s <= reviewRating ? '#f59e0b' : 'none'}
                              color="#f59e0b"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="small fw-medium mb-1 d-block">Comment</label>
                      <textarea
                        rows={3}
                        required
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share what you liked about this product..."
                        className="form-control sz-input"
                      />
                    </div>
                    <button type="submit" disabled={submittingReview} className="btn-sz-primary w-100">
                      {submittingReview ? 'Submitting...' : 'Post Review'}
                    </button>
                  </form>
                ) : (
                  <div className="small text-muted">
                    Please <Link to="/login" className="fw-semibold">login</Link> to leave a verified review.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-5 pt-4 border-top">
          <h3 className="fw-bold mb-4">You may also like</h3>
          <div className="row g-4 sz-mobile-slider sz-mobile-slider-products">
            {related.map((p, i) => (
              <div className="col-6 col-md-3" key={p._id}>
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
