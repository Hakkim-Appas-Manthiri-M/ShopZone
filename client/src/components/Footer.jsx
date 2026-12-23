import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const SHOP_LINKS = [
  { to: '/shop', label: 'All Products' },
  { to: '/shop?category=Electronics', label: 'Electronics' },
  { to: '/shop?category=Fashion', label: 'Fashion' },
  { to: '/shop?category=Home%20%26%20Living', label: 'Home & Living' },
  { to: '/shop?deals=true', label: 'Special Deals' },
];

const ACCOUNT_LINKS = [
  { to: '/profile', label: 'My Profile' },
  { to: '/orders', label: 'Track Orders' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Shopping Bag' },
];

function FooterAccordionSection({ title, links, isOpen, onToggle }) {
  return (
    <div className="sz-footer-accordion">
      {/* Mobile collapsible header */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="sz-footer-accordion-btn d-flex d-md-none align-items-center justify-content-between w-100"
      >
        <span className="sz-footer-heading mb-0">{title}</span>
        {isOpen ? (
          <ChevronUp size={18} className="sz-footer-chevron" />
        ) : (
          <ChevronDown size={18} className="sz-footer-chevron" />
        )}
      </button>

      {/* Mobile animated dropdown list */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="mobile-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="d-md-none overflow-hidden"
          >
            <ul className="list-unstyled d-flex flex-column gap-2 small pt-1 pb-3 mb-0">
              {links.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="sz-footer-link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tablet & Desktop always-visible list */}
      <div className="d-none d-md-block">
        <h6 className="sz-footer-heading">{title}</h6>
        <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
          {links.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className="sz-footer-link">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Footer() {
  const [openSections, setOpenSections] = useState({
    shop: false,
    account: false,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <footer className="sz-footer mt-5">
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-4">
            <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
              <span className="sz-logo-badge">
                <img src="/images/shopzone-logo.svg" alt="ShopZone logo" />
              </span>
              <span className="sz-display fw-bold fs-5 text-white">
                Shop<span className="sz-brand-word-logo">Zone</span>
              </span>
            </Link>
            <p className="small mb-3" style={{ maxWidth: 320, lineHeight: 1.65, color: '#cbd5e1' }}>
              Curated everyday essentials crafted for calm, modern living. Thoughtful design,
              transparent pricing, and fast doorstep delivery.
            </p>
            <div className="d-flex flex-wrap gap-3 small" style={{ color: '#e2e8f0' }}>
              <span className="d-inline-flex align-items-center gap-1">
                <Truck size={14} /> Free Shipping ₹50+
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <RotateCcw size={14} /> 30-Day Returns
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <ShieldCheck size={14} /> Secure Pay
              </span>
            </div>
          </div>

          <div className="col-12 col-md-4 col-lg-2 offset-lg-1">
            <FooterAccordionSection
              title="Shop"
              links={SHOP_LINKS}
              isOpen={openSections.shop}
              onToggle={() => toggleSection('shop')}
            />
          </div>

          <div className="col-12 col-md-4 col-lg-2 mt-0 mt-md-4">
            <FooterAccordionSection
              title="Account"
              links={ACCOUNT_LINKS}
              isOpen={openSections.account}
              onToggle={() => toggleSection('account')}
            />
          </div>

          <div className="col-md-4 col-lg-3">
            <h6 className="sz-footer-heading">Customer Care</h6>
            <p className="small mb-2 fw-medium" style={{ color: '#f8fafc' }}>support@shopzone.com</p>
            <p className="small mb-3" style={{ color: '#94a3b8' }}>Mon – Fri, 9:00 AM – 6:00 PM EST</p>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="sz-footer-chip d-inline-flex align-items-center gap-1">
                <CreditCard size={12} /> Visa
              </span>
              <span className="sz-footer-chip">Mastercard</span>
              <span className="sz-footer-chip">UPI</span>
              <span className="sz-footer-chip">COD</span>
            </div>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: 'rgba(148, 163, 184, 0.25)', opacity: 1 }} />
        <div
          className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small"
          style={{ color: '#94a3b8' }}
        >
          <span>© {new Date().getFullYear()} ShopZone. All rights reserved.</span>
          <div className="d-flex gap-3">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Shipping Info</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
