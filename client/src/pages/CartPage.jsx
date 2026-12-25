import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag, X } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CartPage() {
  const {
    items,
    subtotal,
    discount,
    coupon,
    setCoupon,
    estimatedShipping,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);

  const tax = Number((Math.max(0, subtotal - discount) * 0.08).toFixed(2));
  const total = Number((Math.max(0, subtotal - discount) + estimatedShipping + tax).toFixed(2));

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setApplying(true);
    try {
      const { data } = await api.post('/coupons/validate', { code: code.trim(), subtotal });
      setCoupon(data.coupon);
      setCode('');
      showToast(`Coupon ${data.coupon.code} applied!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid coupon code', 'error');
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-5 my-5 text-center">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 76, height: 76, background: '#f1f5f9', color: '#64748b' }}
        >
          <ShoppingBag size={32} />
        </div>
        <h2 className="fw-bold mb-2">Your shopping bag is empty</h2>
        <p className="text-muted mb-4">Add a few favorites to get started.</p>
        <Link to="/shop" className="btn-sz-primary px-4 py-3">
          Continue Shopping <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold h2 mb-0">Shopping Bag</h1>
        <button type="button" onClick={clearCart} className="btn btn-link text-muted small text-decoration-none">
          Clear bag
        </button>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="sz-card overflow-hidden">
            {items.map((item, idx) => (
              <div
                key={item.key}
                className={`p-3 p-md-4 d-flex gap-3 gap-md-4 align-items-center ${
                  idx < items.length - 1 ? 'border-bottom' : ''
                }`}
              >
                <Link to={`/product/${item.slug || item.product}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="rounded-3 border"
                    style={{ width: 92, height: 92, objectFit: 'cover', background: '#f6f7f9' }}
                  />
                </Link>
                <div className="flex-grow-1 min-w-0">
                  <Link
                    to={`/product/${item.slug || item.product}`}
                    className="fw-bold text-decoration-none text-dark d-block text-truncate"
                  >
                    {item.name}
                  </Link>
                  {(item.color || item.size) && (
                    <div className="small text-muted mt-1">
                      {[item.color, item.size].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
                    <div className="sz-qty">
                      <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)}>
                        <Minus size={14} />
                      </button>
                      <span className="sz-tabular">{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <span className="fw-bold sz-tabular fs-6" style={{ color: '#059669' }}>
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="border-0 bg-transparent text-muted p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="sz-card p-4 position-sticky" style={{ top: 90 }}>
            <h5 className="fw-bold mb-3">Order Summary</h5>

            {/* Promo code */}
            <form onSubmit={applyCoupon} className="d-flex gap-2 mb-2">
              <div className="position-relative flex-grow-1">
                <Tag size={14} className="position-absolute top-50 start-0 translate-middle-y ms-3" style={{ color: '#059669' }} />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Promo (WELCOME10)"
                  className="form-control sz-input ps-5 py-2 small"
                />
              </div>
              <button type="submit" disabled={applying} className="btn-sz-outline py-2 px-3 small">
                Apply
              </button>
            </form>
            {coupon && (
              <div className="d-flex justify-content-between align-items-center small bg-success-subtle text-success rounded-3 px-3 py-2 mb-3">
                <span>
                  <strong>{coupon.code}</strong> applied
                </span>
                <X size={14} role="button" onClick={() => setCoupon(null)} />
              </div>
            )}

            <div className="d-flex justify-content-between small text-muted mb-2 mt-3">
              <span>Subtotal</span>
              <span className="sz-tabular text-dark fw-medium">₹{subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="d-flex justify-content-between small text-success mb-2">
                <span>Discount</span>
                <span className="sz-tabular fw-medium">-₹{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between small text-muted mb-2">
              <span>Shipping</span>
              <span className="sz-tabular text-dark fw-medium">
                {estimatedShipping === 0 ? 'FREE' : `₹${estimatedShipping.toFixed(2)}`}
              </span>
            </div>
            <div className="d-flex justify-content-between small text-muted mb-3">
              <span>Estimated Tax (8%)</span>
              <span className="sz-tabular text-dark fw-medium">₹{tax.toFixed(2)}</span>
            </div>
            <hr />
            <div className="d-flex justify-content-between align-items-center fw-bold mb-4">
              <span>Total</span>
              <span className="sz-tabular fs-4">₹{total.toFixed(2)}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-sz-primary w-100 py-3"
            >
              Proceed to Checkout <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
