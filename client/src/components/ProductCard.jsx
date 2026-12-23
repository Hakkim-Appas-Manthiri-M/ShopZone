import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProductCard({ product, index = 0 }) {
  const { addItem, openDrawer } = useCart();
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const saved = isWishlisted(product._id);
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      showToast('This item is currently out of stock', 'error');
      return;
    }
    addItem(product, 1);
    showToast(`Added ${product.name} to your bag`);
    openDrawer();
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Sign in to save items to your wishlist', 'info');
      navigate('/login');
      return;
    }
    try {
      const added = await toggleWishlist(product._id);
      showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
    } catch {
      showToast('Could not update wishlist', 'error');
    }
  };

  return (
    <motion.div
      className="sz-product-card h-100 d-flex flex-column"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="sz-product-img-wrap border">
        {discountPct > 0 && <span className="sz-sale-badge">-{discountPct}%</span>}

        <div className="sz-product-actions">
          <button
            type="button"
            onClick={handleWishlist}
            className={`sz-action-circle ${saved ? 'wishlisted' : ''}`}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart size={16} fill={saved ? '#ef4444' : 'none'} />
          </button>
        </div>

        <Link to={`/product/${product.slug || product._id}`} className="d-block w-100 h-100">
          <img
            src={product.images?.[0] || '/images/product-headphones.jpg'}
            alt={product.name}
            loading="lazy"
          />
        </Link>

        <div className="sz-quick-add d-none d-md-block">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="btn-sz-primary w-100 py-2 shadow-sm text-nowrap"
            style={{ fontSize: '0.84rem' }}
          >
            <ShoppingBag size={15} />
            {product.stock > 0 ? 'Add to bag' : 'Out of Stock'}
          </button>
        </div>
      </div>

      <div className="pt-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-1 gap-1">
          <span className="text-muted text-truncate" style={{ fontSize: '0.76rem', fontWeight: 500 }}>
            {product.category}
          </span>
          <span className="d-inline-flex align-items-center gap-1 small fw-semibold sz-tabular flex-shrink-0">
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.slug || product._id}`}
          className="fw-semibold text-decoration-none text-dark mb-1"
          style={{ fontSize: '0.94rem', lineHeight: 1.35 }}
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-1 d-flex flex-wrap align-items-baseline gap-2">
          <span className="fw-bold sz-tabular" style={{ fontSize: '0.98rem', color: '#0f172a' }}>
            ₹{Number(product.price).toFixed(2)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-muted text-decoration-line-through small sz-tabular">
              ₹{Number(product.compareAtPrice).toFixed(2)}
            </span>
          )}
        </div>

        {/* Mobile-only Add to bag button cleanly below price */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={product.stock <= 0}
          className="btn-sz-primary w-100 py-2 mt-2 d-md-none text-nowrap"
          style={{ fontSize: '0.8rem', paddingLeft: '0.75rem', paddingRight: '0.75rem' }}
        >
          <ShoppingBag size={14} />
          {product.stock > 0 ? 'Add to bag' : 'Out of Stock'}
        </button>
      </div>
    </motion.div>
  );
}
