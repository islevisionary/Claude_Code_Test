const Order = require('../../models/Order');

const VALID_TRANSITIONS = {
  created: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

function updateStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Missing required field: status' });
  }

  const order = Order.findById(id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    return res.status(400).json({
      error: `Cannot transition from '${order.status}' to '${status}'`,
      allowedTransitions: allowed,
    });
  }

  const updated = Order.update(id, { status });
  return res.json(updated);
}

module.exports = updateStatus;
