const Order = require('../../models/Order');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

function queryOrders(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || DEFAULT_PAGE, 1);
  const limit = Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1);

  const filters = {};
  if (req.query.status) {
    filters.status = req.query.status;
  }
  if (req.query.userId) {
    filters.userId = req.query.userId;
  }

  const allMatching = Order.findAll(filters);
  const total = allMatching.length;
  const offset = (page - 1) * limit;
  const orders = allMatching.slice(offset, offset + limit);
  const totalPages = Math.ceil(total / limit);

  res.json({
    data: orders,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  });
}

module.exports = queryOrders;
