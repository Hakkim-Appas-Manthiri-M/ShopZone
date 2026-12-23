import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

export default function WishlistPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api
      .get('/auth/wishlist')
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [user, user?.wishlist?.length]);

  return (
    <div className="container py-5">
      <div className="mb-4">
        <h1 className="fw-bold h2 mb-1">My Wishlist</h1>
        <p className="text-muted small mb-0">Items you saved for later.</p>
      </div>

      {loading ? (
        <div className="row g-4">
          {[1, 2, 3].map((n) => (
            <div className="col-6 col-md-3" key={n}>
              <div className="sz-skeleton" style={{ aspectRatio: '1/1' }} />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="sz-card p-5 text-center">
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 64, height: 64, background: '#fef2f2', color: '#ef4444' }}
          >
            <Heart size={28} />
          </div>
          <h5 className="fw-bold mb-1">No saved items yet</h5>
          <p className="text-muted small mb-4">Tap the heart icon on any product to keep it here.</p>
          <Link to="/shop" className="btn-sz-primary">
            Explore Products <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {products.map((p, i) => (
            <div className="col-6 col-md-4 col-lg-3" key={p._id}>
              <ProductCard product={p} index={i} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
