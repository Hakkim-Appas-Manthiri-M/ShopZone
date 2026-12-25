import { useState } from 'react';
import { ShieldCheck, Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, isAdmin, updateUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'United States',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data.user);
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      showToast('Profile saved successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="mx-auto" style={{ maxWidth: 760 }}>
        <div className="sz-card p-4 p-md-5">
          <div className="d-flex flex-wrap align-items-center gap-3 pb-4 mb-4 border-bottom">
            <span
              className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white fs-4"
              style={{ width: 64, height: 64, background: isAdmin ? '#d97706' : '#0d9488' }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <div>
              <h2 className="fw-bold h4 mb-1 d-flex align-items-center gap-2">
                {user?.name}
                {isAdmin && (
                  <span
                    className="badge rounded-pill small fw-semibold d-inline-flex align-items-center gap-1"
                    style={{
                      background: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                    }}
                  >
                    <ShieldCheck size={13} /> admin
                  </span>
                )}
              </h2>
              <div className="text-muted small">{user?.email}</div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <h6 className="fw-bold mb-3">Personal Details</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="small fw-medium mb-1">Full Name</label>
                <input
                  required
                  className="form-control sz-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-medium mb-1">Phone</label>
                <input
                  className="form-control sz-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>

            <h6 className="fw-bold mb-3">Default Shipping Address</h6>
            <div className="row g-3 mb-4">
              <div className="col-12">
                <label className="small fw-medium mb-1">Street</label>
                <input
                  className="form-control sz-input"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="small fw-medium mb-1">City</label>
                <input
                  className="form-control sz-input"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="small fw-medium mb-1">State</label>
                <input
                  className="form-control sz-input"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="small fw-medium mb-1">Postal Code</label>
                <input
                  className="form-control sz-input"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                />
              </div>
            </div>

            <h6 className="fw-bold mb-3">Change Password (Optional)</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="small fw-medium mb-1">Current Password</label>
                <input
                  type="password"
                  className="form-control sz-input"
                  value={form.currentPassword}
                  onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-medium mb-1">New Password</label>
                <input
                  type="password"
                  className="form-control sz-input"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-sz-primary px-4 py-2">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
