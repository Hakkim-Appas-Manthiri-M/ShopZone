import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `SZ-${year}-${rand}`;
}

// POST /api/orders — create order using server-verified product prices
router.post('/', protect, async (req, res, next) => {
  try {
    const { items, shippingAddress, shippingMethod = 'standard', paymentMethod = 'card', couponCode } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }
    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.street?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.state?.trim() ||
      !shippingAddress?.postalCode?.trim()
    ) {
      return res.status(400).json({ message: 'Please complete all required shipping address fields' });
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(404).json({ message: `Product not available: ${item.name || item.product}` });
      }
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      if (product.stock < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name} (${product.stock} left)` });
      }
      const sizePrice =
        item.size && product.variants?.sizePrices
          ? typeof product.variants.sizePrices.get === 'function'
            ? product.variants.sizePrices.get(item.size)
            : product.variants.sizePrices[item.size]
          : null;
      const unitPrice = sizePrice != null ? Number(sizePrice) : product.price;
      itemsPrice += unitPrice * qty;
      const colorImage =
        item.color && product.variants?.colorImages
          ? typeof product.variants.colorImages.get === 'function'
            ? product.variants.colorImages.get(item.color)
            : product.variants.colorImages[item.color]
          : null;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: colorImage || product.images?.[0] || '',
        price: unitPrice,
        quantity: qty,
        color: item.color || '',
        size: item.size || '',
      });
    }

    // Apply coupon if provided
    let discountAmount = 0;
    let appliedCoupon = '';
    if (couponCode?.trim()) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase().trim(), isActive: true });
      if (coupon && (!coupon.expiresAt || coupon.expiresAt > new Date()) && itemsPrice >= coupon.minOrderAmount) {
        if (coupon.discountType === 'percent') {
          discountAmount = (itemsPrice * coupon.discountValue) / 100;
          if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        } else {
          discountAmount = Math.min(coupon.discountValue, itemsPrice);
        }
        appliedCoupon = coupon.code;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const discountedSubtotal = Math.max(0, itemsPrice - discountAmount);
    const shippingPrice = shippingMethod === 'express' ? 14.99 : discountedSubtotal >= 50 ? 0 : 5.99;
    const taxPrice = Number((discountedSubtotal * 0.08).toFixed(2));
    const totalPrice = Number((discountedSubtotal + shippingPrice + taxPrice).toFixed(2));

    // Decrement product stock
    for (const oi of orderItems) {
      await Product.findByIdAndUpdate(oi.product, { $inc: { stock: -oi.quantity } });
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        email: shippingAddress.email?.trim() || req.user.email,
        phone: shippingAddress.phone?.trim() || '',
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country?.trim() || 'United States',
      },
      shippingMethod,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      itemsPrice: Number(itemsPrice.toFixed(2)),
      shippingPrice: Number(shippingPrice.toFixed(2)),
      taxPrice,
      discountAmount: Number(discountAmount.toFixed(2)),
      couponCode: appliedCoupon,
      totalPrice,
      status: 'Processing',
      statusHistory: [{ status: 'Processing', date: new Date(), note: 'Order confirmed and queued for packing.' }],
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/mine
router.get('/mine', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id/cancel — customer can cancel Pending/Processing order
router.put('/:id/cancel', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!['Pending', 'Processing'].includes(order.status)) {
      return res.status(400).json({ message: 'Only pending or processing orders can be cancelled' });
    }

    order.status = 'Cancelled';
    if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
    order.statusHistory.push({ status: 'Cancelled', date: new Date(), note: 'Cancelled by customer.' });

    for (const oi of order.items) {
      await Product.findByIdAndUpdate(oi.product, { $inc: { stock: oi.quantity } });
    }

    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

export default router;
