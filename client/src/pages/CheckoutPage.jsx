import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Truck, Smartphone, Banknote, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, discount, coupon, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'United States',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shippingCost = shippingMethod === 'express' ? 14.99 : discountedSubtotal >= 50 ? 0 : 5.99;
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const total = Number((discountedSubtotal + shippingCost + tax).toFixed(2));

  if (items.length === 0) {
    return (
      <div className="container py-5 my-5 text-center">
        <h3 className="fw-bold mb-2">Nothing to check out</h3>
        <p className="text-muted mb-4">Your shopping bag is currently empty.</p>
        <Link to="/shop" className="btn-sz-primary">Browse Shop</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({
          product: i.product,
          name: i.name,
          quantity: i.quantity,
          color: i.color,
          size: i.size,
        })),
        shippingAddress: shipping,
        shippingMethod,
        paymentMethod,
        couponCode: coupon?.code || '',
      });
      clearCart();
      showToast('Order placed successfully!');
      navigate(`/order-success/${data.order._id}`, { state: { order: data.order } });
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="mb-4">
        <h1 className="fw-bold h2 mb-1">Checkout</h1>
        <p className="text-muted small mb-0">Complete your delivery details and confirm your order.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-lg-7">
            {/* Shipping Address */}
            <div className="sz-card p-4 mb-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <span className="badge rounded-circle bg-dark text-white" style={{ width: 26, height: 26 }}>1</span>
                Shipping Address
              </h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="small fw-medium mb-1">Full Name *</label>
                  <input
                    required
                    className="form-control sz-input"
                    value={shipping.fullName}
                    onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="small fw-medium mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    className="form-control sz-input"
                    value={shipping.email}
                    onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="small fw-medium mb-1">Street Address *</label>
                  <input
                    required
                    className="form-control sz-input"
                    placeholder="123 Main Street, Apt 4B"
                    value={shipping.street}
                    onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="small fw-medium mb-1">City *</label>
                  <input
                    required
                    className="form-control sz-input"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="small fw-medium mb-1">State *</label>
                  <input
                    required
                    className="form-control sz-input"
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="small fw-medium mb-1">Postal Code *</label>
                  <input
                    required
                    className="form-control sz-input"
                    value={shipping.postalCode}
                    onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="small fw-medium mb-1">Phone</label>
                  <input
                    className="form-control sz-input"
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="small fw-medium mb-1">Country</label>
                  <input
                    className="form-control sz-input"
                    value={shipping.country}
                    onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Shipping Method */}
            <div className="sz-card p-4 mb-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <span className="badge rounded-circle bg-dark text-white" style={{ width: 26, height: 26 }}>2</span>
                Delivery Method
              </h5>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label
                    className={`d-flex align-items-start gap-3 p-3 rounded-4 border h-100 ${
                      shippingMethod === 'standard' ? 'border-dark bg-light' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                      className="mt-1"
                    />
                    <div className="flex-grow-1">
                      <div className="fw-semibold small d-flex justify-content-between">
                        <span>Standard (3–5 days)</span>
                        <span className="sz-tabular">{discountedSubtotal >= 50 ? 'FREE' : '₹5.99'}</span>
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                        <Truck size={12} className="me-1" /> Free on orders over ₹50
                      </div>
                    </div>
                  </label>
                </div>
                <div className="col-sm-6">
                  <label
                    className={`d-flex align-items-start gap-3 p-3 rounded-4 border h-100 ${
                      shippingMethod === 'express' ? 'border-dark bg-light' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                      className="mt-1"
                    />
                    <div className="flex-grow-1">
                      <div className="fw-semibold small d-flex justify-content-between">
                        <span>Express (1–2 days)</span>
                        <span className="sz-tabular">₹14.99</span>
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>Priority air dispatch</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="sz-card p-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <span className="badge rounded-circle bg-dark text-white" style={{ width: 26, height: 26 }}>3</span>
                Payment Method
              </h5>
              <div className="d-flex flex-column gap-2">
                {[
                  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Instant demo payment confirmation' },
                  { id: 'upi', label: 'UPI / Instant Bank Transfer', icon: Smartphone, desc: 'Fast zero-fee digital payment' },
                  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when your package arrives' },
                ].map((m) => (
                  <label
                    key={m.id}
                    className={`d-flex align-items-center gap-3 p-3 rounded-4 border ${
                      paymentMethod === m.id ? 'border-dark bg-light' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                    />
                    <m.icon size={18} style={{ color: '#059669' }} />
                    <div>
                      <div className="fw-semibold small">{m.label}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>{m.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="col-lg-5">
            <div className="sz-card p-4 position-sticky" style={{ top: 90 }}>
              <h5 className="fw-bold mb-3">Order Summary ({items.length})</h5>
              <div className="d-flex flex-column gap-3 mb-3" style={{ maxHeight: 280, overflowY: 'auto' }}>
                {items.map((i) => (
                  <div className="d-flex align-items-center gap-3" key={i.key}>
                    <img
                      src={i.image}
                      alt={i.name}
                      className="rounded-3 border"
                      style={{ width: 56, height: 56, objectFit: 'cover', background: '#f6f7f9' }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="small fw-semibold text-truncate">{i.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Qty {i.quantity}</div>
                    </div>
                    <span className="small fw-bold sz-tabular">₹{(i.price * i.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <hr />
              <div className="d-flex justify-content-between small text-muted mb-2">
                <span>Subtotal</span>
                <span className="sz-tabular text-dark">₹{subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="d-flex justify-content-between small text-success mb-2">
                  <span>Promo ({coupon?.code})</span>
                  <span className="sz-tabular">-₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between small text-muted mb-2">
                <span>Shipping</span>
                <span className="sz-tabular text-dark">{shippingCost === 0 ? 'FREE' : `₹${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="d-flex justify-content-between small text-muted mb-3">
                <span>Tax (8%)</span>
                <span className="sz-tabular text-dark">₹{tax.toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between align-items-center fw-bold mb-4">
                <span>Total Due</span>
                <span className="sz-tabular fs-4">₹{total.toFixed(2)}</span>
              </div>

              <button type="submit" disabled={submitting} className="btn-sz-primary w-100 py-3">
                {submitting ? 'Placing Order...' : `Place Order — ₹${total.toFixed(2)}`}
                {!submitting && <ArrowRight size={17} />}
              </button>

              <div className="d-flex align-items-center justify-content-center gap-2 text-muted small mt-3">
                <ShieldCheck size={15} className="text-success" />
                Encrypted &amp; secure checkout
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
