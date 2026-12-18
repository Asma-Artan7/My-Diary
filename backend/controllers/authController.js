const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken'), User = require('../models/User');
const sign = u => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: { id: u._id, name: u.name, email: u.email } });
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: 'Name, email and a 6+ char password are required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already used' });
    const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json(sign(u));
  } catch (e) { res.status(500).json({ message: e.message }); }
};
exports.login = async (req, res) => {
  try {
    const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
    if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) return res.status(400).json({ message: 'Invalid credentials' });
    res.json(sign(u));
  } catch (e) { res.status(500).json({ message: e.message }); }
};
exports.me = (req, res) => res.json(req.user);
exports.updateProfile = async (req, res) => {
  try {
    if (req.body.name) req.user.name = req.body.name;
    if (req.body.password) { if (req.body.password.length < 6) return res.status(400).json({ message: 'Password too short' }); req.user.password = await bcrypt.hash(req.body.password, 10); }
    await req.user.save(); res.json({ id: req.user._id, name: req.user.name, email: req.user.email });
  } catch (e) { res.status(500).json({ message: e.message }); }
};
