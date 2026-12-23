import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Zap,
  Star,
  Mail,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import TopBrandsMarquee from '../components/TopBrandsMarquee';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  { name: 'Electronics', image: '/images/product-headphones.jpg', subtitle: 'Audio, wearables & tech' },
  { name: 'Fashion', image: '/images/product-sneakers.jpg', subtitle: 'Minimal everyday staples' },
  { name: 'Home & Living', image: '/images/product-kettle.jpg', subtitle: 'Calm, sculptural goods' },
  { name: 'Beauty', image: '/images/product-serum.jpg', subtitle: 'Botanical skincare' },
  { name: 'Accessories', image: '/images/product-backpack.jpg', subtitle: 'Carry & eyewear' },
  { name: 'Sports', image: '/images/product-yoga.jpg', subtitle: 'Movement & wellness' },
];

const HERO_WORDS = [
  { text: 'Elevate', highlight: false },
  { text: 'your', highlight: false },
  { text: 'everyday', highlight: false },
  { text: 'with', highlight: false },
  { text: 'effortless', highlight: true },
  { text: 'essentials.', highlight: false },
];

const HERO_FULL_TEXT = HERO_WORDS.map((w) => w.text).join(' ');

function AnimatedHeroHeadline() {
  const [charCount, setCharCount] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let timer;
    if (fading) {
      timer = setTimeout(() => {
        setFading(false);
        setCharCount(0);
      }, 450);
    } else if (charCount < HERO_FULL_TEXT.length) {
      const nextChar = HERO_FULL_TEXT[charCount];
      timer = setTimeout(() => {
        setCharCount((c) => c + 1);
      }, nextChar === ' ' ? 45 : 62);
    } else {
      // Hold full sentence clearly visible, then softly fade and repeat
      timer = setTimeout(() => {
        setFading(true);
      }, 2400);
    }
    return () => clearTimeout(timer);
  }, [charCount, fading]);

  // Precompute character start indices per word so words never break mid-line
  let cursorIdx = 0;

  return (
    <h1
      className="fw-bold mb-3"
      style={{ fontSize: 'clamp(1.65rem, 4.4vw, 3.15rem)', lineHeight: 1.12 }}
      aria-label={HERO_FULL_TEXT}
    >
      <motion.span
        animate={{ opacity: fading ? 0 : 1 }}
        transition={{ duration: 0.38, ease: 'easeOut' }}
      >
        {HERO_WORDS.map((word, wIdx) => {
          const wordStart = cursorIdx;
          cursorIdx += word.text.length + (wIdx < HERO_WORDS.length - 1 ? 1 : 0);

          return (
            <span
              key={word.text}
              style={{
                display: 'inline-block',
                whiteSpace: 'nowrap',
                marginRight: wIdx < HERO_WORDS.length - 1 ? '0.26em' : 0,
                color: word.highlight ? '#2563eb' : 'inherit',
              }}
            >
              {word.text.split('').map((ch, cIdx) => {
                const globalIdx = wordStart + cIdx;
                const visible = globalIdx < charCount;
                const isLastVisible = globalIdx === charCount - 1 && !fading && charCount < HERO_FULL_TEXT.length;

                return (
                  <span key={cIdx} className="position-relative" style={{ display: 'inline-block' }}>
                    <span
                      style={{
                        opacity: visible ? 1 : 0,
                        transition: 'opacity 0.12s ease',
                      }}
                    >
                      {ch}
                    </span>
                    {isLastVisible && (
                      <motion.span
                        aria-hidden="true"
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ duration: 0.75, repeat: Infinity }}
                        style={{
                          position: 'absolute',
                          right: -5,
                          top: '10%',
                          width: 3,
                          height: '80%',
                          borderRadius: 2,
                          backgroundColor: '#2563eb',
                        }}
                      />
                    )}
                  </span>
                );
              })}
            </span>
          );
        })}
      </motion.span>
    </h1>
  );
}

const HERO_SLIDE_DURATION = 3800;

const HERO_SLIDES = [
  {
    id: 'laptops',
    image: '/images/hero-banner.jpg',
    alt: 'Modern sleek aluminum laptops collection',
    to: '/shop?q=laptop',
  },
  {
    id: 'mobiles',
    image: '/images/hero-banner-2.jpg',
    alt: 'Flagship smartphones in multiple colors',
    to: '/shop?category=Electronics',
  },
  {
    id: 'watches-chains',
    image: '/images/hero-banner-3.jpg',
    alt: 'Minimalist luxury wristwatches and metallic chains collection',
    to: '/shop?category=Accessories',
  },
  {
    id: 'mens-fashion',
    image: '/images/hero-banner-4.jpg',
    alt: "Modern men's shirts, overshirts, polos and blazers",
    to: '/shop?category=Fashion',
  },
  {
    id: 'home-furniture',
    image: '/images/hero-banner-5.jpg',
    alt: 'Minimalist modern living room sofa, table and furniture',
    to: '/shop?category=Home%20%26%20Living',
  },
  {
    id: 'washing-machines',
    image: '/images/hero-banner-6.jpg',
    alt: 'Modern front-load washing machines collection',
    to: '/shop?category=Home%20%26%20Living',
  },
  {
    id: 'eyewear-glasses',
    image: '/images/hero-banner-7.jpg',
    alt: 'Minimalist optical eyeglasses and sunglasses collection',
    to: '/shop?category=Accessories',
  },
];

function HeroBannerCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => {
      setIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, HERO_SLIDE_DURATION);
    return () => clearTimeout(timer);
  }, [index, paused]);

  const goTo = (nextIdx) => {
    setIndex((nextIdx + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const slide = HERO_SLIDES[index];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="sz-hero-img-frame position-relative" style={{ aspectRatio: '16 / 10' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -45) goTo(index + 1);
              else if (info.offset.x > 45) goTo(index - 1);
            }}
            className="w-100 h-100"
            style={{ cursor: 'grab' }}
          >
            <Link to={slide.to} className="d-block w-100 h-100">
              <img
                src={slide.image}
                alt={slide.alt}
                className="w-100 h-100 d-block"
                style={{ objectFit: 'cover', pointerEvents: 'none' }}
              />
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Single smooth animated loading progress bar below the banner */}
      <div
        className="sz-hero-progress-wrap mt-3 mx-auto"
        role="progressbar"
        aria-label={`Slide ${index + 1} of ${HERO_SLIDES.length}`}
        aria-valuenow={index + 1}
        aria-valuemin={1}
        aria-valuemax={HERO_SLIDES.length}
      >
        <div
          key={`${index}-${paused}`}
          className="sz-hero-progress-bar"
          style={{
            animationDuration: `${HERO_SLIDE_DURATION}ms`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        />
      </div>
    </div>
  );
}

const TESTIMONIALS = [
  {
    name: 'Elena Rostova',
    role: 'Verified Buyer',
    quote:
      'Every piece feels thoughtfully curated. My headphones and kettle arrived in two days in minimalist recyclable packaging.',
    rating: 5,
  },
  {
    name: 'Marcus Chen',
    role: 'Verified Buyer',
    quote:
      'ShopZone has the cleanest shopping experience online. Zero clutter, honest prices, and the leather sneakers are incredibly comfortable.',
    rating: 5,
  },
  {
    name: 'Sophia Alverez',
    role: 'Verified Buyer',
    quote:
      'Ordered gifts for the whole family. Fast support, easy checkout, and quality that punches far above the price tag.',
    rating: 5,
  },
];

export default function HomePage() {
  const [allProducts, setAllProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [activeCat, setActiveCat] = useState('All');
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/products', { params: { limit: 48, sort: 'featured' } }),
      api.get('/products', { params: { deals: 'true', limit: 4 } }),
    ])
      .then(([prodRes, dealsRes]) => {
        setAllProducts(prodRes.data.products || []);
        setDeals(dealsRes.data.products || []);
        setApiOffline(false);
      })
      .catch(() => setApiOffline(true))
      .finally(() => setLoading(false));
  }, []);

  const displayedFeatured =
    activeCat === 'All'
      ? allProducts.filter((p) => p.isFeatured).length > 0
        ? allProducts.filter((p) => p.isFeatured)
        : allProducts
      : allProducts.filter((p) => p.category === activeCat);

  const carouselRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = carouselRef.current;
    if (!el) {
      setCanPrev(false);
      setCanNext(false);
      return;
    }
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = carouselRef.current;
    if (el) el.scrollTo({ left: 0, behavior: 'instant' });
    const t = setTimeout(updateScrollButtons, 80);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [activeCat, displayedFeatured.length, loading, updateScrollButtons]);

  const scrollCarousel = (dir) => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.78);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const { data } = await api.post('/newsletter', { email: email.trim() });
      setSubscribed(true);
      setEmail('');
      showToast(data.message || 'Subscribed!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not subscribe right now', 'error');
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="sz-hero py-4 py-lg-5">
        <div className="container py-lg-3">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="sz-eyebrow mb-3">
                  <Zap size={13} /> New Season Collection 2026
                </span>
                <AnimatedHeroHeadline />
                <p
                  className="text-secondary mb-3 mb-md-4"
                  style={{ fontSize: 'clamp(0.88rem, 1.5vw, 1.02rem)', maxWidth: 460, lineHeight: 1.62 }}
                >
                  Discover thoughtfully designed tech, wardrobe staples, homeware, and clean
                  skincare — all curated in one calm, light shopping experience.
                </p>

                <div className="d-flex flex-nowrap gap-2 gap-sm-3 mb-4">
                  <Link
                    to="/shop"
                    className="btn-sz-primary flex-grow-1 flex-sm-grow-0 text-nowrap sz-hero-cta"
                  >
                    Shop Collection <ArrowRight size={15} />
                  </Link>
                  <Link
                    to="/shop?deals=true"
                    className="btn-sz-deals flex-grow-1 flex-sm-grow-0 text-nowrap sz-hero-cta"
                  >
                    Explore Deals <ArrowRight size={15} className="sz-deals-arrow" />
                  </Link>
                </div>

                <div className="d-flex flex-wrap gap-4 pt-2 border-top" style={{ borderColor: '#dce3ee !important', maxWidth: 460 }}>
                  <div>
                    <div className="fw-bold fs-5 sz-tabular">50K+</div>
                    <div className="text-muted small">Happy Shoppers</div>
                  </div>
                  <div>
                    <div className="fw-bold fs-5 sz-tabular">4.9/5</div>
                    <div className="text-muted small">Average Rating</div>
                  </div>
                  <div>
                    <div className="fw-bold fs-5 sz-tabular">48h</div>
                    <div className="text-muted small">Fast Dispatch</div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="col-lg-6">
              <motion.div
                className="position-relative"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <HeroBannerCarousel />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-4 border-bottom bg-white">
        <div className="container">
          <div className="row g-3 text-center text-md-start">
            {[
              { icon: Truck, title: 'Free Express Delivery', desc: 'On every order above ₹50' },
              { icon: ShieldCheck, title: 'Secure Payments', desc: 'Encrypted checkout protection' },
              { icon: RotateCcw, title: '30-Day Easy Returns', desc: 'Hassle-free refund guarantee' },
              { icon: Headphones, title: 'Dedicated Support', desc: 'Friendly help 7 days a week' },
            ].map((item) => (
              <div className="col-6 col-lg-3" key={item.title}>
                <div className="d-flex flex-column flex-md-row align-items-center gap-3 p-2">
                  <span
                    className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 44, height: 44, background: '#f1f5f9', color: '#0f172a' }}
                  >
                    <item.icon size={20} />
                  </span>
                  <div>
                    <div className="fw-semibold small">{item.title}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{item.desc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Brands Marquee */}
      <TopBrandsMarquee />

      {/* Categories Grid */}
      <section className="container py-5 my-2">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-2 mb-4">
          <div>
            <div className="text-primary fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em' }}>
              Browse Departments
            </div>
            <h2 className="fw-bold mb-0">Shop by Category</h2>
          </div>
          <Link to="/shop" className="text-decoration-none fw-semibold small text-dark d-inline-flex align-items-center gap-1">
            View all categories <ArrowRight size={15} />
          </Link>
        </div>

        <div className="row g-3 g-md-4 sz-mobile-slider">
          {CATEGORIES.map((cat, idx) => (
            <div className="col-6 col-md-4 col-lg-2" key={cat.name}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.04, duration: 0.35 }}
              >
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="sz-cat-card h-100"
                >
                  <div className="overflow-hidden">
                    <img src={cat.image} alt={cat.name} loading="lazy" />
                  </div>
                  <div className="p-3 bg-white border-top">
                    <div className="fw-bold small text-dark text-truncate">{cat.name}</div>
                    <div className="text-muted text-truncate" style={{ fontSize: '0.73rem' }}>
                      {cat.subtitle}
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="sz-surface-section py-5">
        <div className="container py-2">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
            <div>
              <div className="text-primary fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em' }}>
                Handpicked Favorites
              </div>
              <h2 className="fw-bold mb-0">Trending Now</h2>
            </div>

            <div className="sz-mobile-pill-scroll">
              {['All', 'Electronics', 'Fashion', 'Home & Living', 'Accessories', 'Beauty', 'Sports'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`btn-sz-soft ${activeCat === cat ? 'active' : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {apiOffline && (
            <div className="alert alert-warning rounded-4 border-0 shadow-sm small mb-4">
              Backend API is currently unreachable. Start the Express server &amp; MongoDB and run{' '}
              <code>npm run seed</code> to load the live product catalog.
            </div>
          )}

          {loading ? (
            <div className="sz-carousel-track">
              {[1, 2, 3, 4].map((n) => (
                <div className="sz-carousel-item" key={n}>
                  <div className="sz-skeleton mb-3" style={{ aspectRatio: '1/1' }} />
                  <div className="sz-skeleton mb-2" style={{ height: 14, width: '60%' }} />
                  <div className="sz-skeleton" style={{ height: 18, width: '85%' }} />
                </div>
              ))}
            </div>
          ) : displayedFeatured.length === 0 && !apiOffline ? (
            <div className="text-center py-5 text-muted">
              No products in this category yet.
            </div>
          ) : (
            <div>
              <div
                ref={carouselRef}
                onScroll={updateScrollButtons}
                className="sz-carousel-track"
              >
                {displayedFeatured.map((product, i) => (
                  <div className="sz-carousel-item" key={product._id}>
                    <ProductCard product={product} index={i} />
                  </div>
                ))}
              </div>

              {/* Carousel Left/Right Controls placed neatly at bottom-right corner (desktop only) */}
              <div className="d-none d-lg-flex justify-content-end align-items-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  disabled={!canPrev}
                  className="sz-carousel-btn"
                  aria-label="Scroll products left"
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  disabled={!canNext}
                  className="sz-carousel-btn"
                  aria-label="Scroll products right"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/shop" className="btn-sz-outline px-4 py-2">
              Browse Full Catalog <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Promo Banner */}
      <section className="container py-5 my-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="rounded-5 overflow-hidden border"
          style={{
            background: 'linear-gradient(120deg, #eff6ff 0%, #f8fafc 55%, #ecfdf5 100%)',
            borderColor: '#e2e8f0',
          }}
        >
          <div className="row align-items-center g-0">
            <div className="col-lg-7 p-4 p-md-5">
              <span className="badge rounded-pill bg-white text-primary border mb-3 px-3 py-2 fw-semibold">
                Use Code: WELCOME10
              </span>
              <h2 className="fw-bold mb-3" style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)' }}>
                Save 10% on your very first ShopZone order.
              </h2>
              <p className="text-secondary mb-4" style={{ maxWidth: 460 }}>
                Plus unlock ₹25 off orders over ₹150 with code <strong>SAVE25</strong>. Free
                standard shipping automatically applies on orders above ₹50.
              </p>
              <Link to="/shop?deals=true" className="btn-sz-accent px-4 py-2">
                Shop Discounted Items <ArrowRight size={16} />
              </Link>
            </div>
            <div className="col-lg-5 d-none d-lg-block p-4">
              <div className="row g-3">
                {deals.slice(0, 2).map((d) => (
                  <div className="col-6" key={d._id}>
                    <Link to={`/product/${d.slug || d._id}`} className="text-decoration-none">
                      <div className="bg-white rounded-4 p-2 border shadow-sm">
                        <img
                          src={d.images?.[0]}
                          alt={d.name}
                          className="w-100 rounded-3"
                          style={{ aspectRatio: '1/1', objectFit: 'cover' }}
                        />
                        <div className="p-2">
                          <div className="small fw-semibold text-dark text-truncate">{d.name}</div>
                          <div className="small fw-bold text-primary sz-tabular">
                            ₹{d.price.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="container py-4">
        <div className="text-center mb-4">
          <div className="text-primary fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em' }}>
            Customer Love
          </div>
          <h2 className="fw-bold">Trusted by thousands daily</h2>
        </div>
        <div className="row g-4">
          {TESTIMONIALS.map((t, i) => (
            <div className="col-md-4" key={t.name}>
              <motion.div
                className="sz-card p-4 h-100 d-flex flex-column"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.07 }}
              >
                <div className="d-flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} size={15} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p className="text-secondary small flex-grow-1 mb-4" style={{ lineHeight: 1.7 }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold small"
                    style={{ width: 36, height: 36, background: '#eff6ff', color: '#1d4ed8' }}
                  >
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <div className="fw-bold small">{t.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{t.role}</div>
                  </div>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container py-5">
        <div className="sz-card p-4 p-md-5 text-center" style={{ background: '#ffffff' }}>
          <span
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 52, height: 52, background: '#eff6ff', color: '#2563eb' }}
          >
            <Mail size={22} />
          </span>
          <h3 className="fw-bold mb-2">Join the ShopZone insider list</h3>
          <p className="text-muted small mx-auto mb-4" style={{ maxWidth: 420 }}>
            Get early access to new drops, quiet member-only sales, and fresh curated edits. No spam ever.
          </p>

          {subscribed ? (
            <div className="d-inline-flex align-items-center gap-2 text-success fw-semibold small bg-success-subtle px-4 py-2 rounded-pill">
              <CheckCircle2 size={17} /> You&rsquo;re subscribed! Welcome aboard.
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="d-flex flex-column flex-sm-row justify-content-center gap-2 mx-auto"
              style={{ maxWidth: 460 }}
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="form-control sz-input rounded-pill px-4"
              />
              <button type="submit" className="btn-sz-primary px-4 flex-shrink-0">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
