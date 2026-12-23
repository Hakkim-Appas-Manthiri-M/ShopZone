import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// STRICT ADMIN LOCK: Every route below requires authenticated user with role === 'admin'
router.use(protect, adminOnly);

// Configure image upload via multer
const uploadDir = path.resolve('uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    cb(null, `product-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ok = /jpeg|jpg|png|webp|gif/.test(path.extname(file.originalname).toLowerCase());
    if (ok) return cb(null, true);
    cb(new Error('Only image files (JPG, PNG, WEBP, GIF) are allowed'));
  },
});

// POST /api/admin/upload
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image file provided' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalUsers,
      allOrders,
      lowStockProducts,
      recentOrders,
      categoryStats,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.find().select('totalPrice status createdAt'),
      Product.find({ stock: { $lte: 10 }, isActive: true }).sort({ stock: 1 }).limit(6).select('name stock price category images'),
      Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email'),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const activeOrders = allOrders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    const avgOrderValue = activeOrders.length ? totalRevenue / activeOrders.length : 0;

    // Status breakdown
    const statusCounts = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
    allOrders.forEach((o) => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });

    // Monthly revenue trend (last 6 months)
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString('en-US', { month: 'short' });
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({ key, label, revenue: 0, orders: 0 });
    }
    activeOrders.forEach((o) => {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) {
        bucket.revenue = Number((bucket.revenue + o.totalPrice).toFixed(2));
        bucket.orders += 1;
      }
    });

    res.json({
      kpis: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders: allOrders.length,
        totalProducts,
        totalUsers,
        avgOrderValue: Number(avgOrderValue.toFixed(2)),
      },
      statusCounts,
      revenueTrend: months,
      categoryStats: categoryStats.map((c) => ({
        category: c._id,
        count: c.count,
        avgPrice: Number(c.avgPrice.toFixed(2)),
      })),
      lowStockProducts,
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
});

// PRODUCTS CRUD
router.get('/products', async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (q?.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { sku: regex }, { category: regex }];
    }
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const incomingColors = Array.isArray(req.body.variants?.colors)
      ? req.body.variants.colors.map((c) => String(c).trim()).filter(Boolean)
      : [];
    if (incomingColors.length === 0) {
      return res.status(400).json({ message: 'At least one color variant is required' });
    }
    const payload = {
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      compareAtPrice: req.body.compareAtPrice ? Number(req.body.compareAtPrice) : null,
      category: req.body.category,
      brand: req.body.brand || 'ShopZone',
      images: Array.isArray(req.body.images) && req.body.images.length
        ? req.body.images.filter(Boolean)
        : ['/images/product-headphones.jpg'],
      stock: Number(req.body.stock) || 0,
      sku: req.body.sku || `SZ-${Math.floor(1000 + Math.random() * 9000)}`,
      variants: {
        colors: incomingColors,
        sizes: Array.isArray(req.body.variants?.sizes) ? req.body.variants.sizes : [],
        colorImages:
          req.body.variants?.colorImages && typeof req.body.variants.colorImages === 'object'
            ? req.body.variants.colorImages
            : {},
        sizePrices:
          req.body.variants?.sizePrices && typeof req.body.variants.sizePrices === 'object'
            ? req.body.variants.sizePrices
            : {},
        sizeCompareAtPrices:
          req.body.variants?.sizeCompareAtPrices && typeof req.body.variants.sizeCompareAtPrices === 'object'
            ? req.body.variants.sizeCompareAtPrices
            : {},
      },
      specs: Array.isArray(req.body.specs)
        ? req.body.specs.filter((s) => s?.label?.trim() && s?.value?.trim())
        : [],
      highlights: Array.isArray(req.body.highlights)
        ? req.body.highlights
            .filter((h) => h?.text?.trim())
            .map((h) => ({ icon: h.icon || 'sparkles', text: h.text.trim() }))
        : [],
      specGroups: Array.isArray(req.body.specGroups)
        ? req.body.specGroups
            .filter((g) => g?.title?.trim())
            .map((g) => ({
              title: g.title.trim(),
              items: Array.isArray(g.items)
                ? g.items
                    .filter((i) => i?.label?.trim() && i?.value?.trim())
                    .map((i) => ({ label: i.label.trim(), value: i.value.trim() }))
                : [],
            }))
            .filter((g) => g.items.length > 0)
        : [],
      warranty: {
        summary: req.body.warranty?.summary?.trim() || '',
        serviceType: req.body.warranty?.serviceType?.trim() || '',
        covered: req.body.warranty?.covered?.trim() || '',
        notCovered: req.body.warranty?.notCovered?.trim() || '',
      },
      manufacturerInfo: {
        genericName: req.body.manufacturerInfo?.genericName?.trim() || '',
        countryOfOrigin: req.body.manufacturerInfo?.countryOfOrigin?.trim() || '',
        manufacturer: req.body.manufacturerInfo?.manufacturer?.trim() || '',
        packer: req.body.manufacturerInfo?.packer?.trim() || '',
      },
      rating:
        req.body.rating !== undefined && req.body.rating !== ''
          ? Math.max(0, Math.min(5, Number(req.body.rating) || 0))
          : 0,
      isFeatured: Boolean(req.body.isFeatured),
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
    };
    const product = await Product.create(payload);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const fields = [
      'name',
      'description',
      'category',
      'brand',
      'sku',
      'isFeatured',
      'isActive',
      'images',
      'variants',
      'specs',
      'highlights',
      'specGroups',
      'warranty',
      'manufacturerInfo',
      'tags',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });
    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.compareAtPrice !== undefined) {
      product.compareAtPrice = req.body.compareAtPrice ? Number(req.body.compareAtPrice) : null;
    }
    if (req.body.stock !== undefined) product.stock = Number(req.body.stock);
    if (req.body.rating !== undefined && req.body.rating !== '') {
      product.rating = Math.max(0, Math.min(5, Number(req.body.rating) || 0));
    }

    await product.save();
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

// ADMIN PRODUCT REVIEWS MANAGEMENT
router.post('/products/:id/reviews', async (req, res, next) => {
  try {
    const { name, rating, comment } = req.body;
    const numRating = Math.max(1, Math.min(5, Number(rating) || 5));
    if (!name?.trim() || !comment?.trim()) {
      return res.status(400).json({ message: 'Reviewer name and comment are required' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.reviews.unshift({
      user: req.user._id,
      name: name.trim(),
      rating: numRating,
      comment: comment.trim(),
    });
    product.numReviews = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
    );
    await product.save();
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id/reviews/:reviewId', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.reviews = product.reviews.filter((r) => r._id.toString() !== req.params.reviewId);
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.length
      ? Number(
          (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
        )
      : 0;
    await product.save();
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
});

// ORDERS MANAGEMENT
router.get('/orders', async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (q?.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ orderNumber: regex }, { 'shippingAddress.fullName': regex }, { 'shippingAddress.email': regex }];
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email role');
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.put('/orders/:id/status', async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    if (status === 'Delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'paid';
    if (status === 'Cancelled' && order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
    order.statusHistory.push({
      status,
      date: new Date(),
      note: note || `Status updated to ${status} by admin.`,
    });

    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

router.delete('/orders/:id', async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (err) {
    next(err);
  }
});

// USERS MANAGEMENT
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-password');
    const orderCounts = await Order.aggregate([
      { $group: { _id: '$user', count: { $sum: 1 }, spent: { $sum: '$totalPrice' } } },
    ]);
    const statsMap = new Map(orderCounts.map((c) => [c._id.toString(), { count: c.count, spent: c.spent }]));

    const enriched = users.map((u) => {
      const s = statsMap.get(u._id.toString()) || { count: 0, spent: 0 };
      return {
        ...u.toObject(),
        orderCount: s.count,
        totalSpent: Number(s.spent.toFixed(2)),
      };
    });

    res.json({ users: enriched });
  } catch (err) {
    next(err);
  }
});

router.put('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role must be user or admin' });
    }
    if (req.params.id === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot remove your own admin privileges' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User removed' });
  } catch (err) {
    next(err);
  }
});

// COUPONS MANAGEMENT
router.get('/coupons', async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const coupon = await Coupon.create({
      code: req.body.code?.toUpperCase().trim(),
      description: req.body.description || '',
      discountType: req.body.discountType || 'percent',
      discountValue: Number(req.body.discountValue),
      minOrderAmount: Number(req.body.minOrderAmount) || 0,
      maxDiscount: req.body.maxDiscount ? Number(req.body.maxDiscount) : null,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      expiresAt: req.body.expiresAt || null,
    });
    res.status(201).json({ coupon });
  } catch (err) {
    next(err);
  }
});

router.put('/coupons/:id', async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ coupon });
  } catch (err) {
    next(err);
  }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
