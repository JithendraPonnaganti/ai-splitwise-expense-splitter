const router = require('express').Router();
const Group = require('../models/Group');
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');
router.use(protect);
const pop = (q) => q.populate('members', 'name email').populate('createdBy', 'name');

router.post('/create', async (req, res) => {
  const { name, description, category, members = [] } = req.body;
  if (!name) return res.status(400).json({ message: 'Group name is required' });
  const ids = [...new Set([String(req.user._id), ...members.map(String)])];
  res.status(201).json(await Group.create({ name, description, category, members: ids, createdBy: req.user._id }));
});
router.get('/', async (req, res) => res.json(await pop(Group.find({ members: req.user._id }).sort('-createdAt'))));
router.post('/join', async (req, res) => {
  const g = await Group.findOne({ inviteCode: (req.body.code || '').toUpperCase() });
  if (!g) return res.status(404).json({ message: 'Invalid invite code' });
  if (!g.members.some((m) => m.equals(req.user._id))) { g.members.push(req.user._id); await g.save(); }
  res.json(g);
});
router.get('/:id', async (req, res) => {
  const g = await pop(Group.findOne({ _id: req.params.id, members: req.user._id }));
  g ? res.json(g) : res.status(404).json({ message: 'Group not found' });
});
router.put('/:id', async (req, res) => {
  const g = await Group.findOneAndUpdate({ _id: req.params.id, createdBy: req.user._id }, req.body, { new: true });
  g ? res.json(g) : res.status(403).json({ message: 'Only the creator can edit' });
});
router.delete('/:id', async (req, res) => {
  const g = await Group.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
  if (!g) return res.status(403).json({ message: 'Only the creator can delete' });
  await Expense.deleteMany({ groupId: g._id });
  res.json({ message: 'Group deleted' });
});
module.exports = router;
