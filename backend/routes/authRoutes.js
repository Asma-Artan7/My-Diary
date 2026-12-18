const r = require('express').Router(), c = require('../controllers/authController'), auth = require('../middleware/authMiddleware');
r.post('/register', c.register); r.post('/login', c.login); r.get('/me', auth, c.me); r.put('/profile', auth, c.updateProfile);
module.exports = r;
