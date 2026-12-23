const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDb = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

const app = express();
const PORT = process.env.PORT || 5000;
const ALLOWED_ORIGINS = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

function isAllowedOrigin(origin, req) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const reqHost = (req?.get('x-forwarded-host') || req?.get('host') || '').split(',')[0].trim().toLowerCase();
    if (reqHost && parsed.host.toLowerCase() === reqHost) return true;
    const { hostname } = parsed;
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.endsWith('.lhr.life') ||
      hostname.endsWith('.trycloudflare.com') ||
      hostname.endsWith('.ngrok-free.app') ||
      hostname.endsWith('.ngrok.app') ||
      hostname.endsWith('.ngrok-free.dev') ||
      hostname.endsWith('.loca.lt')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

const apiCors = cors((req, cb) => {
  const origin = req.header('Origin');
  if (isAllowedOrigin(origin, req)) {
    return cb(null, { origin: true, credentials: true });
  }
  const err = new Error('Not allowed by CORS');
  err.statusCode = 403;
  return cb(err);
});

app.disable('x-powered-by');
app.set('trust proxy', 1);

connectDb();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', cors({ origin: true }), express.static(path.join(__dirname, '../uploads')));

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(
    (req, res, next) => (req.path.startsWith('/api') ? next() : cors({ origin: true })(req, res, next)),
    express.static(clientDist)
  );
}

app.use(
  '/api',
  apiCors,
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

const healthHandler = (_req, res) => {
  res.json({ ok: true, service: 'palace-vows', time: new Date().toISOString() });
};
app.get('/health', healthHandler);
app.get('/api/health', apiCors, healthHandler);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/venues', require('./routes/venueRoutes'));
app.use('/api/vendors', require('./routes/vendorRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/enquiries', require('./routes/enquiryRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/cities', require('./routes/cityRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/pages', require('./routes/pageRoutes'));
app.use('/api/blog', require('./routes/blogRoutes'));

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Palace Vows API running on port ${PORT}`);
});
