import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Check,
  Clock,
  PackageCheck,
  Truck,
  Home,
} from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';

const STEPS = [
  { key: 'Pending', label: 'Pending', Icon: Clock },
  { key: 'Processing', label: 'Processing', Icon: PackageCheck },
  { key: 'Shipped', label: 'Shipped', Icon: Truck },
  { key: 'Delivered', label: 'Delivered', Icon: Home },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const { showToast } = useToast();

  const fetchOrders = () => {
    setLoading(true);
    api
      .get('/orders/mine')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(fetchOrders, []);

  const cancelOrder = async (orderId) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast('Order cancelled and refunded');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order', 'error');
    }
  };

  return (
    <div className="container py-5">
      <div className="mb-4">
        <h1 className="fw-bold h2 mb-1">My Orders</h1>
        <p className="text-muted small mb-0">Track active shipments and review past purchases.</p>
      </div>

      {loading ? (
        <div className="d-flex flex-column gap-3">
          {[1, 2].map((n) => (
            <div key={n} className="sz-skeleton" style={{ height: 120 }} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="sz-card p-5 text-center">
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 64, height: 64, background: '#f1f5f9', color: '#64748b' }}
          >
            <Package size={28} />
          </div>
          <h5 className="fw-bold mb-1">No orders yet</h5>
          <p className="text-muted small mb-4">When you place an order, it will appear right here.</p>
          <Link to="/shop" className="btn-sz-primary">
            Start Shopping <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => {
            const isOpen = expanded === order._id;
            const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);

            return (
              <div className="sz-card overflow-hidden" key={order._id}>
                <div
                  className="p-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
                  role="button"
                  onClick={() => setExpanded(isOpen ? null : order._id)}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="d-flex">
                      {order.items?.slice(0, 2).map((item, idx) => (
                        <img
                          key={idx}
                          src={item.image}
                          alt={item.name}
                          className="rounded-3 border bg-light"
                          style={{
                            width: 48,
                            height: 48,
                            objectFit: 'cover',
                            marginLeft: idx > 0 ? -14 : 0,
                          }}
                        />
                      ))}
                    </div>
                    <div>
                      <div className="fw-bold sz-tabular">{order.orderNumber}</div>
                      <div className="text-muted small">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        · {order.items?.length} item{order.items?.length === 1 ? '' : 's'}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <StatusBadge status={order.status} />
                    <span className="fw-bold sz-tabular fs-6">₹{Number(order.totalPrice).toFixed(2)}</span>
                    {isOpen ? <ChevronUp size={18} className="text-muted" /> : <ChevronDown size={18} className="text-muted" />}
                  </div>
                </div>

                {isOpen && (
                  <div className="p-4 pt-3 border-top" style={{ background: '#fafbfc' }}>
                    {order.status !== 'Cancelled' ? (
                      <div className="mb-4 px-1 pt-2 pb-1">
                        <div className="position-relative d-flex justify-content-between align-items-start">
                          {/* Background track line */}
                          <div
                            className="position-absolute rounded-pill"
                            style={{
                              top: 19,
                              left: '12.5%',
                              right: '12.5%',
                              height: 4,
                              backgroundColor: '#e2e8f0',
                              zIndex: 0,
                            }}
                          />
                          {/* Animated filled progress track */}
                          <motion.div
                            className="position-absolute rounded-pill"
                            initial={{ width: 0 }}
                            animate={{
                              width: `${
                                currentStepIdx <= 0
                                  ? 0
                                  : Math.min(100, (currentStepIdx / (STEPS.length - 1)) * 100) * 0.75
                              }%`,
                            }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                              top: 19,
                              left: '12.5%',
                              height: 4,
                              background: 'linear-gradient(90deg, #059669 0%, #2563eb 100%)',
                              zIndex: 1,
                            }}
                          />

                          {STEPS.map((step, idx) => {
                            const isCompleted =
                              idx < currentStepIdx ||
                              (order.status === 'Delivered' && idx === currentStepIdx);
                            const isActive =
                              idx === currentStepIdx && order.status !== 'Delivered';
                            const StepIcon = step.Icon;
                            const historyEntry = order.statusHistory?.find(
                              (h) => h.status === step.key
                            );

                            return (
                              <div
                                key={step.key}
                                className="d-flex flex-column align-items-center text-center position-relative"
                                style={{ width: '25%', zIndex: 2 }}
                              >
                                <motion.div
                                  initial={{ scale: 0.75, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ delay: idx * 0.08, type: 'spring', stiffness: 360, damping: 24 }}
                                  className={`rounded-circle d-inline-flex align-items-center justify-content-center ${
                                    isActive ? 'sz-step-pulse' : ''
                                  }`}
                                  style={{
                                    width: 40,
                                    height: 40,
                                    backgroundColor: isCompleted
                                      ? '#059669'
                                      : isActive
                                      ? '#2563eb'
                                      : '#f1f5f9',
                                    color: isCompleted || isActive ? '#ffffff' : '#94a3b8',
                                    border: isCompleted
                                      ? '3px solid #d1fae5'
                                      : isActive
                                      ? '3px solid #dbeafe'
                                      : '2px solid #cbd5e1',
                                    boxShadow: isCompleted
                                      ? '0 4px 12px rgba(5, 150, 105, 0.25)'
                                      : isActive
                                      ? '0 4px 14px rgba(37, 99, 235, 0.3)'
                                      : 'none',
                                  }}
                                >
                                  {isCompleted ? (
                                    <motion.span
                                      initial={{ scale: 0, rotate: -25 }}
                                      animate={{ scale: 1, rotate: 0 }}
                                      transition={{ type: 'spring', stiffness: 450, damping: 20, delay: idx * 0.08 + 0.08 }}
                                      className="d-inline-flex"
                                    >
                                      <Check size={19} strokeWidth={3} />
                                    </motion.span>
                                  ) : (
                                    <StepIcon size={17} strokeWidth={2.2} />
                                  )}
                                </motion.div>

                                <div
                                  className={`mt-2 small ${
                                    isCompleted
                                      ? 'fw-bold text-success'
                                      : isActive
                                      ? 'fw-bold text-success'
                                      : 'fw-medium text-muted'
                                  }`}
                                  style={{ fontSize: '0.78rem' }}
                                >
                                  {step.label}
                                </div>
                                {historyEntry?.date && (
                                  <div className="text-muted" style={{ fontSize: '0.68rem' }}>
                                    {new Date(historyEntry.date).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="alert alert-danger rounded-3 py-2 px-3 small mb-3 border-0">
                        This order was cancelled.
                      </div>
                    )}

                    <div className="d-flex flex-column gap-2 mb-3">
                      {order.items?.map((item, idx) => (
                        <div className="d-flex justify-content-between align-items-center bg-white rounded-3 p-2 px-3 border" key={idx}>
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="rounded-2"
                              style={{ width: 42, height: 42, objectFit: 'cover' }}
                            />
                            <div>
                              <div className="small fw-semibold">{item.name}</div>
                              <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                                Qty {item.quantity} {item.color ? `· ${item.color}` : ''} {item.size ? `· ${item.size}` : ''}
                              </div>
                            </div>
                          </div>
                          <span className="small fw-bold sz-tabular">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2">
                      <div className="small text-muted">
                        Ship to: {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                        {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
                      </div>
                      {['Pending', 'Processing'].includes(order.status) && (
                        <button
                          type="button"
                          onClick={() => cancelOrder(order._id)}
                          className="btn btn-sm btn-outline-danger rounded-pill px-3"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
