import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const user = await register(name, email, password);
      showToast(`Welcome to ShopZone, ${user.name.split(' ')[0]}!`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
        <div className="col-md-7 col-lg-5">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="sz-card overflow-hidden"
          >
            <div style={{ height: 3, background: 'var(--sz-brand-chrome-bar)' }} />
            <div className="p-4 p-md-5 bg-white">
            <div className="text-center mb-4">
              <span className="sz-brand-icon mb-3 mx-auto" style={{ width: 50, height: 50 }}>
                <img src="/images/shopzone-logo.svg" alt="ShopZone logo" />
              </span>
              <h2 className="fw-bold mb-1">Create your account</h2>
              <p className="text-muted small mb-0">
                Already a member?{' '}
                <Link
                  to="/login"
                  className="fw-semibold text-decoration-none"
                  style={{ color: '#059669' }}
                >
                  Login
                </Link>
              </p>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 small rounded-3 py-2 border-0">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="form-control sz-input"
                />
              </div>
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
              <div className="mb-3">
                <label className="small fw-medium mb-1">Password</label>
                <div className="position-relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="form-control sz-input pe-5"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="border-0 bg-transparent text-muted position-absolute top-50 end-0 translate-middle-y me-2 p-1"
                  >
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
              <div className="mb-4">
                <label className="small fw-medium mb-1">Confirm Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  className="form-control sz-input"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-sz-brand w-100 py-3">
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
            </div>
          </motion.div>
        </div>
      </div>
      </div>
    </div>
  );
}
