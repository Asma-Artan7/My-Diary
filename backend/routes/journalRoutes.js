const r = require('express').Router(), c = require('../controllers/journalController'), auth = require('../middleware/authMiddleware');
r.use(auth);
r.get('/export', c.exportAll); r.route('/').get(c.list).post(c.create); r.route('/:id').get(c.get).put(c.update).delete(c.remove);
module.exports = r;
