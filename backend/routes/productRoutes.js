const express = require('express');
const router = express.Router();
const { getProducts, createProduct, updateProduct, deleteProduct, reorderProducts } = require('../controllers/productController');
const { protect } = require('./authRoutes');

router.get('/', getProducts);
router.post('/', protect, createProduct);
router.put('/reorder', protect, reorderProducts);
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;
