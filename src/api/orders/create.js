const Order = require('../../models/Order');
const { validateCreate } = require('../../validators/orderValidator');

/**
 * POST /api/orders
 * Create a new order.
 */
async function createOrder(req, res) {
  const { valid, errors } = validateCreate(req.body);

  if (!valid) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  try {
    const order = Order.create(req.body);
    return res.status(201).json(order);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create order' });
  }
}

module.exports = createOrder;
