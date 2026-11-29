const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const consoleRoutes = require('./routes/consoleRoutes');
const prayerRoutes = require('./routes/prayerRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Health Check
app.get(['/api/health', '/gameportal/api/health'], (req, res) => {
  res.json({
    status: 'ok',
    appName: 'GamePortal Retro & Modern 3D Hub API',
    timestamp: new Date().toISOString(),
  });
});

// API Routes (root & subpath /gameportal)
app.use(['/api/auth', '/gameportal/api/auth'], authRoutes);
app.use(['/api/consoles', '/gameportal/api/consoles'], consoleRoutes);
app.use(['/api/prayer-times', '/gameportal/api/prayer-times'], prayerRoutes);

// Redirect trailing slash /gameportal -> /gameportal/ tanpa infinite loop di Express 4
app.use('/gameportal', (req, res, next) => {
  const [pathname, search] = req.originalUrl.split('?');
  if (pathname === '/gameportal') {
    return res.redirect(301, `/gameportal/${search ? `?${search}` : ''}`);
  }
  next();
});

// Static frontend build (jika ada di folder public/)
const publicPath = path.join(__dirname, '../public');
if (fs.existsSync(publicPath)) {
  app.use('/gameportal', express.static(publicPath));
  app.use('/', express.static(publicPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/gameportal/api')) {
      return next();
    }
    res.sendFile(path.join(publicPath, 'index.html'));
  });
} else {
  app.get(['/', '/gameportal', '/gameportal/'], (req, res) => {
    res.json({
      status: 'online',
      appName: 'GamePortal API Backend',
      message: 'Server aktif. Jalankan build frontend atau buka Vite dev server di port 5173.',
    });
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;

