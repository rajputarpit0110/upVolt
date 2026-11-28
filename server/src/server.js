import 'dotenv/config';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { connectDB } from './config/db.js';

import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import mentorRoutes from './routes/mentorRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import reelRoutes from './routes/reelRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import sitemapRoutes from './routes/sitemapRoutes.js';
import shoppingFeedRoutes from './routes/shoppingFeedRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import ambassadorRoutes from './routes/ambassadorRoutes.js';
import { serveStatic } from '@hono/node-server/serve-static';
import { initKeepAlive } from './utils/keepAlive.js';

import { compress } from 'hono/compress';
import { secureHeaders } from 'hono/secure-headers';

const app = new Hono();
const PORT = Number(process.env.PORT) || 5001;

// 1. Security Headers Middleware
app.use('*', secureHeaders({
  contentSecurityPolicy: {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    fontSrc: ["'self'", 'https:', 'data:'],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
    imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
    objectSrc: ["'none'"],
    scriptSrc: ["'self'", 'https:', "'unsafe-inline'", "'unsafe-eval'"],
    styleSrc: ["'self'", 'https:', "'unsafe-inline'"],
  },
  strictTransportSecurity: 'max-age=31536000; includeSubDomains; preload',
  referrerPolicy: 'no-referrer',
  xFrameOptions: 'DENY',
  xXssProtection: '1; mode=block',
  xContentTypeOptions: 'nosniff'
}));

app.get('/.well-known/security.txt', (c) => {
  return c.text("Contact: mailto:security@upvolt.site\nExpires: 2027-12-31T23:59:59.000Z\nPreferred-Languages: en");
});

// 2. Response Compression Middleware (Gzip/Deflate for JSON, text, HTML, JS, CSS)
app.use('*', compress());

// 2. Normalize trailing slashes if present (e.g., /api/products/ -> /api/products)
app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
    const newUrl = new URL(c.req.url);
    newUrl.pathname = url.pathname.slice(0, -1);
    return app.fetch(new Request(newUrl.toString(), c.req.raw));
  }
  await next();
});

// 3. CORS middleware
app.use('*', cors({
  origin: (origin) => origin || '*',
  credentials: true
}));

// 4. Logger middleware
app.use('*', logger());

// 5. Cache-Control Header Management (Separating Public vs Private/Auth Data)
app.use('/api/*', async (c, next) => {
  await next();
  const path = c.req.path;
  const method = c.req.method;

  // Private user, admin, auth, orders, payments, messages or mutation requests: STRICT NO-STORE
  const isSafeRead = method === 'GET' || method === 'HEAD';
  if (
    path.startsWith('/api/auth') ||
    path.startsWith('/api/orders') ||
    path.startsWith('/api/admin') ||
    path.startsWith('/api/ambassadors') ||
    path.startsWith('/api/payments') ||
    path.startsWith('/api/messages') ||
    !isSafeRead
  ) {
    c.res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    c.res.headers.set('Pragma', 'no-cache');
    c.res.headers.set('Expires', '0');
  } else if (
    path.startsWith('/api/products') ||
    path.startsWith('/api/categories') ||
    path.startsWith('/api/mentors') ||
    path.startsWith('/api/reels') ||
    path.startsWith('/api/settings')
  ) {
    // Public read-only catalog/settings data
    if (!c.res.headers.has('Cache-Control')) {
      c.res.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    }
  }
});

// Basic health check endpoints (/health & /api/health)
const healthHandler = (c) => {
  return c.json({
    status: 'success',
    message: 'upVolt API is running smoothly',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    environment: process.env.NODE_ENV || 'production'
  }, 200);
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Central 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    message: 'Route not found'
  }, 404);
});

// Central error handler
app.onError((err, c) => {
  console.error('Unhandled server error:', err);
  return c.json({
    success: false,
    message: err.message || 'Internal Server Error'
  }, 500);
});

// API Routes
app.route('/api/auth', authRoutes);
app.route('/api/products', productRoutes);
app.route('/api/orders', orderRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/mentors', mentorRoutes);
app.route('/api/coupons', couponRoutes);
app.route('/api/payments', paymentRoutes);
app.route('/api/analytics', analyticsRoutes);
app.route('/api/reels', reelRoutes);
app.route('/api/settings', settingsRoutes);
app.route('/api/messages', messageRoutes);
app.route('/api/upload', uploadRoutes);
app.route('/api/categories', categoryRoutes);
app.route('/api/sitemap.xml', sitemapRoutes);
app.route('/api/shopping-feed.xml', shoppingFeedRoutes);
app.route('/api/reviews', reviewRoutes);
app.route('/api/banners', bannerRoutes);
app.route('/api/ambassadors', ambassadorRoutes);
app.use('/uploads/*', async (c, next) => {
  await next();
  c.res.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
});
app.use('/uploads/*', serveStatic({ root: './public' }));

// Start server
const startServer = async () => {
  await connectDB();
  serve({
    fetch: app.fetch,
    port: PORT
  }, (info) => {
    console.log(`🚀 upVolt Server active on http://localhost:${info.port}`);
    // Initialize automated 10-minute keep-alive pinger for Render & Cloud servers
    initKeepAlive(info.port);
  });
};

startServer();
