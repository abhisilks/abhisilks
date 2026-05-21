// server/server.js
'use strict';

const dotenv = require('dotenv');
dotenv.config();

// ── Logger must come first (used by config modules) ───────────────────────────
const logger = require('./utils/logger');

// ── Env validation ────────────────────────────────────────────────────────────
const { validateEnv, IS_DEV, EMAIL_CONFIGURED, ALLOWED_ORIGINS } = require('./config/env');
validateEnv();

const express      = require('express');
const http         = require('http');
const path         = require('path');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const helmet       = require('helmet');
const morgan       = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

// ── App & Socket.IO ───────────────────────────────────────────────────────────
const app    = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

const { Server }     = require('socket.io');
const CORS_OPTIONS   = require('./config/cors');
const io             = new Server(server, { cors: CORS_OPTIONS });

// Initialise socket rooms + broadcast helpers
const { initSocket } = require('./sockets');
initSocket(io);

// ── Database ──────────────────────────────────────────────────────────────────
const connectDB = require('./config/db');
connectDB();

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow /uploads images across origins
}));
app.use(cors(CORS_OPTIONS));
app.options('*', cors(CORS_OPTIONS));
app.use(mongoSanitize());      // prevent NoSQL injection
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── HTTP Request Logging ──────────────────────────────────────────────────────
if (!IS_DEV) {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
} else {
  app.use(morgan('dev'));
}

// ── Static Uploads ────────────────────────────────────────────────────────────
const { UPLOADS_DIR } = require('./middleware/upload');
app.use('/uploads', express.static(UPLOADS_DIR));

// ── General Rate Limiter (applied to all /api routes) ────────────────────────
const { apiLimiter } = require('./middleware/rateLimiter');
app.use('/api', apiLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/products',   require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/returns',    require('./routes/returns'));
app.use('/api/slides',     require('./routes/slides'));
app.use('/api/terms',      require('./routes/terms'));
app.use('/api/admin',      require('./routes/admin'));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status:          'OK',
    timestamp:       new Date(),
    emailConfigured: EMAIL_CONFIGURED,
    environment:     IS_DEV ? 'development' : 'production',
    allowedOrigins:  ALLOWED_ORIGINS,
  });
});

// ── 404 + Global Error Handler ────────────────────────────────────────────────
const { notFound, errorHandler } = require('./middleware/errorHandler');
app.use(notFound);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`\n🚀 AbhiSilks Server running on port ${PORT}`);
  logger.info(`📧 Email: ${EMAIL_CONFIGURED ? '✅ Configured' : '⚠️  Not configured (dev OTP mode)'}`);
  logger.info(`🌍 Environment: ${IS_DEV ? 'development' : 'production'}`);
  logger.info(`🔗 Allowed Origins: ${ALLOWED_ORIGINS.join(', ')}\n`);
});

module.exports = app;
// server/server.js
'use strict';

const dotenv = require('dotenv');
dotenv.config();

// ── Logger must come first (used by config modules) ───────────────────────────
const logger = require('./utils/logger');

// ── Env validation ────────────────────────────────────────────────────────────
const { validateEnv, IS_DEV, EMAIL_CONFIGURED, ALLOWED_ORIGINS } = require('./config/env');
validateEnv();

const express       = require('express');
const http          = require('http');
const path          = require('path');
const cors          = require('cors');
const cookieParser  = require('cookie-parser');
const helmet        = require('helmet');
const morgan        = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

// ── App & Socket.IO ───────────────────────────────────────────────────────────
const app    = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

const { Server }   = require('socket.io');
const CORS_OPTIONS = require('./config/cors');
const io           = new Server(server, { cors: CORS_OPTIONS });

// Initialise socket rooms + broadcast helpers
const { initSocket } = require('./sockets');
initSocket(io);

// ── Database ──────────────────────────────────────────────────────────────────
const connectDB = require('./config/db');
connectDB();

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow /uploads images across origins
}));
app.use(cors(CORS_OPTIONS));
app.options('*', cors(CORS_OPTIONS));
app.use(mongoSanitize());      // prevent NoSQL injection

// ── IMPORTANT: Razorpay webhook needs raw body — must come BEFORE express.json()
app.use(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── HTTP Request Logging ──────────────────────────────────────────────────────
if (!IS_DEV) {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
} else {
  app.use(morgan('dev'));
}

// ── Static Uploads ────────────────────────────────────────────────────────────
const { UPLOADS_DIR } = require('./middleware/upload');
app.use('/uploads', express.static(UPLOADS_DIR));

// ── General Rate Limiter (applied to all /api routes) ────────────────────────
const { apiLimiter } = require('./middleware/rateLimiter');
app.use('/api', apiLimiter);

// ── Routes — ORIGINAL (unchanged) ────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/products',   require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/returns',    require('./routes/returns'));
app.use('/api/slides',     require('./routes/slides'));
app.use('/api/terms',      require('./routes/terms'));
app.use('/api/admin',      require('./routes/admin'));

// ── Routes — NEW (automation-ready additions) ─────────────────────────────────
app.use('/api/payments',   require('./routes/payments'));   // Razorpay payment + webhook
app.use('/api/weavers',    require('./routes/weavers'));    // Weaver CRUD + public list
app.use('/api/delivery',   require('./routes/delivery'));   // Delivery estimation + tracking
app.use('/api/automation', require('./routes/automation')); // n8n / LangGraph webhook endpoints

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status:          'OK',
    timestamp:       new Date(),
    emailConfigured: EMAIL_CONFIGURED,
    environment:     IS_DEV ? 'development' : 'production',
    allowedOrigins:  ALLOWED_ORIGINS,
    db:              mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    version:         '3.1.0',
  });
});

// ── 404 + Global Error Handler ────────────────────────────────────────────────
const { notFound, errorHandler } = require('./middleware/errorHandler');
app.use(notFound);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`\n🚀 AbhiSilks Server running on port ${PORT}`);
  logger.info(`📧 Email:       ${EMAIL_CONFIGURED ? '✅ Configured' : '⚠️  Not configured (dev OTP mode)'}`);
  logger.info(`💳 Razorpay:    ${process.env.RAZORPAY_KEY_ID ? '✅ Configured' : '⚠️  Not configured'}`);
  logger.info(`📱 WhatsApp:    ${process.env.WHATSAPP_API_TOKEN ? '✅ Configured' : '⚠️  Not configured'}`);
  logger.info(`🤖 Automation:  ${process.env.AUTOMATION_SECRET ? '✅ Secret set' : '⚠️  No secret (open)'}`);
  logger.info(`🌍 Environment: ${IS_DEV ? 'development' : 'production'}`);
  logger.info(`🔗 Origins:     ${ALLOWED_ORIGINS.join(', ')}\n`);
});

module.exports = app;
