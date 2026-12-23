import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Search,
  X,
  Mic,
  Star,
  Clock,
  Trash2,
} from 'lucide-react';
import api from '../api/client';

const RECENT_KEY = 'sz_recent_searches';
const MAX_RECENT = 10;

const POPULAR_TERMS = [
  'Headphones',
  'Smartwatch',
  'Sneakers',
  'Keyboard',
  'Sunglasses',
  'Kettle',
  'Serum',
  'Backpack',
];

const RECOMMENDED_CATEGORIES = [
  { label: 'Electronics', category: 'Electronics' },
  { label: 'Fashion', category: 'Fashion' },
  { label: 'Home & Living', category: 'Home & Living' },
  { label: 'Accessories', category: 'Accessories' },
  { label: 'Beauty', category: 'Beauty' },
  { label: 'Sports', category: 'Sports' },
];

function loadRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.term === 'string' && item.term.trim())
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

function saveRecentSearches(items) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, MAX_RECENT)));
  } catch {
    // Ignore storage quota errors
  }
}

export default function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [recent, setRecent] = useState(() => loadRecentSearches());
  const [editMode, setEditMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  // Refresh recent list & focus input on open; reset transient UI on close
  useEffect(() => {
    if (open) {
      setRecent(loadRecentSearches());
      setEditMode(false);
      setVoiceNote('');
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery('');
      setResults([]);
      setEditMode(false);
      setVoiceNote('');
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      setListening(false);
    }
  }, [open]);

  // Fetch catalog once for Recommended Stores thumbnails & Trending Today
  useEffect(() => {
    if (!open || catalogLoaded) return;
    api
      .get('/products', { params: { limit: 24, sort: 'rating' } })
      .then(({ data }) => {
        setCatalog(data.products || []);
        setCatalogLoaded(true);
      })
      .catch(() => setCatalog([]));
  }, [open, catalogLoaded]);

  // Bulletproof scroll lock + Escape close while open
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    html.classList.add('sz-scroll-locked');
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      html.classList.remove('sz-scroll-locked');
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [open, onClose]);

  // Debounced live product search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get('/products', { params: { q: query.trim(), limit: 12 } })
        .then(({ data }) => setResults(data.products || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  // Match a representative product image for each category card
  const recommendedCards = useMemo(() => {
    return RECOMMENDED_CATEGORIES.map((c) => {
      const match = catalog.find(
        (p) => p.category?.toLowerCase() === c.category.toLowerCase() && p.images?.[0]
      );
      return { ...c, image: match?.images?.[0] || '' };
    });
  }, [catalog]);

  // Pick trending products (top rated / featured)
  const trendingProducts = useMemo(() => {
    const featured = catalog.filter((p) => p.featured);
    const rest = catalog.filter((p) => !p.featured);
    return [...featured, ...rest].slice(0, 8);
  }, [catalog]);

  const recordRecent = (term, image = '') => {
    const clean = term.trim();
    if (!clean) return;
    setRecent((prev) => {
      const fallbackImg =
        image ||
        prev.find((i) => i.term.toLowerCase() === clean.toLowerCase())?.image ||
        catalog.find((p) => p.name?.toLowerCase().includes(clean.toLowerCase()))?.images?.[0] ||
        '';
      const next = [
        { term: clean, image: fallbackImg, ts: Date.now() },
        ...prev.filter((i) => i.term.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, MAX_RECENT);
      saveRecentSearches(next);
      return next;
    });
  };

  const removeRecent = (term) => {
    setRecent((prev) => {
      const next = prev.filter((i) => i.term !== term);
      saveRecentSearches(next);
      if (next.length === 0) setEditMode(false);
      return next;
    });
  };

  const clearAllRecent = () => {
    setRecent([]);
    setEditMode(false);
    saveRecentSearches([]);
  };

  const handleSubmit = (e) => {
    e?.preventDefault?.();
    const trimmed = query.trim();
    if (!trimmed) return;
    recordRecent(trimmed, results[0]?.images?.[0] || '');
    onClose();
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const handleQuickTerm = (term, image = '') => {
    recordRecent(term, image);
    onClose();
    navigate(`/shop?q=${encodeURIComponent(term)}`);
  };

  const handleCategoryClick = (category) => {
    onClose();
    navigate(`/shop?category=${encodeURIComponent(category)}`);
  };

  const handleProductClick = (product) => {
    recordRecent(product.name, product.images?.[0] || '');
    onClose();
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceNote('Voice search is not supported in this browser.');
      setTimeout(() => setVoiceNote(''), 3000);
      return;
    }

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setListening(true);
        setVoiceNote('Listening...');
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          setQuery(transcript.trim());
          setVoiceNote('');
        }
      };
      recognition.onerror = () => {
        setVoiceNote('Could not capture audio. Please try again.');
        setTimeout(() => setVoiceNote(''), 2500);
      };
      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNote('Voice search unavailable.');
      setTimeout(() => setVoiceNote(''), 2500);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full page search"
      className="sz-search-page"
    >
      {/* Top Search Header */}
      <div className="sz-search-page-header">
        <div className="container py-2">
          <form
            onSubmit={handleSubmit}
            className="d-flex align-items-center gap-2 gap-md-3"
            style={{ minHeight: 54 }}
          >
            <button
              type="button"
              onClick={onClose}
              className="sz-search-back-btn flex-shrink-0"
              aria-label="Back"
            >
              <ArrowLeft size={21} />
            </button>

            <div className="sz-search-pill flex-grow-1 min-w-0">
              <Search size={18} className="text-muted flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headphones, watches, fashion..."
                className="sz-search-pill-input min-w-0"
                enterKeyHint="search"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="sz-search-inline-btn flex-shrink-0"
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`sz-search-inline-btn flex-shrink-0 ${listening ? 'listening' : ''}`}
                aria-label="Voice search"
                title="Voice search"
              >
                <Mic size={18} />
              </button>
            </div>
          </form>

          {voiceNote && (
            <div className="small fw-medium mt-1 ps-5" style={{ fontSize: '0.78rem', color: '#99f6e4' }}>
              {voiceNote}
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="sz-search-page-body">
      <div className="container py-3 py-md-4">
        {!query.trim() ? (
          <div className="d-flex flex-column gap-4">
            {/* Recent Searches (like reference screenshot 3) */}
            {recent.length > 0 && (
              <section>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="sz-search-section-title mb-0">Recent Searches</h2>
                  <div className="d-flex align-items-center gap-3">
                    {editMode && (
                      <button
                        type="button"
                        onClick={clearAllRecent}
                        className="sz-search-text-btn text-danger d-inline-flex align-items-center gap-1"
                      >
                        <Trash2 size={14} />
                        Clear all
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditMode((v) => !v)}
                      className="sz-search-text-btn text-primary"
                    >
                      {editMode ? 'Done' : 'Edit'}
                    </button>
                  </div>
                </div>

                <div className="sz-search-hscroll">
                  {recent.map((item) => (
                    <div key={item.term} className="sz-recent-card-wrap position-relative">
                      {editMode && (
                        <button
                          type="button"
                          onClick={() => removeRecent(item.term)}
                          className="sz-recent-remove-btn"
                          aria-label={`Remove ${item.term}`}
                        >
                          <X size={12} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          editMode
                            ? removeRecent(item.term)
                            : handleQuickTerm(item.term, item.image)
                        }
                        className="sz-recent-card"
                      >
                        <div className="sz-recent-thumb">
                          {item.image ? (
                            <img src={item.image} alt={item.term} />
                          ) : (
                            <Clock size={22} className="text-muted" />
                          )}
                        </div>
                        <span className="sz-recent-label">{item.term}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Popular Searches quick chips (always helpful, especially when Recent is empty) */}
            <section>
              <h2 className="sz-search-section-title mb-2" style={{ fontSize: '0.96rem' }}>
                Popular Searches
              </h2>
              <div className="d-flex flex-wrap gap-2">
                {POPULAR_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleQuickTerm(term);
                    }}
                    className="sz-popular-chip"
                  >
                    <Search size={13} />
                    {term}
                  </button>
                ))}
              </div>
            </section>

            {/* Recommended Stores — soft light-blue card block matching reference */}
            <section className="sz-recommended-panel">
              <h2 className="sz-search-section-title mb-3">Recommended Stores</h2>
              <div className="sz-recommended-grid">
                {recommendedCards.map((cat) => (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => handleCategoryClick(cat.category)}
                    className="sz-recommended-card"
                  >
                    <div className="sz-recommended-img">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.label} />
                      ) : (
                        <div className="sz-skeleton w-100 h-100 rounded-3" />
                      )}
                    </div>
                    <span className="sz-recommended-label">{cat.label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Trending Today */}
            {trendingProducts.length > 0 && (
              <section className="pb-3">
                <h2 className="sz-search-section-title mb-3">Trending Today</h2>
                <div className="sz-search-hscroll sz-trending-scroll">
                  {trendingProducts.map((p) => (
                    <Link
                      key={p._id}
                      to={`/product/${p.slug || p._id}`}
                      onClick={() => handleProductClick(p)}
                      className="sz-search-trending-card"
                    >
                      <div className="sz-search-trending-img">
                        <img src={p.images?.[0]} alt={p.name} />
                      </div>
                      <div className="sz-search-trending-title">{p.name}</div>
                      <div className="fw-bold sz-tabular text-dark" style={{ fontSize: '0.84rem' }}>
                        ₹{p.price.toFixed(0)}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          /* Live Search Results */
          <div className="pb-4">
            {loading && (
              <div className="d-flex flex-column gap-2 py-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="d-flex align-items-center gap-3 p-2">
                    <div className="sz-skeleton rounded-3 flex-shrink-0" style={{ width: 58, height: 58 }} />
                    <div className="flex-grow-1">
                      <div className="sz-skeleton rounded mb-2" style={{ height: 14, width: '65%' }} />
                      <div className="sz-skeleton rounded" style={{ height: 12, width: '35%' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && results.length === 0 && (
              <div className="text-center py-5">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                  style={{ width: 56, height: 56, background: '#f1f5f9' }}
                >
                  <Search size={24} className="text-muted" />
                </div>
                <h3 className="h6 fw-bold mb-1">No products found</h3>
                <p className="small text-muted mb-3">
                  We couldn&apos;t find anything matching &ldquo;{query}&rdquo;.
                </p>
                <div className="d-flex flex-wrap justify-content-center gap-2">
                  {POPULAR_TERMS.slice(0, 4).map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setQuery(term);
                      }}
                      className="sz-popular-chip"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="d-flex flex-column gap-1">
                <div className="small text-muted fw-medium mb-2">
                  Showing {results.length} matching {results.length === 1 ? 'product' : 'products'}
                </div>
                {results.map((p) => (
                  <Link
                    key={p._id}
                    to={`/product/${p.slug || p._id}`}
                    onClick={() => handleProductClick(p)}
                    className="sz-search-result-row"
                  >
                    <img
                      src={p.images?.[0]}
                      alt={p.name}
                      className="rounded-3 border flex-shrink-0"
                      style={{ width: 60, height: 60, objectFit: 'cover', background: '#f6f7f9' }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-semibold text-dark text-truncate" style={{ fontSize: '0.93rem' }}>
                        {p.name}
                      </div>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <span className="text-muted" style={{ fontSize: '0.76rem' }}>
                          {p.category}
                        </span>
                        {p.rating > 0 && (
                          <span
                            className="d-inline-flex align-items-center gap-1 fw-semibold"
                            style={{ fontSize: '0.74rem', color: '#0f172a' }}
                          >
                            <Star size={12} fill="#f59e0b" color="#f59e0b" />
                            {Number(p.rating).toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-end flex-shrink-0">
                      <div className="fw-bold sz-tabular text-dark" style={{ fontSize: '0.95rem' }}>
                        ₹{p.price.toFixed(0)}
                      </div>
                      {p.compareAtPrice > p.price && (
                        <div
                          className="text-muted text-decoration-line-through sz-tabular"
                          style={{ fontSize: '0.74rem' }}
                        >
                          ₹{p.compareAtPrice.toFixed(0)}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="btn-sz-primary w-100 mt-3 py-2"
                >
                  View all results for &ldquo;{query.trim()}&rdquo;
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
