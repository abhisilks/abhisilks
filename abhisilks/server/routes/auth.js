// server/routes/auth.js
const router     = require('express').Router();
const ctrl       = require('../controllers/authController');
const { authMiddleware }   = require('../middleware/auth');
const { authLimiter }      = require('../middleware/rateLimiter');

router.post('/register/request-otp', authLimiter, ctrl.requestOtp);
router.post('/register/verify-otp',  authLimiter, ctrl.verifyOtp);
router.post('/login',                authLimiter, ctrl.login);
router.post('/google',               authLimiter, ctrl.googleAuth);
router.post('/logout',               ctrl.logout);
router.get( '/me',                   authMiddleware, ctrl.getMe);
router.post('/accept-terms',         authMiddleware, ctrl.acceptTerms);

module.exports = router;
