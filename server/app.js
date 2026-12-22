const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { config, isAllowedClientOrigin } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

function isLocalDevelopmentOrigin(origin) {
  if (config.nodeEnv !== 'development') return false;

  try {
    const url = new URL(origin);
    return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
}

app.disable('x-powered-by');
app.set('trust proxy', 1); // correct client IPs behind hosting proxies (Render, Railway ...)

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
  });
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow tools without an Origin header (Postman, curl) and the configured frontend(s).
      if (!origin || isAllowedClientOrigin(origin) || isLocalDevelopmentOrigin(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const database = states[mongoose.connection.readyState] || 'unknown';
  res.status(database === 'connected' ? 200 : 503).json({ success: database === 'connected', message: 'StudyNova API', data: { database } });
});

app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
