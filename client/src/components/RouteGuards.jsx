import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function LoadingScreen() {
  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border" style={{ color: '#059669' }} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

// STRICT ADMIN GUARD: Only users with role === 'admin' can render the Admin Panel
export function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;

  if (!isAdmin) {
    return (
      <div className="container py-5 my-5">
        <div className="mx-auto text-center sz-card p-5" style={{ maxWidth: 480 }}>
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 64, height: 64, background: '#fef2f2', color: '#dc2626' }}
          >
            <ShieldAlert size={30} />
          </div>
          <h3 className="fw-bold mb-2">Access Restricted</h3>
          <p className="text-muted mb-4">
            The ShopZone Admin Panel is available strictly to accounts with the{' '}
            <code>role: admin</code> permission.
          </p>
          <Link to="/" className="btn-sz-primary">
            <ArrowLeft size={16} /> Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
