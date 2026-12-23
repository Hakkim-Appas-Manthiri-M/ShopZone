import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { generateToken, sanitizeUser } from '../utils/token.js';

const router = express.Router();

// POST /api/auth/register — always creates a standard 'user' role
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'user', // strictly enforced — never accept role from client
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.name?.trim()) user.name = req.body.name.trim();
    if (typeof req.body.phone === 'string') user.phone = req.body.phone.trim();
    if (req.body.address && typeof req.body.address === 'object') {
      user.address = {
        street: req.body.address.street ?? user.address?.street ?? '',
        city: req.body.address.city ?? user.address?.city ?? '',
        state: req.body.address.state ?? user.address?.state ?? '',
        postalCode: req.body.address.postalCode ?? user.address?.postalCode ?? '',
        country: req.body.address.country ?? user.address?.country ?? 'United States',
      };
    }

    if (req.body.newPassword) {
      if (!req.body.currentPassword) {
        return res.status(400).json({ message: 'Current password is required to change password' });
      }
      const matches = await user.matchPassword(req.body.currentPassword);
      if (!matches) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      if (req.body.newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }
      user.password = req.body.newPassword;
    }

    await user.save();
    res.json({ user: sanitizeUser(user), message: 'Profile updated successfully' });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/wishlist/:productId (toggle)
router.post('/wishlist/:productId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const pid = req.params.productId;
    const index = user.wishlist.findIndex((id) => id.toString() === pid);

    let added = false;
    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(pid);
      added = true;
    }

    await user.save();
    res.json({ wishlist: user.wishlist, added });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/wishlist
router.get('/wishlist', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ products: (user.wishlist || []).filter(Boolean) });
  } catch (err) {
    next(err);
  }
});

export default router;
