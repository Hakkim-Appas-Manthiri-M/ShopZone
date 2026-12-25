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
  ShoppingBag,
  Laptop,
  Shirt,
  Lamp,
  Sparkles,
  Watch,
  Dumbbell,
  Tag,
  Smartphone,
  Tv,
  Baby,
  ShoppingBasket,
  Car,
  Armchair,
  BookOpen,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import TopBrandsMarquee from '../components/TopBrandsMarquee';
import HomeSearchBar from '../components/HomeSearchBar';
import { useToast } from '../context/ToastContext';

const CATEGORY_STRIP = [
  { name: 'For You', icon: ShoppingBag, to: '/shop', active: true },
  { name: 'Fashion', icon: Shirt, to: '/shop?category=Fashion' },
  { name: 'Mobiles', icon: Smartphone, to: '/shop?category=Electronics' },
  { name: 'Electronics', icon: Laptop, to: '/shop?category=Electronics' },
  { name: 'Beauty', icon: Sparkles, to: '/shop?category=Beauty' },
  { name: 'Home', icon: Lamp, to: '/shop?category=Home%20%26%20Living' },
  { name: 'Appliances', icon: Tv, to: '/shop?category=Home%20%26%20Living' },
  { name: 'Toys & Baby', icon: Baby, to: '/shop?category=Accessories' },
  { name: 'Grocery', icon: ShoppingBasket, to: '/shop?category=Home%20%26%20Living' },
  { name: 'Auto Acc.', icon: Car, to: '/shop?category=Accessories' },
  { name: 'Sports', icon: Dumbbell, to: '/shop?category=Sports' },
  { name: 'Furniture', icon: Armchair, to: '/shop?category=Home%20%26%20Living' },
  { name: 'Books', icon: BookOpen, to: '/shop?category=Accessories' },
  { name: 'Watches', icon: Watch, to: '/shop?category=Accessories' },
  { name: 'Deals', icon: Tag, to: '/shop?deals=true' },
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
                color: word.highlight ? '#059669' : 'inherit',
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
                          backgroundColor: '#059669',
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

const SHOWCASE_SLIDE_DURATION = 4200;

const SHOWCASE_SLIDES = [
  {
    id: 'tech-audio',
    tab: '01 Tech & Audio',
    eyebrow: 'FEATURED DROP',
    title: 'Flagship Tech & Audio',
    desc: 'Minimal wireless headphones, precision keyboards, and smart gear — up to 22% off curated picks.',
    cta: 'Explore Electronics',
    to: '/shop?category=Electronics',
    image: '/images/product-headphones-midnight.jpg',
    imgBg: '#F6F6F8',
    alt: 'Midnight wireless headphones audio showcase',
    bg: 'radial-gradient(ellipse 55% 130% at 10% 50%, rgba(16, 185, 129, 0.28) 0%, transparent 66%), linear-gradient(120deg, #07181c 0%, #0b232a 55%, #0e1d30 100%)',
    accent: '#6ee7b7',
    motion: 'fadeUp',
  },
  {
    id: 'timepieces',
    tab: '02 Timepieces',
    eyebrow: 'PRECISION CRAFT',
    title: 'Smart Timepieces',
    desc: 'Refined titanium wearables engineered for calm productivity, fitness tracking, and all-day battery.',
    cta: 'Shop Smartwatches',
    to: '/shop?q=watch',
    image: '/images/product-watch-mist-blue.jpg',
    imgBg: '#F3F4F6',
    alt: 'Minimal mist blue titanium smartwatch showcase',
    bg: 'radial-gradient(ellipse 55% 130% at 12% 45%, rgba(29, 78, 216, 0.32) 0%, transparent 68%), linear-gradient(120deg, #0c1933 0%, #112a54 55%, #0a2540 100%)',
    accent: '#93c5fd',
    motion: 'slideRight',
  },
  {
    id: 'footwear',
    tab: '03 Footwear',
    eyebrow: 'EVERYDAY UNIFORM',
    title: 'Minimal Footwear Edit',
    desc: 'Supple leather low-tops built for quiet versatility from morning commute to weekend travel.',
    cta: 'Explore Fashion',
    to: '/shop?category=Fashion',
    image: '/images/product-sneakers-stone.jpg',
    imgBg: '#E6E6E6',
    alt: 'Minimal stone leather sneakers showcase',
    bg: 'radial-gradient(ellipse 55% 130% at 10% 55%, rgba(13, 148, 136, 0.3) 0%, transparent 66%), linear-gradient(120deg, #0f172a 0%, #113236 55%, #162238 100%)',
    accent: '#5eead4',
    motion: 'scaleIn',
  },
  {
    id: 'home-light',
    tab: '04 Home & Light',
    eyebrow: 'SCULPTURAL LIVING',
    title: 'Home Objects & Light',
    desc: 'Architectural desk lamps and serene matte ceramics crafted to bring warmth to every workspace.',
    cta: 'Shop Home & Living',
    to: '/shop?category=Home%20%26%20Living',
    image: '/images/product-lamp-sand.jpg',
    imgBg: '#ECECEC',
    alt: 'Architectural sand desk lamp showcase',
    bg: 'radial-gradient(ellipse 55% 130% at 12% 50%, rgba(245, 158, 11, 0.24) 0%, transparent 68%), linear-gradient(120deg, #181410 0%, #241e16 55%, #141a24 100%)',
    accent: '#fcd34d',
    motion: 'dropIn',
  },
];

const TEXT_MOTION_VARIANTS = {
  fadeUp: { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } },
  slideRight: { initial: { opacity: 0, x: -24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 18 } },
  scaleIn: { initial: { opacity: 0, scale: 0.94 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 1.03 } },
  dropIn: { initial: { opacity: 0, y: -16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 14 } },
};

function ShowcaseCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => {
      setActive((i) => (i + 1) % SHOWCASE_SLIDES.length);
    }, SHOWCASE_SLIDE_DURATION);
    return () => clearTimeout(timer);
  }, [active, paused]);

  const slide = SHOWCASE_SLIDES[active];
  const textMotion = TEXT_MOTION_VARIANTS[slide.motion] || TEXT_MOTION_VARIANTS.fadeUp;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="sz-wide-banner" style={{ background: slide.bg }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="row g-0 align-items-stretch"
          >
            <div className="col-7 p-3 p-sm-4 p-lg-5 d-flex flex-column justify-content-center">
              <motion.div
                initial={textMotion.initial}
                animate={textMotion.animate}
                exit={textMotion.exit}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className="sz-wide-banner-eyebrow mb-1 mb-md-2"
                  style={{
                    color: slide.accent,
                    borderColor: `${slide.accent}4d`,
                    background: `${slide.accent}1f`,
                  }}
                >
                  {slide.eyebrow}
                </span>
                <h3
                  className="fw-bold text-white mb-1 mb-md-2"
                  style={{ fontSize: 'clamp(1.02rem, 3.2vw, 2.25rem)', lineHeight: 1.18 }}
                >
                  {slide.title}
                </h3>
                <p
                  className="mb-2 mb-md-4 d-none d-sm-block"
                  style={{ color: 'rgba(241, 245, 249, 0.84)', maxWidth: 430, fontSize: '0.92rem', lineHeight: 1.55 }}
                >
                  {slide.desc}
                </p>
                <Link to={slide.to} className="sz-wide-banner-cta text-decoration-none mt-1 mt-sm-0">
                  {slide.cta} <ArrowRight size={14} />
                </Link>
              </motion.div>
            </div>

            <div className="col-5">
              <motion.div
                className="sz-wide-banner-img h-100"
                style={{ backgroundColor: slide.imgBg }}
                initial={{ opacity: 0.45 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <img src={slide.image} alt={slide.alt} loading="lazy" />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Minimal small clickable loading dots (no text boxes, no arrows) */}
      <div className="sz-showcase-dots mt-3" role="tablist" aria-label="Featured showcase slides">
        {SHOWCASE_SLIDES.map((item, idx) => {
          const isCurrent = idx === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Show ${item.title}`}
              onClick={() => setActive(idx)}
              className={`sz-showcase-dot ${isCurrent ? 'active' : ''}`}
            >
              {isCurrent && (
                <span
                  key={`${active}-${paused}`}
                  className="sz-showcase-dot-fill"
                  style={{
                    animationDuration: `${SHOWCASE_SLIDE_DURATION}ms`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              )}
            </button>
          );
        })}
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

export default function HomePage({ onOpenSearch }) {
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
      api.get('/products', { params: { deals: 'true', limit: 12 } }),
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

  const seasonPicks = (() => {
    const pool = deals.length >= 4 ? deals : allProducts;
    // Offset from the first 4 trending cards so Season Essentials shows fresh items
    const rotated = pool.length > 4 ? [...pool.slice(4), ...pool.slice(0, 4)] : pool;
    return rotated.slice(0, 4);
  })();
  const seasonIds = new Set(seasonPicks.map((p) => p._id));
  const promoPicks = allProducts
    .filter((p) => !seasonIds.has(p._id) && p.compareAtPrice > p.price)
    .slice(-2);
  const effectivePromoPicks =
    promoPicks.length >= 2 ? promoPicks : allProducts.slice(-2);
  const discoveryProducts = allProducts.slice(0, 12);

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
      {/* Inline Search Strip (desktop/tablet dropdown + mobile full-page trigger) */}
      <HomeSearchBar onOpenMobileSearch={onOpenSearch} />

      {/* Compact Icon Category Strip (Flipkart-style, above hero) */}
      <section className="sz-cat-strip-wrap border-bottom bg-white">
        <div className="container">
          <nav className="sz-cat-strip" aria-label="Shop categories">
            {CATEGORY_STRIP.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={cat.to}
                  className={`sz-cat-strip-item ${cat.active ? 'active' : ''}`}
                >
                  <span className="sz-cat-strip-icon">
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                  <span className="sz-cat-strip-label">{cat.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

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
                  className="text-secondary mb-3 d-block d-sm-none"
                  style={{ fontSize: '0.86rem', lineHeight: 1.5 }}
                >
                  Curated tech, fashion, home &amp; beauty — delivered fast.
                </p>
                <p
                  className="text-secondary mb-3 mb-md-4 d-none d-sm-block"
                  style={{ fontSize: 'clamp(0.92rem, 1.5vw, 1.02rem)', maxWidth: 460, lineHeight: 1.62 }}
                >
                  Discover thoughtfully designed tech, wardrobe staples, homeware, and clean
                  skincare — all curated in one calm, light shopping experience.
                </p>

                <div className="d-flex flex-nowrap gap-2 gap-sm-3 mb-3 mb-sm-4">
                  <Link
                    to="/shop"
                    className="btn-sz-brand flex-grow-1 flex-sm-grow-0 text-nowrap sz-hero-cta"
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

                <div className="sz-hero-stats pt-2 border-top">
                  <div>
                    <div className="sz-hero-stat-value sz-tabular">50K+</div>
                    <div className="sz-hero-stat-label">Happy Shoppers</div>
                  </div>
                  <div>
                    <div className="sz-hero-stat-value sz-tabular">4.9/5</div>
                    <div className="sz-hero-stat-label">Average Rating</div>
                  </div>
                  <div>
                    <div className="sz-hero-stat-value sz-tabular">48h</div>
                    <div className="sz-hero-stat-label">Fast Dispatch</div>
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

      {/* Featured Products */}
      <section className="sz-surface-section py-5">
        <div className="container py-2">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
            <div>
              <div className="fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em', color: '#0d9488' }}>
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

      {/* Season Essentials — Signature ShopZone Dark Obsidian-Emerald Showcase */}
      {!loading && seasonPicks.length > 0 && (
        <section className="container pt-5 pb-2">
          <div className="sz-season-panel">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3 mb-md-4">
              <div>
                <div className="sz-season-eyebrow mb-1">Seasonal Edit</div>
                <h2 className="fw-bold text-white mb-0" style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)' }}>
                  Season Essentials
                </h2>
              </div>
              <Link
                to="/shop?deals=true"
                className="sz-season-arrow-btn"
                aria-label="Explore season essentials"
              >
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="sz-season-track">
              {seasonPicks.map((p) => {
                const discountPct =
                  p.compareAtPrice > p.price
                    ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
                    : 0;
                return (
                  <div className="sz-season-track-item" key={p._id}>
                    <Link to={`/product/${p.slug || p._id}`} className="sz-season-card">
                      <div className="sz-season-img">
                        <img src={p.images?.[1] || p.images?.[0]} alt={p.name} loading="lazy" />
                      </div>
                      <div className="sz-season-meta">
                        <div className="sz-season-title text-truncate">{p.name}</div>
                        <div className="sz-season-offer">
                          {discountPct > 0 ? `Min. ${discountPct}% Off` : 'Special Offer'}
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Auto-sliding 4-Slide Showcase Carousel with Selectable Named Tabs (No Arrows) */}
      <section className="container py-4">
        <ShowcaseCarousel />
      </section>

      {/* Recommended For You — Compact Flipkart-style discovery product grid */}
      {!loading && discoveryProducts.length > 0 && (
        <section className="container py-4">
          <div className="d-flex align-items-end justify-content-between gap-2 mb-3">
            <div>
              <div className="fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em', color: '#0d9488' }}>
                Curated Picks
              </div>
              <h2 className="fw-bold mb-0" style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)' }}>
                Recommended For You
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-decoration-none fw-semibold small text-dark d-inline-flex align-items-center gap-1 flex-shrink-0"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="row g-2 g-sm-3">
            {discoveryProducts.map((p, idx) => {
              const hasDiscount = p.compareAtPrice > p.price;
              const discountPct = hasDiscount
                ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
                : 0;
              const savings = hasDiscount ? Math.round(p.compareAtPrice - p.price) : 0;
              const imgUrl =
                p.images?.length > 1 ? p.images[(idx + 1) % p.images.length] : p.images?.[0];

              return (
                <div className="col-6 col-md-4 col-lg-3" key={p._id}>
                  <Link to={`/product/${p.slug || p._id}`} className="sz-discover-card">
                    <div className="sz-discover-img-wrap">
                      <img src={imgUrl} alt={p.name} loading="lazy" />
                      <span className={`sz-discover-badge ${discountPct >= 20 ? 'value' : ''}`}>
                        {discountPct > 0 ? `${discountPct}% Off` : 'Best Value'}
                      </span>
                      {p.rating > 0 && (
                        <span className="sz-discover-rating">
                          <span className="fw-bold">{Number(p.rating).toFixed(1)}</span>
                          <Star size={11} fill="#f59e0b" color="#f59e0b" />
                          {p.numReviews > 0 && (
                            <span className="text-muted">({p.numReviews})</span>
                          )}
                        </span>
                      )}
                    </div>
                    <div className="sz-discover-body">
                      <div className="sz-discover-title">{p.name}</div>
                      <div className="d-flex align-items-center flex-wrap gap-2 mt-1">
                        {hasDiscount && (
                          <span className="sz-discover-mrp sz-tabular">
                            ₹{p.compareAtPrice.toFixed(0)}
                          </span>
                        )}
                        <span className="sz-discover-price-pill sz-tabular">
                          ₹{p.price.toFixed(0)}
                        </span>
                      </div>
                      {savings > 0 && (
                        <div className="sz-discover-save sz-tabular">Save ₹{savings}</div>
                      )}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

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
              <span
                className="badge rounded-pill mb-3 px-3 py-2 fw-semibold"
                style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}
              >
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
                {effectivePromoPicks.map((d) => (
                  <div className="col-6" key={d._id}>
                    <Link to={`/product/${d.slug || d._id}`} className="text-decoration-none">
                      <div className="bg-white rounded-4 p-2 border shadow-sm">
                        <img
                          src={d.images?.[1] || d.images?.[0]}
                          alt={d.name}
                          className="w-100 rounded-3"
                          style={{ aspectRatio: '1/1', objectFit: 'cover' }}
                        />
                        <div className="p-2">
                          <div className="small fw-semibold text-dark text-truncate">{d.name}</div>
                          <div className="small fw-bold sz-tabular" style={{ color: '#059669' }}>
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
          <div className="fw-semibold small text-uppercase mb-1" style={{ letterSpacing: '0.05em', color: '#0d9488' }}>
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
                    style={{ width: 36, height: 36, background: '#ecfdf5', color: '#047857' }}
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
