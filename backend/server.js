require('dotenv').config();
const express = require('express'), cors = require('cors'), path = require('path');
require('./config/db')();
const app = express();
app.use(cors()); app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/journals', require('./routes/journalRoutes'));
app.use(express.static(path.join(__dirname, '../frontend')));
app.listen(process.env.PORT || 5000, () => console.log('MyDiary on http://localhost:' + (process.env.PORT || 5000)));
