// server/middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000; // 15 min

// General API limiter
const apiLimiter = rateLimit({
  windowMs,
  max:     parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: { message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

// Strict limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs,
  max:     parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  message: { message: 'Too many auth attempts, please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

// Upload limiter (more lenient)
const uploadLimiter = rateLimit({
  windowMs,
  max:     20,
  message: { message: 'Too many upload requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

module.exports = { apiLimiter, authLimiter, uploadLimiter };
