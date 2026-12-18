const Journal = require('../models/Journal');
const own = (req) => ({ _id: req.params.id, user: req.user._id }); // always scoped to owner
const pick = b => ({ title: b.title, content: b.content, mood: b.mood, date: b.date, isFavorite: b.isFavorite });
exports.list = async (req, res) => {
  const f = { user: req.user._id };
  if (req.query.q) { const r = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); f.$or = [{ title: r }, { content: r }]; }
  if (req.query.favorite === 'true') f.isFavorite = true;
  res.json(await Journal.find(f).sort({ date: -1 }));
};
exports.get = async (req, res) => { const j = await Journal.findOne(own(req)); j ? res.json(j) : res.status(404).json({ message: 'Not found' }); };
exports.create = async (req, res) => {
  try { if (!req.body.title) return res.status(400).json({ message: 'Title required' }); res.status(201).json(await Journal.create({ ...pick(req.body), user: req.user._id })); }
  catch (e) { res.status(400).json({ message: e.message }); }
};
exports.update = async (req, res) => {
  const j = await Journal.findOne(own(req)); if (!j) return res.status(404).json({ message: 'Not found' });
  Object.entries(pick(req.body)).forEach(([k, v]) => v !== undefined && (j[k] = v));
  await j.save(); res.json(j);
};
exports.remove = async (req, res) => { const j = await Journal.findOneAndDelete(own(req)); j ? res.json({ message: 'Deleted' }) : res.status(404).json({ message: 'Not found' }); };
exports.exportAll = async (req, res) => res.json(await Journal.find({ user: req.user._id }).sort({ date: 1 }));
