import { useEffect, useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/users')
      .then(({ data }) => setUsers(data.users || []))
      .catch(() => showToast('Could not load users', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const changeRole = async (target, role) => {
    try {
      const { data } = await api.put(`/admin/users/${target._id}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === target._id ? { ...u, role: data.user.role } : u)));
      showToast(`${target.name} updated to role: ${role}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Role update failed', 'error');
    }
  };

  const deleteUser = async (target) => {
    if (!window.confirm(`Remove user "${target.name}"?`)) return;
    try {
      await api.delete(`/admin/users/${target._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== target._id));
      showToast('User removed');
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold h3 mb-1">Users &amp; Roles</h1>
        <p className="text-muted small mb-0">
          Only accounts with <code>role: admin</code> can sign into this Admin Panel.
        </p>
      </div>

      <div className="sz-card overflow-hidden">
        <div className="table-responsive">
          <table className="table mb-0 sz-admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Joined</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-5 text-muted">Loading users...</td></tr>
              ) : (
                users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <span
                            className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                            style={{
                              width: 36,
                              height: 36,
                              fontSize: '0.8rem',
                              background: u.role === 'admin' ? '#2563eb' : '#0f172a',
                            }}
                          >
                            {u.name?.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <div className="small fw-semibold">
                              {u.name} {isSelf && <span className="text-muted fw-normal">(You)</span>}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <select
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) => changeRole(u, e.target.value)}
                          className="form-select form-select-sm sz-input py-1"
                          style={{ width: 112 }}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                        {u.role === 'admin' && (
                          <div className="text-primary mt-1 d-inline-flex align-items-center gap-1" style={{ fontSize: '0.7rem' }}>
                            <ShieldCheck size={11} /> Full access
                          </div>
                        )}
                      </td>
                      <td className="sz-tabular">{u.orderCount || 0}</td>
                      <td className="fw-semibold sz-tabular">₹{Number(u.totalSpent || 0).toFixed(2)}</td>
                      <td className="small text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => deleteUser(u)}
                          className="btn btn-sm btn-light border text-danger rounded-circle p-2"
                          title={isSelf ? 'Cannot delete yourself' : 'Delete user'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
