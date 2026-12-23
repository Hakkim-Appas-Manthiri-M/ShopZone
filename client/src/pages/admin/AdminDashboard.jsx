import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IndianRupee, ShoppingCart, Package, Users, AlertTriangle, ArrowRight } from 'lucide-react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="row g-3">
        {[1, 2, 3, 4].map((n) => (
          <div className="col-sm-6 col-xl-3" key={n}>
            <div className="sz-skeleton" style={{ height: 120 }} />
          </div>
        ))}
      </div>
    );
  }

  if (!stats) {
    return <div className="alert alert-danger rounded-4">Unable to load admin analytics.</div>;
  }

  const { kpis, revenueTrend = [], statusCounts = {}, lowStockProducts = [], recentOrders = [] } = stats;
  const maxRev = Math.max(...revenueTrend.map((m) => m.revenue), 100);
  const totalStatusCount = Math.max(Object.values(statusCounts).reduce((a, b) => a + b, 0), 1);

  const cards = [
    {
      label: 'Total Revenue',
      value: `₹${kpis.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      icon: IndianRupee,
      bg: '#eff6ff',
      color: '#2563eb',
      sub: `Avg order ₹${kpis.avgOrderValue.toFixed(2)}`,
    },
    {
      label: 'Total Orders',
      value: kpis.totalOrders,
      icon: ShoppingCart,
      bg: '#ecfdf5',
      color: '#059669',
      sub: `${statusCounts.Processing || 0} processing`,
    },
    {
      label: 'Active Products',
      value: kpis.totalProducts,
      icon: Package,
      bg: '#fffbeb',
      color: '#d97706',
      sub: `${lowStockProducts.length} low stock`,
    },
    {
      label: 'Registered Users',
      value: kpis.totalUsers,
      icon: Users,
      bg: '#f5f3ff',
      color: '#7c3aed',
      sub: 'Customers & admins',
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold h3 mb-1">Dashboard Overview</h1>
          <p className="text-muted small mb-0">Live store metrics pulled straight from MongoDB.</p>
        </div>
        <Link to="/admin/products" className="btn-sz-primary py-2">
          Manage Products <ArrowRight size={15} />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {cards.map((c, idx) => (
          <div className="col-sm-6 col-xl-3" key={c.label}>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="sz-card p-4 h-100"
            >
              <div className="d-flex justify-content-between align-items-start mb-3">
                <span className="small text-muted fw-medium">{c.label}</span>
                <span
                  className="rounded-3 d-inline-flex align-items-center justify-content-center"
                  style={{ width: 38, height: 38, background: c.bg, color: c.color }}
                >
                  <c.icon size={19} />
                </span>
              </div>
              <div className="fw-bold fs-3 sz-tabular mb-1">{c.value}</div>
              <div className="small text-muted">{c.sub}</div>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="sz-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h6 className="fw-bold mb-0">Revenue Trend (Last 6 Months)</h6>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>Excludes cancelled orders</span>
              </div>
            </div>
            <div className="d-flex align-items-end justify-content-between gap-2 gap-sm-3 px-1 px-sm-2 overflow-auto" style={{ height: 210 }}>
              {revenueTrend.map((m, i) => {
                const heightPct = Math.max(8, (m.revenue / maxRev) * 100);
                return (
                  <div className="flex-grow-1 d-flex flex-column align-items-center h-100 justify-content-end" key={m.key}>
                    <div className="small text-muted sz-tabular mb-1" style={{ fontSize: '0.72rem' }}>
                      {m.revenue > 0 ? `₹${Math.round(m.revenue)}` : '₹0'}
                    </div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      className="w-100 rounded-top-3"
                      style={{
                        maxWidth: 52,
                        background: m.revenue > 0 ? 'linear-gradient(180deg, #2563eb 0%, #60a5fa 100%)' : '#e2e8f0',
                      }}
                      title={`${m.label}: ₹${m.revenue.toFixed(2)} (${m.orders} orders)`}
                    />
                    <div className="small fw-medium text-secondary mt-2">{m.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="sz-card p-4 h-100">
            <h6 className="fw-bold mb-4">Orders by Status</h6>
            <div className="d-flex flex-column gap-3">
              {[
                { label: 'Delivered', color: '#10b981' },
                { label: 'Shipped', color: '#f59e0b' },
                { label: 'Processing', color: '#2563eb' },
                { label: 'Pending', color: '#64748b' },
                { label: 'Cancelled', color: '#ef4444' },
              ].map((s) => {
                const count = statusCounts[s.label] || 0;
                const pct = Math.round((count / totalStatusCount) * 100);
                return (
                  <div key={s.label}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-medium">{s.label}</span>
                      <span className="text-muted sz-tabular">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="rounded-pill overflow-hidden" style={{ height: 8, background: '#f1f5f9' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6 }}
                        style={{ height: '100%', background: s.color, borderRadius: 999 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders & Low Stock */}
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="sz-card overflow-hidden">
            <div className="d-flex justify-content-between align-items-center p-4 pb-3">
              <h6 className="fw-bold mb-0">Recent Orders</h6>
              <Link to="/admin/orders" className="small fw-semibold text-decoration-none">
                View all
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table mb-0 sz-admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td className="fw-semibold sz-tabular">{o.orderNumber}</td>
                      <td>
                        <div className="small fw-medium">{o.user?.name || o.shippingAddress?.fullName}</div>
                        <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                          {new Date(o.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="text-end fw-bold sz-tabular">₹{Number(o.totalPrice).toFixed(2)}</td>
                    </tr>
                  ))}
                  {recentOrders.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-4">No orders yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4 min-w-0">
          <div className="sz-card p-3 p-sm-4 h-100 overflow-hidden">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <AlertTriangle size={16} className="text-warning flex-shrink-0" /> Low Stock Alerts
            </h6>
            <div className="d-flex flex-column gap-3">
              {lowStockProducts.length === 0 && (
                <div className="small text-muted">All products are comfortably stocked.</div>
              )}
              {lowStockProducts.map((p) => (
                <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0" key={p._id}>
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="rounded-3 border flex-shrink-0"
                    style={{ width: 42, height: 42, objectFit: 'cover', background: '#f6f7f9' }}
                  />
                  <div className="flex-grow-1 min-w-0 overflow-hidden">
                    <div className="small fw-semibold text-truncate">{p.name}</div>
                    <div className="text-muted text-truncate" style={{ fontSize: '0.74rem' }}>{p.category}</div>
                  </div>
                  <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis sz-tabular flex-shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
