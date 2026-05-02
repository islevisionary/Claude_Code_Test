const Order = require('../../models/Order');
const CANCELABLE = ['created', 'paid'];
function cancel(req, res) {
  const order = Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (!CANCELABLE.includes(order.status)) return res.status(400).json({ error: "Order '" + order.status + "' cannot be cancelled" });
  return res.json(Order.update(req.params.id, { status: 'cancelled' }));
}
module.exports = cancel;
