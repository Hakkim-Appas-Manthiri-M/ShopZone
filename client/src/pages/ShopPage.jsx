import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';

const ALL_CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Accessories', 'Sports'];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';
  const sort = searchParams.get('sort') || 'featured';
  const deals = searchParams.get('deals') === 'true';
  const inStock = searchParams.get('inStock') === 'true';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Number(searchParams.get('page') || 1);

  const [localSearch, setLocalSearch] = useState(q);

  useEffect(() => setLocalSearch(q), [q]);

  const updateParam = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v === null || v === false || (k === 'category' && v === 'All')) {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next);
  };

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', {
        params: {
          q: q || undefined,
          category: category !== 'All' ? category : undefined,
          sort,
          deals: deals ? 'true' : undefined,
          inStock: inStock ? 'true' : undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          page,
          limit: 12,
        },
      })
      .then(({ data }) => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [q, category, sort, deals, inStock, minPrice, maxPrice, page]);

  const clearAll = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam({ q: localSearch.trim() });
  };

  const filterPanel = (
    <div className="d-flex flex-column gap-4">
      <div>
        <h6 className="fw-bold small text-uppercase text-muted mb-3" style={{ letterSpacing: '0.05em' }}>
          Categories
        </h6>
        <div className="d-flex flex-column gap-1">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                updateParam({ category: cat });
                setMobileFilterOpen(false);
              }}
              className={`border-0 text-start px-3 py-2 rounded-3 small fw-medium ${
                category === cat ? 'bg-dark text-white' : 'bg-transparent text-secondary'
              }`}
              style={{ transition: 'all 0.15s' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <hr className="my-0" />

      <div>
        <h6 className="fw-bold small text-uppercase text-muted mb-3" style={{ letterSpacing: '0.05em' }}>
          Price Range (₹)
        </h6>
        <div className="d-flex align-items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam({ minPrice: e.target.value })}
            className="form-control sz-input py-2"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam({ maxPrice: e.target.value })}
            className="form-control sz-input py-2"
          />
        </div>
      </div>

      <hr className="my-0" />

      <div className="d-flex flex-column gap-2">
        <div className="form-check form-switch">
          <input
            id="dealsSwitch"
            type="checkbox"
            className="form-check-input"
            checked={deals}
            onChange={(e) => updateParam({ deals: e.target.checked })}
          />
          <label htmlFor="dealsSwitch" className="form-check-label small fw-medium">
            On Sale / Deals Only
          </label>
        </div>
        <div className="form-check form-switch">
          <input
            id="stockSwitch"
            type="checkbox"
            className="form-check-input"
            checked={inStock}
            onChange={(e) => updateParam({ inStock: e.target.checked })}
          />
          <label htmlFor="stockSwitch" className="form-check-label small fw-medium">
            In Stock Only
          </label>
        </div>
      </div>

      <button type="button" onClick={clearAll} className="btn-sz-outline w-100 py-2 small">
        <RotateCcw size={14} /> Reset Filters
      </button>
    </div>
  );

  return (
    <div className="container py-5">
      {/* Page Heading */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4 pb-3 border-bottom">
        <div>
          <div className="fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em', color: '#0d9488' }}>
            ShopZone Catalog
          </div>
          <h1 className="fw-bold mb-1 h2">
            {deals ? 'Special Deals' : category === 'All' ? 'All Products' : category}
          </h1>
          <p className="text-muted small mb-0 sz-tabular">
            Showing {products.length} of {total} curated items
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="d-flex gap-2" style={{ minWidth: 280 }}>
          <div className="position-relative flex-grow-1">
            <Search size={16} className="text-muted position-absolute top-50 start-0 translate-middle-y ms-3" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search products..."
              className="form-control sz-input rounded-pill ps-5 py-2"
            />
          </div>
          <button type="submit" className="btn-sz-primary py-2 px-3">
            Go
          </button>
        </form>
      </div>

      <div className="row g-4">
        {/* Desktop Sidebar */}
        <aside className="col-lg-3 d-none d-lg-block">
          <div className="sz-card p-4 position-sticky" style={{ top: 90 }}>
            {filterPanel}
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="col-lg-9">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn-sz-outline py-2 px-3 d-lg-none"
                onClick={() => setMobileFilterOpen(true)}
              >
                <SlidersHorizontal size={15} /> Filters
              </button>

              {q && (
                <span
                  className="badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1"
                  style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}
                >
                  Search: {q}
                  <X size={13} role="button" onClick={() => updateParam({ q: '' })} />
                </span>
              )}
              {category !== 'All' && (
                <span
                  className="badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1"
                  style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}
                >
                  {category}
                  <X size={13} role="button" onClick={() => updateParam({ category: 'All' })} />
                </span>
              )}
              {deals && (
                <span
                  className="badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1"
                  style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}
                >
                  Deals
                  <X size={13} role="button" onClick={() => updateParam({ deals: false })} />
                </span>
              )}
            </div>

            <div className="d-flex align-items-center gap-2">
              <label htmlFor="sortSelect" className="small text-muted fw-medium d-none d-sm-inline">
                Sort by
              </label>
              <select
                id="sortSelect"
                value={sort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                className="form-select sz-input py-2 rounded-pill"
                style={{ width: 'auto', minWidth: 170 }}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="row g-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div className="col-6 col-md-4" key={n}>
                  <div className="sz-skeleton mb-3" style={{ aspectRatio: '1/1' }} />
                  <div className="sz-skeleton mb-2" style={{ height: 14, width: '60%' }} />
                  <div className="sz-skeleton" style={{ height: 18, width: '80%' }} />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="sz-card p-5 text-center">
              <h5 className="fw-bold mb-2">No matching products</h5>
              <p className="text-muted small mb-4">Try clearing a filter or searching with another term.</p>
              <button type="button" onClick={clearAll} className="btn-sz-primary">
                View All Products
              </button>
            </div>
          ) : (
            <motion.div layout className="row g-4">
              {products.map((product, i) => (
                <div className="col-6 col-md-4" key={product._id}>
                  <ProductCard product={product} index={i} />
                </div>
              ))}
            </motion.div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="d-flex justify-content-center gap-2 mt-5">
              {Array.from({ length: pages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => updateParam({ page: i + 1 })}
                  className={page === i + 1 ? 'btn-sz-primary px-3 py-2' : 'btn-sz-outline px-3 py-2'}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <>
          <div className="sz-drawer-backdrop" onClick={() => setMobileFilterOpen(false)} />
          <div className="sz-drawer p-4">
            <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
              <h5 className="fw-bold mb-0">Filters</h5>
              <button type="button" className="sz-icon-btn" onClick={() => setMobileFilterOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="overflow-auto flex-grow-1">{filterPanel}</div>
          </div>
        </>
      )}
    </div>
  );
}
