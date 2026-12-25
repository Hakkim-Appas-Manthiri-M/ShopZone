import { useEffect, useState } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: '10',
    minOrderAmount: '0',
  });
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    api
      .get('/admin/coupons')
      .then(({ data }) => setCoupons(data.coupons || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
      });
      setCoupons((prev) => [data.coupon, ...prev]);
      setForm({ code: '', description: '', discountType: 'percent', discountValue: '10', minOrderAmount: '0' });
      showToast(`Coupon ${data.coupon.code} created`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create coupon', 'error');
    }
  };

  const toggleActive = async (c) => {
    const { data } = await api.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive });
    setCoupons((prev) => prev.map((x) => (x._id === c._id ? data.coupon : x)));
  };

  const remove = async (id) => {
    await api.delete(`/admin/coupons/${id}`);
    setCoupons((prev) => prev.filter((x) => x._id !== id));
    showToast('Coupon removed');
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold h3 mb-1">Promo Coupons</h1>
        <p className="text-muted small mb-0">Create percentage or fixed discount codes for shoppers.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="sz-card p-4">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Tag size={16} className="text-success" /> Create Coupon
            </h6>
            <form onSubmit={handleCreate} className="d-flex flex-column gap-3">
              <div>
                <label className="small fw-medium mb-1">Code *</label>
                <input
                  required
                  placeholder="SPRING15"
                  className="form-control sz-input text-uppercase"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </div>
              <div>
                <label className="small fw-medium mb-1">Description</label>
                <input
                  placeholder="15% off spring essentials"
                  className="form-control sz-input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="small fw-medium mb-1">Type</label>
                  <select
                    className="form-select sz-input"
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="small fw-medium mb-1">Value *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-control sz-input"
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="small fw-medium mb-1">Min Order Amount (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="form-control sz-input"
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-sz-primary w-100">
                <Plus size={16} /> Add Coupon
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="sz-card overflow-hidden">
            <div className="table-responsive">
              <table className="table mb-0 sz-admin-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Discount</th>
                    <th>Min Order</th>
                    <th>Used</th>
                    <th>Status</th>
                    <th className="text-end">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="text-center py-4 text-muted">Loading...</td></tr>
                  ) : coupons.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-4 text-muted">No coupons yet.</td></tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c._id}>
                        <td>
                          <div className="fw-bold sz-tabular">{c.code}</div>
                          <div className="text-muted" style={{ fontSize: '0.74rem' }}>{c.description}</div>
                        </td>
                        <td className="fw-semibold sz-tabular">
                          {c.discountType === 'percent' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                        </td>
                        <td className="sz-tabular">₹{c.minOrderAmount}</td>
                        <td className="sz-tabular">{c.usedCount}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => toggleActive(c)}
                            className={`border-0 sz-status-badge ${c.isActive ? 'sz-status-delivered' : 'sz-status-pending'}`}
                          >
                            {c.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            onClick={() => remove(c._id)}
                            className="btn btn-sm btn-light border text-danger rounded-circle p-2"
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
        </div>
      </div>
    </div>
  );
}
