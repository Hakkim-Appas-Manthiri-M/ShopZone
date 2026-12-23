import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/products/categories — category counts for storefront filters
router.get('/categories', async (req, res, next) => {
  try {
    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, minPrice: { $min: '$price' } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ categories: counts.map((c) => ({ name: c._id, count: c.count, minPrice: c.minPrice })) });
  } catch (err) {
    next(err);
  }
});

// GET /api/products — filter, search, sort, paginate
router.get('/', async (req, res, next) => {
  try {
    const {
      q,
      category,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      featured,
      sort = 'featured',
      page = 1,
      limit = 12,
      deals,
    } = req.query;

    const filter = { isActive: true };

    if (category && category !== 'All') {
      const list = category.split(',').map((c) => c.trim()).filter(Boolean);
      if (list.length > 0) filter.category = { $in: list };
    }

    if (q && q.trim()) {
      const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { category: regex }, { description: regex }, { tags: regex }];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && !Number.isNaN(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (minRating && !Number.isNaN(Number(minRating))) {
      filter.rating = { $gte: Number(minRating) };
    }

    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (featured === 'true') filter.isFeatured = true;
    if (deals === 'true') filter.compareAtPrice = { $ne: null, $gt: 0 };

    const sortMap = {
      featured: { isFeatured: -1, createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      newest: { createdAt: -1 },
      rating: { rating: -1, numReviews: -1 },
    };
    const sortQuery = sortMap[sort] || sortMap.featured;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortQuery).skip(skip).limit(limitNum).select('-reviews'),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:idOrSlug
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    let product = null;
    if (mongoose.Types.ObjectId.isValid(param)) {
      product = await Product.findById(param);
    }
    if (!product) {
      product = await Product.findOne({ slug: param });
    }
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true,
    })
      .limit(4)
      .select('-reviews');

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
});

// POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numRating = Number(rating);

    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Please provide a rating between 1 and 5' });
    }
    if (!comment?.trim()) {
      return res.status(400).json({ message: 'Please write a short review comment' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const existing = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (existing) {
      existing.rating = numRating;
      existing.comment = comment.trim();
      existing.name = req.user.name;
    } else {
      product.reviews.unshift({
        user: req.user._id,
        name: req.user.name,
        rating: numRating,
        comment: comment.trim(),
      });
    }

    product.numReviews = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
    );

    await product.save();
    res.status(201).json({ product, message: 'Review saved' });
  } catch (err) {
    next(err);
  }
});

export default router;
