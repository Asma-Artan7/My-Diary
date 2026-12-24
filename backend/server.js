
const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({
  path: path.join(__dirname, '.env')
});

const connectDB = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database error:', error.message);
    res.status(500).json({
      message: 'Database connection failed'
    });
  }
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/journals', require('./routes/journalRoutes'));

app.use(express.static(path.join(__dirname, '../public')));

if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 5000, () => {
    console.log('MyDiary running on port ' + (process.env.PORT || 5000));
  });
}

module.exports = app;
