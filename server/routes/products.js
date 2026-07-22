const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  checkAvailability,
  getSimilarProducts,
} = require('../controllers/productController');

// GET /api/products         — list with filtering & search
router.get('/', getAllProducts);

// GET /api/products/:id     — full product detail
router.get('/:id', getProductById);

// GET /api/products/:id/availability  — size + city + price check
router.get('/:id/availability', checkAvailability);

// GET /api/products/:id/similar       — alternative products
router.get('/:id/similar', getSimilarProducts);

module.exports = router;
