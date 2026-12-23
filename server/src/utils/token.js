import jwt from 'jsonwebtoken';

export function generateToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'shopzone_dev_secret_key_9f8a7b6c5d4e3f2a1b', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    address: user.address || {},
    wishlist: user.wishlist || [],
    createdAt: user.createdAt,
  };
}
