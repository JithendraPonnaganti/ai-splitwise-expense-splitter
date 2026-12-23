const router = require('express').Router();
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const { protect } = require('../middleware/auth');
router.use(protect);
const r2 = (n) => Math.round(n * 100) / 100;

async function groupBalances(groupId) {
  const group = await Group.findById(groupId).populate('members', 'name');
  const bal = {}; const names = {};
  group.members.forEach((m) => { bal[m._id] = 0; names[m._id] = m.name; });
  for (const e of await Expense.find({ groupId })) {
    bal[e.paidBy] = (bal[e.paidBy] || 0) + e.amountInINR;
    e.splitBetween.forEach((s) => { bal[s.user] = (bal[s.user] || 0) - s.shareInINR; });
  }
  const balances = Object.keys(bal).map((id) => ({ user: id, name: names[id] || 'Former member', balance: r2(bal[id]) }));
  return { balances, settlements: settle(balances) };
}
// Greedy: repeatedly match the largest creditor with the largest debtor
function settle(balances) {
  const cr = balances.filter((b) => b.balance > 0.01).map((b) => ({ ...b })).sort((a, b) => b.balance - a.balance);
  const db = balances.filter((b) => b.balance < -0.01).map((b) => ({ ...b, balance: -b.balance })).sort((a, b) => b.balance - a.balance);
  const out = []; let i = 0, j = 0;
  while (i < cr.length && j < db.length) {
    const amt = Math.min(cr[i].balance, db[j].balance);
    out.push({ from: db[j].user, fromName: db[j].name, to: cr[i].user, toName: cr[i].name, amount: r2(amt) });
    cr[i].balance -= amt; db[j].balance -= amt;
    if (cr[i].balance < 0.01) i++;
    if (db[j].balance < 0.01) j++;
  }
  return out;
}
router.get('/user/summary', async (req, res) => {
  let owed = 0, owe = 0;
  for (const g of await Group.find({ members: req.user._id })) {
    const me = (await groupBalances(g._id)).balances.find((b) => String(b.user) === String(req.user._id));
    if (me) me.balance > 0 ? (owed += me.balance) : (owe -= me.balance);
  }
  res.json({ youAreOwed: r2(owed), youOwe: r2(owe), net: r2(owed - owe) });
});
router.get('/:groupId', async (req, res) => res.json(await groupBalances(req.params.groupId)));
module.exports = router;
module.exports.groupBalances = groupBalances;
