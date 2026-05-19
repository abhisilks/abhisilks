// server/routes/products.js
const router = require('express').Router();
const ctrl   = require('../controllers/productController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get( '/',    ctrl.getProducts);
router.get( '/:id', ctrl.getProductById);
router.post('/',    authMiddleware, adminMiddleware, ctrl.createProduct);
router.put( '/:id', authMiddleware, adminMiddleware, ctrl.updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, ctrl.deleteProduct);

module.exports = router;
