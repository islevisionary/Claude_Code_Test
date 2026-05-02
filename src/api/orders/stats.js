const Order = require('../../models/Order');
function stats(req, res) {
  const filters = {};
  if (req.query.userId) filters.userId = req.query.userId;
  const all = Order.findAll(filters);
  const totalOrders = all.length;
  const totalRevenue = all.reduce(function(s, o) { return s + (o.total || 0); }, 0);
  const byStatus = { created: 0, paid: 0, shipped: 0, delivered: 0, cancelled: 0 };
  all.forEach(function(o) { if (byStatus[o.status] !== undefined) byStatus[o.status]++; });
  return res.json({
    totalOrders: totalOrders,
    ordersByStatus: byStatus,
    totalRevenue: totalRevenue,
    averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders * 100) / 100 : 0
  });
}
module.exports = stats;
