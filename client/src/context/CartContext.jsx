import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const CartContext = createContext(null);

const STORAGE_KEY = 'shopzone_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [coupon, setCoupon] = useState(null); // { code, discountAmount, description }

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const itemKey = (productId, color = '', size = '') => `${productId}__${color}__${size}`;

  const addItem = useCallback((product, quantity = 1, options = {}) => {
    const color = options.color || product.variants?.colors?.[0] || '';
    const size = options.size || product.variants?.sizes?.[0] || '';
    const key = itemKey(product._id, color, size);
    const variantImage =
      options.image ||
      product.variants?.colorImages?.[color] ||
      product.images?.[0] ||
      '/images/product-headphones.jpg';
    const sizePrice = product.variants?.sizePrices?.[size];
    const unitPrice = options.price != null ? Number(options.price) : sizePrice != null ? Number(sizePrice) : product.price;
    const sizeCompareAt = product.variants?.sizeCompareAtPrices?.[size];
    const unitCompareAt =
      options.compareAtPrice != null
        ? Number(options.compareAtPrice)
        : sizeCompareAt != null
        ? Number(sizeCompareAt)
        : product.compareAtPrice;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx > -1) {
        const updated = [...prev];
        const maxStock = product.stock || 99;
        updated[idx] = {
          ...updated[idx],
          image: variantImage,
          price: unitPrice,
          compareAtPrice: unitCompareAt,
          quantity: Math.min(maxStock, updated[idx].quantity + quantity),
        };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          product: product._id,
          name: product.name,
          slug: product.slug,
          price: unitPrice,
          compareAtPrice: unitCompareAt,
          image: variantImage,
          stock: product.stock || 99,
          color,
          size,
          quantity: Math.min(product.stock || 99, quantity),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.stock || 99, quantity) } : i))
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
  }, []);

  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const subtotal = useMemo(() => Number(items.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)), [items]);
  const discount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.discountType === 'percent') {
      return Number(Math.min(subtotal, (subtotal * coupon.discountValue) / 100).toFixed(2));
    }
    return Number(Math.min(subtotal, coupon.discountValue || 0).toFixed(2));
  }, [coupon, subtotal]);
  const freeShippingThreshold = 50;
  const remainingForFreeShipping = Math.max(0, Number((freeShippingThreshold - Math.max(0, subtotal - discount)).toFixed(2)));
  const estimatedShipping = subtotal === 0 ? 0 : remainingForFreeShipping === 0 ? 0 : 5.99;

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        subtotal,
        discount,
        coupon,
        setCoupon,
        freeShippingThreshold,
        remainingForFreeShipping,
        estimatedShipping,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
