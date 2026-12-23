const router = require('express').Router();
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');
const { groupBalances } = require('./balances');
router.use(protect);

async function context(groupId) {
  const exp = await Expense.find({ groupId, isSettlement: false });
  const { balances, settlements } = await groupBalances(groupId);
  const byCat = {};
  exp.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + e.amountInINR; });
  const total = Object.values(byCat).reduce((a, b) => a + b, 0);
  return { total, byCat, balances, settlements, count: exp.length };
}
async function askClaude(system, prompt) {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 500, system, messages: [{ role: 'user', content: prompt }] })
  });
  const d = await r.json();
  return d.content?.map((c) => c.text || '').join('') || null;
}
router.get('/tips/:groupId', async (req, res) => {
  const c = await context(req.params.groupId);
  const top = Object.entries(c.byCat).sort((a, b) => b[1] - a[1])[0];
  const tips = [];
  if (top) tips.push({ title: `${top[0]} dominates spending`, detail: `${Math.round((top[1] / c.total) * 100)}% of ₹${c.total.toFixed(0)} went to ${top[0]}.` });
  if (c.settlements.length) tips.push({ title: 'Settle up soon', detail: `${c.settlements.length} payment(s) would clear every balance.` });
  if (!tips.length) tips.push({ title: 'All settled', detail: 'No pending balances. Great job!' });
  res.json({ tips });
});
router.post('/chat', async (req, res) => {
  const { groupId, message } = req.body;
  const c = await context(groupId);
  const reply = await askClaude('You are a concise assistant in an expense-splitting app. Answer only from the group data given. Amounts are in INR.',
    `Group data: ${JSON.stringify(c)}\n\nQuestion: ${message}`).catch(() => null);
  res.json({ reply: reply || (c.settlements.length
    ? `Suggested payments: ${c.settlements.map((s) => `${s.fromName} pays ${s.toName} ₹${s.amount}`).join('; ')}. (Set ANTHROPIC_API_KEY for full AI answers.)`
    : 'You are fully settled right now. (Set ANTHROPIC_API_KEY for full AI answers.)') });
});
module.exports = router;
