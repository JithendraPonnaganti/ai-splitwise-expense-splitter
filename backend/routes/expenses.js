const router = require('express').Router();
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const rates = require('../config/currencies');
const { protect } = require('../middleware/auth');
router.use(protect);

// splits: [{ user, value }]; returns shares in INR
function computeShares(type, totalINR, rate, splits) {
  const n = splits.length;
  const sum = splits.reduce((a, s) => a + Number(s.value || 0), 0);
  return splits.map((s) => {
    const v = Number(s.value || 0);
    const share = type === 'equal' ? totalINR / n : type === 'custom' ? v * rate
      : type === 'percentage' ? (totalINR * v) / 100 : (totalINR * v) / (sum || 1);
    return { user: s.user, value: v, shareInINR: Math.round(share * 100) / 100 };
  });
}
const notify = (req, groupId) => req.app.get('io').to(String(groupId)).emit('expense-added', { by: req.user.name });

router.post('/add', async (req, res) => {
  const { description, amount, currency = 'INR', paidBy, groupId, splitType = 'equal', splitBetween, category } = req.body;
  const group = await Group.findOne({ _id: groupId, members: req.user._id });
  if (!group) return res.status(404).json({ message: 'Group not found' });
  if (!description || !(amount > 0) || !splitBetween?.length) return res.status(400).json({ message: 'Description, amount and split are required' });
  const rate = rates[currency] || 1;
  const amountInINR = Math.round(amount * rate * 100) / 100;
  const shares = computeShares(splitType, amountInINR, rate, splitBetween);
  if (splitType !== 'shares' && Math.abs(shares.reduce((a, s) => a + s.shareInINR, 0) - amountInINR) > 1)
    return res.status(400).json({ message: 'Split does not add up to the total amount' });
  const e = await Expense.create({ description, amount, currency, amountInINR, paidBy: paidBy || req.user._id,
    groupId, splitType, splitBetween: shares, category: category || group.category });
  notify(req, groupId);
  res.status(201).json(e);
});
router.post('/settle', async (req, res) => { // "from" pays "to"
  const { groupId, from, to, amount } = req.body;
  const e = await Expense.create({ description: 'Settlement', amount, amountInINR: amount, paidBy: from, groupId,
    splitType: 'custom', splitBetween: [{ user: to, value: amount, shareInINR: amount }], category: 'Settlement', isSettlement: true });
  notify(req, groupId);
  res.status(201).json(e);
});
router.get('/:groupId', async (req, res) =>
  res.json(await Expense.find({ groupId: req.params.groupId }).populate('paidBy', 'name').populate('splitBetween.user', 'name').sort('-date')));
router.delete('/:id', async (req, res) => {
  const e = await Expense.findById(req.params.id);
  if (!e) return res.status(404).json({ message: 'Expense not found' });
  await e.deleteOne();
  notify(req, e.groupId);
  res.json({ message: 'Expense deleted' });
});
module.exports = router;
