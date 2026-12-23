import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Bulletproof scroll lock on BOTH <html> and <body> while mobile drawer is open
  useEffect(() => {
    if (!sidebarOpen) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    html.classList.add('sz-scroll-locked');
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';

    return () => {
      html.classList.remove('sz-scroll-locked');
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  ];

  return (
    <div className="sz-admin-shell">
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1040, touchAction: 'none' }}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={`sz-admin-sidebar p-3 ${sidebarOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between px-2 py-2 mb-3">
          <Link to="/admin" className="d-flex align-items-center gap-2 text-decoration-none">
            <span className="sz-brand-icon">
              <img src="/images/shopzone-logo.svg" alt="ShopZone logo" />
            </span>
            <div>
              <div className="sz-display fw-bold lh-sm text-dark" style={{ fontSize: '1.05rem' }}>
                Shop<span className="sz-brand-word-gradient">Zone</span>
              </div>
              <div className="text-primary fw-semibold" style={{ fontSize: '0.68rem', letterSpacing: '0.04em' }}>
                ADMIN CONSOLE
              </div>
            </div>
          </Link>
          <button
            type="button"
            className="sz-icon-btn d-lg-none"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sz-admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-3 border-top d-flex flex-column gap-2">
          <div className="px-2 py-2 rounded-3" style={{ background: '#f8fafc', border: '1px solid #e8ecf2' }}>
            <div className="d-flex align-items-center gap-2">
              <span
                className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                style={{ width: 32, height: 32, fontSize: '0.78rem', background: '#2563eb' }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-grow-1">
                <div className="small fw-semibold text-truncate">{user?.name}</div>
                <div className="text-primary d-flex align-items-center gap-1" style={{ fontSize: '0.7rem' }}>
                  <ShieldCheck size={11} /> role: admin
                </div>
              </div>
            </div>
          </div>

          <Link to="/" className="sz-admin-nav-item">
            <ArrowLeft size={16} /> Back to Store
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sz-admin-nav-item border-0 bg-transparent text-danger w-100 text-start"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow-1 min-w-0 d-flex flex-column" style={{ maxWidth: '100%' }}>
        <header
          className="bg-white border-bottom px-3 px-md-4 py-2 py-md-3 d-flex align-items-center justify-content-between gap-2 sticky-top"
          style={{ zIndex: 1010 }}
        >
          <div className="d-flex align-items-center gap-2 gap-md-3 min-w-0">
            <button
              type="button"
              className="sz-icon-btn d-lg-none flex-shrink-0"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={20} />
            </button>
            <span className="fw-bold small d-lg-none text-truncate">
              Admin Console
            </span>
            <span className="small text-muted fw-medium d-none d-lg-inline">
              Protected Admin Area · Verified <strong className="text-dark">role: admin</strong> session
            </span>
          </div>
          <Link to="/" className="btn-sz-outline py-1 px-3 small text-nowrap flex-shrink-0">
            View Storefront
          </Link>
        </header>

        <main className="p-3 p-md-4 flex-grow-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
