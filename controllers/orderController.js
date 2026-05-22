const Order = require('../models/Order');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

// POST /api/orders  (authenticated user)
const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body; // [{ product: id, quantity: n }]

    // Fetch all requested products in one query
    const productIds = items.map((i) => i.product);
    const products = await Product.find({ _id: { $in: productIds } });

    if (products.length !== items.length) {
      return next(new AppError('One or more products not found', 404));
    }

    const productMap = Object.fromEntries(
      products.map((p) => [p._id.toString(), p])
    );

    let totalPrice = 0;
    const orderItems = [];

    // Validate stock and calculate total
    for (const item of items) {
      const product = productMap[item.product];

      if (!product) {
        return next(new AppError(`Product ${item.product} not found`, 404));
      }
      if (product.stock < item.quantity) {
        return next(
          new AppError(
            `Insufficient stock for "${product.name}". Available: ${product.stock}`,
            400
          )
        );
      }

      totalPrice += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price, // price snapshot
      });
    }

    // Decrement stock for all products (bulk writes)
    const bulkOps = orderItems.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { stock: -item.quantity } },
      },
    }));
    await Product.bulkWrite(bulkOps);

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalPrice,
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/my  (authenticated user - own orders)
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders  (admin - all orders)
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getMyOrders, getAllOrders };
