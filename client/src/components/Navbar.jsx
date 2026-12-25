import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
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
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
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
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState(() => {
    try {
      return localStorage.getItem('sz_delivery_location') || '';
    } catch {
      return '';
    }
  });
  const [locInput, setLocInput] = useState('');

  const openLocationModal = () => {
    setLocInput(deliveryLocation);
    setLocModalOpen(true);
  };

  const saveLocation = (value) => {
    const clean = String(value || '').trim();
    setDeliveryLocation(clean);
    try {
      if (clean) localStorage.setItem('sz_delivery_location', clean);
      else localStorage.removeItem('sz_delivery_location');
    } catch {
      // ignore storage errors
    }
    setLocModalOpen(false);
  };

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
              <Link to="/wishlist" className="sz-icon-btn d-none d-sm-inline-flex d-md-none" aria-label="Wishlist" title="Wishlist">
                <Heart size={19} />
                {user?.wishlist?.length > 0 && (
                  <span className="sz-badge-dot">{user.wishlist.length}</span>
                )}
              </Link>

              <button
                type="button"
                className="sz-icon-btn d-inline-flex d-md-none"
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

              {/* Delivery Location Selector (before Login / Signup) */}
              <button
                type="button"
                onClick={openLocationModal}
                className="sz-nav-location-btn d-none d-lg-inline-flex me-1"
                title="Set delivery location"
              >
                <MapPin size={15} style={{ color: '#6ee7b7', flexShrink: 0 }} />
                <span className="d-flex flex-column" style={{ maxWidth: 118 }}>
                  <span style={{ fontSize: '0.64rem', opacity: 0.72 }}>Deliver to</span>
                  <span className="fw-semibold text-truncate" style={{ fontSize: '0.76rem' }}>
                    {deliveryLocation || 'Select location'}
                  </span>
                </span>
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
                        background: isAdmin ? '#d97706' : '#0d9488',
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
                                style={{
                                  background: '#ecfdf5',
                                  color: '#047857',
                                  border: '1px solid #a7f3d0',
                                  fontSize: '0.68rem',
                                }}
                              >
                                Administrator
                              </span>
                            )}
                          </div>
                          {isAdmin && (
                            <Link
                              to="/admin"
                              onClick={() => setMenuOpen(false)}
                              className="sz-dropdown-item sz-dropdown-admin"
                            >
                              <ShieldCheck size={16} /> Admin Panel
                            </Link>
                          )}
                          <Link
                            to="/profile"
                            onClick={() => setMenuOpen(false)}
                            className="sz-dropdown-item"
                          >
                            <User size={16} className="sz-dropdown-icon" /> My Profile
                          </Link>
                          <Link
                            to="/orders"
                            onClick={() => setMenuOpen(false)}
                            className="sz-dropdown-item"
                          >
                            <Package size={16} className="sz-dropdown-icon" /> My Orders
                          </Link>
                          <Link
                            to="/wishlist"
                            onClick={() => setMenuOpen(false)}
                            className="sz-dropdown-item"
                          >
                            <Heart size={16} className="sz-dropdown-icon" /> Wishlist
                          </Link>
                          <hr className="my-1" />
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="sz-dropdown-item sz-dropdown-logout w-100 border-0"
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
                {/* Delivery Location Selector (before Login / Signup) */}
              <button
                type="button"
                onClick={openLocationModal}
                className="sz-nav-location-btn d-none d-lg-inline-flex me-1"
                title="Set delivery location"
              >
                <MapPin size={15} style={{ color: '#6ee7b7', flexShrink: 0 }} />
                <span className="d-flex flex-column" style={{ maxWidth: 118 }}>
                  <span style={{ fontSize: '0.64rem', opacity: 0.72 }}>Deliver to</span>
                  <span className="fw-semibold text-truncate" style={{ fontSize: '0.76rem' }}>
                    {deliveryLocation || 'Select location'}
                  </span>
                </span>
              </button>

              {user ? (
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0 flex-grow-1">
                      <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                        style={{
                          width: 38,
                          height: 38,
                          fontSize: '0.92rem',
                          background: isAdmin ? '#d97706' : '#0d9488',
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

      {/* Delivery Location Modal */}
      {locModalOpen && (
        <>
          <div
            className="sz-drawer-backdrop"
            style={{ zIndex: 1075 }}
            onClick={() => setLocModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose delivery location"
            className="position-fixed top-50 start-50 translate-middle bg-white rounded-4 border shadow-lg p-4"
            style={{ width: 'min(420px, calc(100vw - 24px))', zIndex: 1080 }}
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="d-flex align-items-center gap-2">
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center"
                  style={{ width: 34, height: 34, background: '#ecfdf5', color: '#059669' }}
                >
                  <MapPin size={17} />
                </span>
                <h6 className="fw-bold mb-0">Delivery Location</h6>
              </div>
              <button
                type="button"
                className="sz-icon-btn"
                onClick={() => setLocModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="small text-muted mb-3">
              Enter your city or 6-digit pincode to see faster delivery options.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveLocation(locInput);
              }}
              className="d-flex gap-2 mb-3"
            >
              <input
                type="text"
                value={locInput}
                onChange={(e) => setLocInput(e.target.value)}
                placeholder="e.g. 600001 or Chennai"
                className="form-control sz-input py-2"
                autoFocus
              />
              <button type="submit" className="btn-sz-accent py-2 px-3 flex-shrink-0">
                Apply
              </button>
            </form>

            <div className="small fw-semibold text-muted mb-2">Popular Cities</div>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {['Chennai', 'Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Kolkata'].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => saveLocation(city)}
                  className={`sz-popular-chip ${deliveryLocation === city ? 'active' : ''}`}
                  style={
                    deliveryLocation === city
                      ? { background: '#ecfdf5', color: '#047857', borderColor: '#6ee7b7' }
                      : undefined
                  }
                >
                  {city}
                </button>
              ))}
            </div>

            {deliveryLocation && (
              <button
                type="button"
                onClick={() => saveLocation('')}
                className="btn btn-sm btn-link text-danger text-decoration-none p-0 fw-medium"
              >
                Clear saved location
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
