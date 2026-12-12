const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const auth = require('./middleware/auth');
const config = require('./config');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.send('CodeMatch API running'));
app.get('/api/config', auth, (req, res) =>
  res.json({ k: config.K, w: config.W, flagAt: config.FLAG_AT, reviewAt: config.REVIEW_AT })
);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/assignments', auth, require('./routes/assignments'));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(config.PORT, () => console.log(`Server on port ${config.PORT}`));
  })
  .catch((err) => console.log(err));