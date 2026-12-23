const jwt = require('jsonwebtoken');
const User = require('../models/User');
exports.protect = async (req, res, next) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized' });
  try {
    const { id } = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};
exports.notFound = (req, res) => res.status(404).json({ message: `Not found: ${req.originalUrl}` });
exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  res.status(res.statusCode >= 400 ? res.statusCode : 500).json({ message: err.message });
};
