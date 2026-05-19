// server/routes/categories.js
const router = require('express').Router();
const ctrl   = require('../controllers/categoryController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get(   '/',    ctrl.getCategories);
router.post(  '/',    authMiddleware, adminMiddleware, ctrl.createCategory);
router.put(   '/:id', authMiddleware, adminMiddleware, ctrl.updateCategory);
router.delete('/:id', authMiddleware, adminMiddleware, ctrl.deleteCategory);

module.exports = router;
