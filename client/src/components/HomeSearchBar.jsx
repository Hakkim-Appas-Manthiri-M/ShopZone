import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Heart,
  ShoppingBag,
  Clock,
  ArrowRight,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const RECENT_KEY = 'sz_recent_searches';
const MAX_RECENT = 8;

const POPULAR_TERMS = [
  'Headphones',
  'Smartwatch',
  'Sneakers',
  'Keyboard',
  'Sunglasses',
  'Kettle',
];

function loadRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.term === 'string' && i.term.trim()).slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

function saveRecent(term, image = '') {
  const clean = term.trim();
  if (!clean) return;
  try {
    const prev = loadRecent();
    const next = [
      { term: clean, image, ts: Date.now() },
      ...prev.filter((i) => i.term.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export default function HomeSearchBar({ onOpenMobileSearch }) {
  const { user } = useAuth();
  const { count, openDrawer } = useCart();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [recent, setRecent] = useState(() => loadRecent());

  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  // Close inline dropdown on outside click or Escape
  useEffect(() => {
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Debounced search for desktop/tablet inline dropdown
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get('/products', { params: { q: trimmed, limit: 8 } })
        .then(({ data }) => setResults(data.products || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e?.preventDefault?.();
    const trimmed = query.trim();
    if (!trimmed) return;
    saveRecent(trimmed, results[0]?.images?.[0] || '');
    setDropdownOpen(false);
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const handlePickTerm = (term, image = '') => {
    saveRecent(term, image);
    setDropdownOpen(false);
    navigate(`/shop?q=${encodeURIComponent(term)}`);
  };

  const handlePickProduct = (p) => {
    saveRecent(p.name, p.images?.[0] || '');
    setDropdownOpen(false);
  };

  const wishlistCount = user?.wishlist?.length || 0;

  return (
    <section className="sz-home-search-strip">
      <div className="container py-2">
        {/* Mobile (< 768px): clean trigger button opening full-page SearchModal */}
        <button
          type="button"
          onClick={onOpenMobileSearch}
          className="sz-home-search-mobile d-flex d-md-none align-items-center gap-2 w-100"
          aria-label="Search for products"
        >
          <Search size={18} className="sz-home-search-icon flex-shrink-0" />
          <span className="text-truncate">Search for Products, Brands and More</span>
        </button>

        {/* Tablet & Desktop (>= 768px): inline search bar with attached dropdown + Wishlist & Cart */}
        <div className="d-none d-md-flex align-items-center gap-3 gap-lg-4">
          <div ref={wrapRef} className="position-relative flex-grow-1 min-w-0">
            <form
              onSubmit={handleSubmit}
              className={`sz-home-search-box ${dropdownOpen ? 'open' : ''}`}
            >
              <Search size={19} className="sz-home-search-icon flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => {
                  setRecent(loadRecent());
                  setDropdownOpen(true);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Search for Products, Brands and More"
                className="sz-home-search-input min-w-0"
                autoComplete="off"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="sz-home-search-clear flex-shrink-0"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </form>

            {/* Attached suggestion dropdown matching reference screenshot 2 */}
            {dropdownOpen && (
              <div className="sz-home-search-dropdown" role="listbox" aria-label="Search suggestions">
                {!query.trim() ? (
                  <div className="p-2">
                    {recent.length > 0 && (
                      <div className="mb-2">
                        <div className="sz-home-dd-heading px-2 py-1">Recent Searches</div>
                        {recent.slice(0, 5).map((item) => (
                          <button
                            key={item.term}
                            type="button"
                            onClick={() => handlePickTerm(item.term, item.image)}
                            className="sz-home-dd-row w-100"
                          >
                            {item.image ? (
                              <img src={item.image} alt={item.term} className="sz-home-dd-thumb" />
                            ) : (
                              <span className="sz-home-dd-icon-fallback">
                                <Clock size={15} />
                              </span>
                            )}
                            <span className="sz-home-dd-text text-truncate">{item.term}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="sz-home-dd-heading px-2 py-1">Popular Searches</div>
                    <div className="d-flex flex-wrap gap-2 px-2 py-2">
                      {POPULAR_TERMS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => handlePickTerm(term)}
                          className="sz-popular-chip"
                        >
                          <Search size={12} />
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : loading ? (
                  <div className="py-4 text-center small text-muted">Searching products...</div>
                ) : results.length === 0 ? (
                  <div className="py-4 px-3 text-center small text-muted">
                    No products found for &ldquo;{query.trim()}&rdquo;.
                  </div>
                ) : (
                  <div className="py-1">
                    {results.map((p) => (
                      <Link
                        key={p._id}
                        to={`/product/${p.slug || p._id}`}
                        onClick={() => handlePickProduct(p)}
                        className="sz-home-dd-row"
                      >
                        <img
                          src={p.images?.[0]}
                          alt={p.name}
                          className="sz-home-dd-thumb"
                        />
                        <div className="min-w-0 flex-grow-1">
                          <div className="sz-home-dd-text text-truncate">{p.name}</div>
                          {p.category && (
                            <div className="sz-home-dd-cat">in {p.category}</div>
                          )}
                        </div>
                        <span className="fw-semibold small sz-tabular flex-shrink-0" style={{ color: '#059669' }}>
                          ₹{p.price.toFixed(0)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="sz-home-dd-footer w-100"
                    >
                      <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Wishlist & Cart actions beside inline search on tablet & desktop */}
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <Link to="/wishlist" className="sz-home-action-btn" aria-label="Wishlist">
              <span className="position-relative d-inline-flex">
                <Heart size={19} />
                {wishlistCount > 0 && (
                  <span className="sz-home-action-badge sz-tabular">{wishlistCount}</span>
                )}
              </span>
              <span className="d-none d-lg-inline">Wishlist</span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="sz-home-action-btn"
              aria-label="Open cart"
            >
              <span className="position-relative d-inline-flex">
                <ShoppingBag size={19} />
                {count > 0 && (
                  <span className="sz-home-action-badge sz-tabular">{count}</span>
                )}
              </span>
              <span className="d-none d-lg-inline">Cart</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
