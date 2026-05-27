const router = require('express').Router();
const ctrl   = require('../controllers/productController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { productUpload } = require('../middleware/upload');

router.get( '/',    ctrl.getProducts);
router.get( '/:id', ctrl.getProductById);

// Admin: supports multi-file upload (images + video)
router.post('/',
  authMiddleware, adminMiddleware,
  productUpload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'video',  maxCount: 1  },
  ]),
  ctrl.createProduct
);
router.put('/:id',
  authMiddleware, adminMiddleware,
  productUpload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'video',  maxCount: 1  },
  ]),
  ctrl.updateProduct
);

// Dedicated image upload endpoint for paste/drag-drop
router.post('/upload-image',
  authMiddleware, adminMiddleware,
  productUpload.single('image'),
  ctrl.uploadProductImage
);

router.delete('/:id', authMiddleware, adminMiddleware, ctrl.deleteProduct);

module.exports = router;
