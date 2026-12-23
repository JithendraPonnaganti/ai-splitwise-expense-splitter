const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const sign = (u) => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '30d' }),
  user: { _id: u._id, name: u.name, email: u.email, preferredCurrency: u.preferredCurrency } });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ message: 'Email already registered' });
  res.status(201).json(sign(await User.create({ name, email, password })));
});
router.post('/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await u.matchPassword(req.body.password || ''))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json(sign(u));
});
router.get('/me', protect, (req, res) => res.json(req.user));
router.get('/users', protect, async (req, res) =>
  res.json(await User.find({ _id: { $ne: req.user._id } }).select('name email')));
module.exports = router;
