const mongoose = require('mongoose');
const s = new mongoose.Schema({
  description: { type: String, required: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, default: 'INR' },
  amountInINR: { type: Number, required: true },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  splitType: { type: String, enum: ['equal', 'custom', 'percentage', 'shares'], default: 'equal' },
  splitBetween: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, value: Number, shareInINR: Number }],
  category: { type: String, default: 'Other' },
  isSettlement: { type: Boolean, default: false },
  date: { type: Date, default: Date.now }
}, { timestamps: true });
module.exports = mongoose.model('Expense', s);
