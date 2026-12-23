import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import api from '../api/client';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (!order) {
      api
        .get(`/orders/${id}`)
        .then(({ data }) => setOrder(data.order))
        .catch(() => null);
    }
  }, [id, order]);

  return (
    <div className="container py-5 my-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mx-auto sz-card p-4 p-md-5 text-center"
        style={{ maxWidth: 620 }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.15 }}
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 72, height: 72, background: '#ecfdf5', color: '#059669' }}
        >
          <CheckCircle2 size={38} />
        </motion.div>

        <h1 className="fw-bold h2 mb-2">Order Confirmed!</h1>
        <p className="text-muted mb-4">
          Thank you for shopping with ShopZone. We&rsquo;re preparing your package for dispatch.
        </p>

        {order && (
          <div className="text-start rounded-4 p-4 mb-4" style={{ background: '#f8fafc', border: '1px solid #e8ecf2' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <div className="small text-muted">Order Number</div>
                <div className="fw-bold sz-tabular">{order.orderNumber}</div>
              </div>
              <span className="sz-status-badge sz-status-processing">{order.status}</span>
            </div>
            <hr />
            <div className="d-flex flex-column gap-2 mb-3">
              {order.items?.map((item, idx) => (
                <div className="d-flex justify-content-between small" key={idx}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="fw-semibold sz-tabular">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="d-flex justify-content-between fw-bold border-top pt-2">
              <span>Total Paid</span>
              <span className="sz-tabular">₹{Number(order.totalPrice).toFixed(2)}</span>
            </div>
          </div>
        )}

        <div className="d-flex flex-wrap justify-content-center gap-3">
          <Link to="/orders" className="btn-sz-outline">
            <Package size={16} /> View My Orders
          </Link>
          <Link to="/shop" className="btn-sz-primary">
            Continue Shopping <ArrowRight size={16} />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
