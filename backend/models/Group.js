const mongoose = require('mongoose');
const s = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  category: { type: String, enum: ['Food', 'Travel', 'Rent', 'Party', 'Shopping', 'Utilities', 'Other'], default: 'Other' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  inviteCode: { type: String, default: () => Math.random().toString(36).slice(2, 8).toUpperCase() }
}, { timestamps: true });
module.exports = mongoose.model('Group', s);
