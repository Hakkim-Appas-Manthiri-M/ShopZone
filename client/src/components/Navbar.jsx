import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Search,
  Heart,
  User,
  Menu,
  X,
  ShieldCheck,
  Package,
  LogOut,
  ChevronDown,
  ChevronRight,
  Home,
  LayoutGrid,
  Tag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ onOpenSearch }) {
  const { user, isAdmin, logout } = useAuth();
  const { count, openDrawer } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const currentCategory = params.get('category');
  const isDeals = params.get('deals') === 'true';

  const isHomeActive = location.pathname === '/';
  const isShopAllActive = location.pathname === '/shop' && !currentCategory && !isDeals;
  const isDealsActive = location.pathname === '/shop' && isDeals;

  const isWishlistActive = location.pathname === '/wishlist';
  const isOrdersActive = location.pathname === '/orders';
  const isProfileActive = location.pathname === '/profile';

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Bulletproof fullscreen scroll lock on <html> and <body> while mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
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

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 992) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      html.classList.remove('sz-scroll-locked');
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const mobileLinks = [
    { to: '/', label: 'Home', icon: Home, active: isHomeActive },
    { to: '/shop', label: 'Shop All', icon: LayoutGrid, active: isShopAllActive },
    { to: '/shop?deals=true', label: 'Deals & Offers', icon: Tag, active: isDealsActive },
    {
      to: '/wishlist',
      label: 'Wishlist',
      icon: Heart,
      active: isWishlistActive,
      badge: user?.wishlist?.length || 0,
    },
    ...(user
      ? [
        { to: '/orders', label: 'My Orders', icon: Package, active: isOrdersActive },
        { to: '/profile', label: 'Profile', icon: User, active: isProfileActive },
      ]
      : []),
  ];

  return (
    <>
      <header className={`sz-navbar sticky-top ${scrolled ? 'scrolled' : ''}`}>
        <div className="container py-2">
          <div className="d-flex align-items-center justify-content-between gap-3" style={{ minHeight: 54 }}>
            {/* Brand */}
            <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
              <span className="sz-logo-badge">
                <img src="/images/shopzone-logo.svg" alt="ShopZone logo" />
              </span>
              <span className="sz-display fw-bold fs-5 text-white">
                Shop<span className="sz-brand-word-logo">Zone</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="d-none d-lg-flex align-items-center">
              <Link to="/" className={`sz-nav-link ${isHomeActive ? 'active' : ''}`}>
                Home
              </Link>
              <Link to="/shop" className={`sz-nav-link ${isShopAllActive ? 'active' : ''}`}>
                Shop
              </Link>
              <Link to="/shop?deals=true" className={`sz-nav-link ${isDealsActive ? 'active' : ''}`}>
                Deals
              </Link>
              {/* Strictly ONLY visible when authenticated user has role === 'admin' */}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className="sz-nav-link sz-nav-admin d-inline-flex align-items-center gap-1"
                >
                  <ShieldCheck size={15} />
                  Admin Panel
                </NavLink>
              )}
            </nav>

            {/* Right Actions */}
            <div className="d-flex align-items-center gap-1 gap-sm-2">
              <button
                type="button"
                className="sz-icon-btn"
                onClick={onOpenSearch}
                aria-label="Search products"
                title="Search"
              >
                <Search size={19} />
              </button>

              <Link to="/wishlist" className="sz-icon-btn d-none d-sm-inline-flex" aria-label="Wishlist" title="Wishlist">
                <Heart size={19} />
                {user?.wishlist?.length > 0 && (
                  <span className="sz-badge-dot">{user.wishlist.length}</span>
                )}
              </Link>

              <button
                type="button"
                className="sz-icon-btn"
                onClick={openDrawer}
                aria-label="Open cart"
                title="Cart"
              >
                <ShoppingBag size={19} />
                <AnimatePresence mode="popLayout">
                  {count > 0 && (
                    <motion.span
                      key={count}
                      className="sz-badge-dot sz-tabular"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    >
                      {count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {user ? (
                <div className="position-relative d-none d-sm-block">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    className="sz-nav-user-btn py-1 px-2 pe-3 d-flex align-items-center gap-2"
                  >
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
                      style={{
                        width: 28,
                        height: 28,
                        fontSize: '0.75rem',
                        background: isAdmin ? '#ff6529' : '#2563eb',
                        color: '#ffffff',
                      }}
                    >
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                    <span className="d-none d-md-inline">{user.name?.split(' ')[0]}</span>
                    <ChevronDown size={14} style={{ opacity: 0.85 }} />
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <>
                        <div
                          className="position-fixed top-0 start-0 w-100 h-100"
                          style={{ zIndex: 1030 }}
                          onClick={() => setMenuOpen(false)}
                        />
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.97 }}
                          transition={{ duration: 0.16 }}
                          className="position-absolute end-0 mt-2 bg-white rounded-4 border p-2"
                          style={{
                            width: 230,
                            boxShadow: '0 16px 40px rgba(15, 23, 42, 0.12)',
                            zIndex: 1040,
                            borderColor: '#e8ecf2',
                          }}
                        >
                          <div className="px-3 py-2 border-bottom mb-1">
                            <div className="fw-semibold small text-truncate">{user.name}</div>
                            <div className="text-muted text-truncate" style={{ fontSize: '0.76rem' }}>
                              {user.email}
                            </div>
                            {isAdmin && (
                              <span
                                className="badge rounded-pill mt-1"
                                style={{ background: '#eff6ff', color: '#1d4ed8', fontSize: '0.68rem' }}
                              >
                                Administrator
                              </span>
                            )}
                          </div>
                          {isAdmin && (
                            <Link
                              to="/admin"
                              onClick={() => setMenuOpen(false)}
                              className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none small fw-semibold"
                              style={{ color: '#1d4ed8', background: '#f8fafc' }}
                            >
                              <ShieldCheck size={16} /> Admin Panel
                            </Link>
                          )}
                          <Link
                            to="/profile"
                            onClick={() => setMenuOpen(false)}
                            className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none small text-dark"
                          >
                            <User size={16} className="text-muted" /> My Profile
                          </Link>
                          <Link
                            to="/orders"
                            onClick={() => setMenuOpen(false)}
                            className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none small text-dark"
                          >
                            <Package size={16} className="text-muted" /> My Orders
                          </Link>
                          <Link
                            to="/wishlist"
                            onClick={() => setMenuOpen(false)}
                            className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none small text-dark"
                          >
                            <Heart size={16} className="text-muted" /> Wishlist
                          </Link>
                          <hr className="my-1" />
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-100 border-0 bg-transparent d-flex align-items-center gap-2 px-3 py-2 rounded-3 small text-danger fw-medium"
                          >
                            <LogOut size={16} /> Sign Out
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="d-none d-sm-flex align-items-center gap-2">
                  <Link to="/login" className="sz-nav-login-btn">
                    Login
                  </Link>
                  <Link to="/register" className="sz-nav-join-btn">
                    Signup
                  </Link>
                </div>
              )}

              {/* Mobile toggle */}
              <button
                type="button"
                className="sz-icon-btn d-lg-none"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Menu — expands top-to-bottom on open, closes bottom-to-top */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="sz-mobile-menu d-lg-none"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Fixed top menu bar */}
            <div className="sz-mobile-menu-header">
              <div className="container py-2">
                <div
                  className="d-flex align-items-center justify-content-between gap-3"
                  style={{ minHeight: 54 }}
                >
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="d-flex align-items-center gap-2 text-decoration-none"
                  >
                    <span className="sz-logo-badge">
                      <img src="/images/shopzone-logo.svg" alt="ShopZone logo" />
                    </span>
                    <span className="sz-display fw-bold fs-5 text-white">
                      Shop<span className="sz-brand-word-logo">Zone</span>
                    </span>
                  </Link>

                  <button
                    type="button"
                    className="sz-icon-btn sz-mobile-close-btn"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                  >
                    <X size={21} />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable fullscreen body — clean light editorial list */}
            <div className="sz-mobile-menu-body">
              <div className="container py-2 py-sm-3">
                <nav className="d-flex flex-column" aria-label="Primary mobile navigation">
                  {mobileLinks.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.04 + idx * 0.025, duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Link
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`sz-mobile-nav-item ${item.active ? 'active' : ''}`}
                        >
                          <span className="d-flex align-items-center gap-3 min-w-0">
                            <span className="sz-mobile-nav-icon">
                              <Icon size={17} />
                            </span>
                            <span className="text-truncate">{item.label}</span>
                            {item.badge > 0 && (
                              <span className="sz-mobile-nav-badge sz-tabular">{item.badge}</span>
                            )}
                          </span>
                          <ChevronRight size={16} className="sz-mobile-nav-chevron flex-shrink-0" />
                        </Link>
                      </motion.div>
                    );
                  })}

                  {isAdmin && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.04 + mobileLinks.length * 0.025,
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="pt-2 mt-1"
                    >
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="sz-mobile-nav-item sz-mobile-nav-admin"
                      >
                        <span className="d-flex align-items-center gap-3 min-w-0">
                          <span className="sz-mobile-nav-icon">
                            <ShieldCheck size={17} />
                          </span>
                          <span className="text-truncate">Admin Panel</span>
                        </span>
                        <ChevronRight size={16} className="flex-shrink-0" style={{ opacity: 0.85 }} />
                      </Link>
                    </motion.div>
                  )}
                </nav>
              </div>
            </div>

            {/* Compact bottom account / auth footer */}
            <div className="sz-mobile-menu-footer">
              <div className="container py-3">
                {user ? (
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0 flex-grow-1">
                      <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                        style={{
                          width: 38,
                          height: 38,
                          fontSize: '0.92rem',
                          background: isAdmin ? '#ff6529' : '#0f172a',
                          color: '#ffffff',
                        }}
                      >
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-grow-1">
                        <div className="fw-semibold text-dark text-truncate" style={{ fontSize: '0.9rem' }}>
                          {user.name}
                        </div>
                        <div className="text-truncate" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {isAdmin ? 'Administrator' : user.email}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="sz-mobile-logout-btn flex-shrink-0 d-inline-flex align-items-center gap-1"
                    >
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="d-flex gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-sz-outline flex-grow-1 py-2 text-center"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="btn-sz-primary flex-grow-1 py-2 text-center"
                    >
                      Signup
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
