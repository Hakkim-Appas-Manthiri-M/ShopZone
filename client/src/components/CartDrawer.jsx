import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const {
    items,
    count,
    subtotal,
    discount,
    remainingForFreeShipping,
    freeShippingThreshold,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  const progress = Math.min(100, ((freeShippingThreshold - remainingForFreeShipping) / freeShippingThreshold) * 100);

  const goToCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            className="sz-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
          />
          <motion.aside
            className="sz-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
          >
            {/* Header */}
            <div className="d-flex align-items-center justify-content-between p-4 border-bottom">
              <div className="d-flex align-items-center gap-2">
                <ShoppingBag size={20} />
                <h5 className="mb-0 fw-bold">Your Bag</h5>
                <span className="badge rounded-pill bg-light text-dark border sz-tabular">{count}</span>
              </div>
              <button
                type="button"
                className="sz-icon-btn"
                onClick={closeDrawer}
                aria-label="Close bag"
              >
                <X size={20} />
              </button>
            </div>

            {/* Free shipping meter */}
            {items.length > 0 && (
              <div className="px-4 py-3 border-bottom" style={{ backgroundColor: '#f8fafc' }}>
                <div className="d-flex align-items-center gap-2 small mb-2">
                  <Truck size={15} className={remainingForFreeShipping === 0 ? 'text-success' : 'text-primary'} />
                  {remainingForFreeShipping === 0 ? (
                    <span className="fw-semibold text-success">You unlocked FREE Standard Shipping!</span>
                  ) : (
                    <span className="text-secondary">
                      Add <strong className="sz-tabular text-dark">₹{remainingForFreeShipping.toFixed(2)}</strong> more for free shipping
                    </span>
                  )}
                </div>
                <div className="rounded-pill overflow-hidden" style={{ height: 6, background: '#e2e8f0' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                    style={{
                      height: '100%',
                      background: remainingForFreeShipping === 0 ? '#10b981' : '#2563eb',
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-grow-1 overflow-auto p-4">
              {items.length === 0 ? (
                <div className="text-center py-5">
                  <div
                    className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 68, height: 68, background: '#f1f5f9', color: '#64748b' }}
                  >
                    <ShoppingBag size={28} />
                  </div>
                  <h6 className="fw-bold mb-1">Your bag is empty</h6>
                  <p className="text-muted small mb-4">Discover curated essentials picked just for you.</p>
                  <Link to="/shop" onClick={closeDrawer} className="btn-sz-primary">
                    Explore Shop <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.key}
                        layout
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="d-flex gap-3 pb-3 border-bottom"
                      >
                        <Link to={`/product/${item.slug || item.product}`} onClick={closeDrawer}>
                          <img
                            src={item.image}
                            alt={item.name}
                            className="rounded-3 border"
                            style={{ width: 76, height: 76, objectFit: 'cover', background: '#f6f7f9' }}
                          />
                        </Link>
                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <Link
                              to={`/product/${item.slug || item.product}`}
                              onClick={closeDrawer}
                              className="fw-semibold small text-decoration-none text-dark text-truncate"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              className="border-0 bg-transparent text-muted p-0"
                              aria-label="Remove item"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          {(item.color || item.size) && (
                            <div className="text-muted mt-1" style={{ fontSize: '0.76rem' }}>
                              {[item.color, item.size].filter(Boolean).join(' · ')}
                            </div>
                          )}
                          <div className="d-flex align-items-center justify-content-between mt-2">
                            <div className="sz-qty">
                              <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)}>
                                <Minus size={13} />
                              </button>
                              <span className="sz-tabular">{item.quantity}</span>
                              <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)}>
                                <Plus size={13} />
                              </button>
                            </div>
                            <span className="fw-bold small sz-tabular">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-4 border-top bg-white">
                <div className="d-flex justify-content-between small text-muted mb-1">
                  <span>Subtotal</span>
                  <span className="sz-tabular text-dark fw-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="d-flex justify-content-between small text-success mb-1">
                    <span>Promo Discount</span>
                    <span className="sz-tabular fw-medium">-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between small text-muted mb-3">
                  <span>Shipping</span>
                  <span className="sz-tabular">
                    {remainingForFreeShipping === 0 ? 'FREE' : '₹5.99'}
                  </span>
                </div>
                <div className="d-flex justify-content-between fw-bold mb-3">
                  <span>Estimated Total</span>
                  <span className="sz-tabular fs-5">
                    ₹{Math.max(0, subtotal - discount + (remainingForFreeShipping === 0 ? 0 : 5.99)).toFixed(2)}
                  </span>
                </div>
                <div className="d-grid gap-2">
                  <button type="button" onClick={goToCheckout} className="btn-sz-primary w-100 py-2">
                    Proceed to Checkout <ArrowRight size={16} />
                  </button>
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="btn-sz-outline w-100 py-2"
                  >
                    View Full Bag
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
