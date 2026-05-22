const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('items')
      .isArray({ min: 1 })
      .withMessage('Order must contain at least one item'),
    body('items.*.product')
      .notEmpty()
      .withMessage('Each item must have a product ID'),
    body('items.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Each item quantity must be at least 1'),
  ],
  validate,
  createOrder
);

router.get('/my', protect, getMyOrders);

router.get('/', protect, authorize('admin'), getAllOrders);

module.exports = router;
