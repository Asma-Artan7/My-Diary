const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  content: { type: String, default: '' },
  mood: { type: String, enum: ['😊','😔','🤩','😐','😡'], default: '😐' },
  date: { type: Date, default: Date.now },
  isFavorite: { type: Boolean, default: false },
  wordCount: { type: Number, default: 0 }
}, { timestamps: true });
s.pre('save', function (n) { this.wordCount = (this.content.trim().match(/\S+/g) || []).length; n(); });
module.exports = mongoose.model('Journal', s);
