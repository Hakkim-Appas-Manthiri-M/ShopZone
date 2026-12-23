import { useEffect, useState } from 'react';
import { Search, Eye, X, Trash2 } from 'lucide-react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    api
      .get('/admin/orders', {
        params: {
          status: statusFilter !== 'All' ? statusFilter : undefined,
          q: q || undefined,
        },
      })
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => showToast('Could not load orders', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [statusFilter, q]);

  useEffect(() => {
    if (!selected) return;
    const html = document.documentElement;
    html.classList.add('sz-scroll-locked');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      html.classList.remove('sz-scroll-locked');
      document.body.style.overflow = prevOverflow;
    };
  }, [selected]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selected?._id === orderId) setSelected(data.order);
      showToast(`Order marked as ${newStatus}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  const deleteOrder = async (order) => {
    if (!window.confirm(`Delete order ${order.orderNumber}?`)) return;
    try {
      await api.delete(`/admin/orders/${order._id}`);
      setOrders((prev) => prev.filter((o) => o._id !== order._id));
      if (selected?._id === order._id) setSelected(null);
      showToast(`Order ${order.orderNumber} deleted`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete order', 'error');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold h3 mb-1">Orders</h1>
        <p className="text-muted small mb-0">Review customer orders and update fulfillment status.</p>
      </div>

      <div className="sz-card p-3 mb-4 d-flex flex-wrap gap-2 align-items-center">
        <div className="position-relative flex-grow-1" style={{ minWidth: 220 }}>
          <Search size={16} className="text-muted position-absolute top-50 start-0 translate-middle-y ms-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search order # or customer..."
            className="form-control sz-input ps-5 py-2"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select sz-input py-2"
          style={{ width: 'auto', minWidth: 160 }}
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="sz-card overflow-hidden">
        <div className="table-responsive">
          <table className="table mb-0 sz-admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="text-end">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-5 text-muted">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-5 text-muted">No orders match your filter.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id}>
                    <td className="fw-semibold sz-tabular">{o.orderNumber}</td>
                    <td>
                      <div className="small fw-medium">{o.shippingAddress?.fullName}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>{o.shippingAddress?.email}</div>
                    </td>
                    <td className="sz-tabular">{o.items?.length}</td>
                    <td className="fw-bold sz-tabular">₹{Number(o.totalPrice).toFixed(2)}</td>
                    <td>
                      <span className="text-uppercase small text-muted">{o.paymentMethod}</span>
                    </td>
                    <td>
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o._id, e.target.value)}
                        className="form-select form-select-sm sz-input py-1"
                        style={{ width: 136 }}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelected(o)}
                        className="btn btn-sm btn-light border rounded-circle p-2 me-1"
                        title="View order details"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOrder(o)}
                        className="btn btn-sm btn-light border text-danger rounded-circle p-2"
                        title="Delete order"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <>
          <div className="sz-drawer-backdrop" onClick={() => setSelected(null)} />
          <div
            className="position-fixed top-50 start-50 translate-middle bg-white rounded-4 border shadow-lg p-4 overflow-auto"
            style={{ width: 'min(580px, calc(100vw - 24px))', maxHeight: '88vh', zIndex: 1070, overscrollBehavior: 'contain' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div>
                <h5 className="fw-bold mb-0 sz-tabular">{selected.orderNumber}</h5>
                <div className="small text-muted">{new Date(selected.createdAt).toLocaleString()}</div>
              </div>
              <button type="button" className="sz-icon-btn" onClick={() => setSelected(null)}>
                <X size={19} />
              </button>
            </div>

            <div className="mb-3 d-flex align-items-center gap-2">
              <StatusBadge status={selected.status} />
              <span className="badge rounded-pill bg-light text-dark border text-uppercase">
                {selected.paymentMethod} · {selected.paymentStatus}
              </span>
            </div>

            <div className="p-3 rounded-3 mb-3" style={{ background: '#f8fafc', border: '1px solid #e8ecf2' }}>
              <div className="small fw-semibold mb-1">Shipping Destination</div>
              <div className="small text-secondary">
                {selected.shippingAddress?.fullName} ({selected.shippingAddress?.email})<br />
                {selected.shippingAddress?.street}<br />
                {selected.shippingAddress?.city}, {selected.shippingAddress?.state}{' '}
                {selected.shippingAddress?.postalCode}, {selected.shippingAddress?.country}
              </div>
            </div>

            <div className="d-flex flex-column gap-2 mb-3">
              {selected.items?.map((item, i) => (
                <div key={i} className="d-flex align-items-center gap-3 p-2 border rounded-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="rounded-2"
                    style={{ width: 46, height: 46, objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="small fw-semibold text-truncate">{item.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                      Qty {item.quantity} × ₹{item.price.toFixed(2)}
                    </div>
                  </div>
                  <div className="small fw-bold sz-tabular">₹{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-between fw-bold border-top pt-3">
              <span>Order Total</span>
              <span className="sz-tabular fs-5">₹{Number(selected.totalPrice).toFixed(2)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
