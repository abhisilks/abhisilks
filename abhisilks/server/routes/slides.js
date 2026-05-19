// server/routes/slides.js
const router = require('express').Router();
const ctrl   = require('../controllers/slideController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { slideUpload } = require('../middleware/upload');

// IMPORTANT: /all MUST come before /:id
router.get(   '/all', authMiddleware, adminMiddleware, ctrl.getAllSlides);
router.get(   '/',    ctrl.getActiveSlides);
router.post(  '/',    authMiddleware, adminMiddleware, slideUpload.single('mediaFile'), ctrl.createSlide);
router.put(   '/:id', authMiddleware, adminMiddleware, slideUpload.single('mediaFile'), ctrl.updateSlide);
router.delete('/:id', authMiddleware, adminMiddleware, ctrl.deleteSlide);

module.exports = router;
