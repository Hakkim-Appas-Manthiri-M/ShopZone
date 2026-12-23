import express from 'express';
import Coupon from '../models/Coupon.js';
import Newsletter from '../models/Newsletter.js';

const router = express.Router();

// POST /api/coupons/validate
router.post('/coupons/validate', async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code?.trim()) {
      return res.status(400).json({ message: 'Enter a promo code' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or inactive promo code' });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return res.status(400).json({ message: 'This promo code has expired' });
    }
    if (Number(subtotal) < coupon.minOrderAmount) {
      return res
        .status(400)
        .json({ message: `Minimum order of ₹${coupon.minOrderAmount.toFixed(2)} required for ${coupon.code}` });
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percent') {
      discountAmount = (Number(subtotal) * coupon.discountValue) / 100;
      if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    } else {
      discountAmount = Math.min(coupon.discountValue, Number(subtotal));
    }

    res.json({
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        description: coupon.description,
      },
      discountAmount: Number(discountAmount.toFixed(2)),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/newsletter
router.post('/newsletter', async (req, res, next) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    const existing = await Newsletter.findOne({ email });
    if (existing) {
      return res.json({ message: "You're already subscribed to ShopZone updates!" });
    }
    await Newsletter.create({ email });
    res.status(201).json({ message: 'Welcome to ShopZone! Check your inbox for 10% off.' });
  } catch (err) {
    next(err);
  }
});

export default router;
