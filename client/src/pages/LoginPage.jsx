import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, AlertCircle, Truck, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      if (user.role === 'admin' && redirectTo === '/') {
        navigate('/admin');
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="py-5"
      style={{ background: 'linear-gradient(155deg, #f8fafc 0%, #f0fdfa 52%, #eff6ff 100%)' }}
    >
      <div className="container">
      <div className="row justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
        <div className="col-lg-10 col-xl-9">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="sz-card overflow-hidden position-relative"
          >
            <div style={{ height: 3, background: 'var(--sz-brand-chrome-bar)' }} />
            <div className="row g-0">
              <div
                className="col-md-5 d-none d-md-flex flex-column justify-content-center p-5"
                style={{ background: 'var(--sz-brand-chrome)' }}
              >
                <div className="d-flex align-items-center gap-2 mb-4">
                  <span className="sz-logo-badge">
                    <img src="/images/shopzone-logo.svg" alt="ShopZone logo" />
                  </span>
                  <span className="sz-display fw-bold fs-5 text-white">
                    Shop<span className="sz-brand-word-logo">Zone</span>
                  </span>
                </div>
                <h3 className="fw-bold text-white mb-3" style={{ lineHeight: 1.2 }}>
                  Welcome back to calm shopping.
                </h3>
                <p className="small mb-4" style={{ lineHeight: 1.7, color: 'rgba(236, 253, 245, 0.78)' }}>
                  Log in to track your orders, manage saved favorites, and enjoy faster checkout.
                </p>
                <div
                  className="d-flex flex-column gap-3 pt-3"
                  style={{ borderTop: '1px solid rgba(110, 231, 183, 0.2)' }}
                >
                  {[
                    { icon: Truck, text: 'Fast delivery & live order tracking' },
                    { icon: Heart, text: 'Synced wishlist across devices' },
                    { icon: ShieldCheck, text: 'Protected, encrypted checkout' },
                  ].map((item) => (
                    <div
                      key={item.text}
                      className="d-flex align-items-center gap-2 small fw-medium"
                      style={{ color: '#ecfdf5' }}
                    >
                      <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 28,
                          height: 28,
                          background: 'rgba(52, 211, 153, 0.16)',
                          border: '1px solid rgba(110, 231, 183, 0.32)',
                          color: '#6ee7b7',
                        }}
                      >
                        <item.icon size={14} />
                      </span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-md-7 p-4 p-md-5 bg-white">
                <h2 className="fw-bold mb-1">Login</h2>
                <p className="text-muted small mb-4">
                  New to ShopZone?{' '}
                  <Link
                    to="/register"
                    className="fw-semibold text-decoration-none"
                    style={{ color: '#059669' }}
                  >
                    Create an account
                  </Link>
                </p>

                {error && (
                  <div className="alert alert-danger d-flex align-items-center gap-2 small rounded-3 py-2 border-0">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="small fw-medium mb-1">Email address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="form-control sz-input"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="small fw-medium mb-1">Password</label>
                    <div className="position-relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="form-control sz-input pe-5"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((s) => !s)}
                        className="border-0 bg-transparent text-muted position-absolute top-50 end-0 translate-middle-y me-2 p-1"
                        aria-label="Toggle password visibility"
                      >
                        {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="btn-sz-brand w-100 py-3">
                    {loading ? 'Continuing...' : 'Continue'}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      </div>
    </div>
  );
}
