// In-memory order store for demo purposes
const orders = new Map();

class Order {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.userId = data.userId;
    this.items = data.items || [];
    this.total = data.total || 0;
    this.status = data.status || 'created';
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  static create(data) {
    const order = new Order(data);
    orders.set(order.id, order);
    return order;
  }

  static findById(id) {
    return orders.get(id) || null;
  }

  static findAll(filters = {}) {
    return Array.from(orders.values()).filter(o => {
      if (filters.status && o.status !== filters.status) return false;
      if (filters.userId && o.userId !== filters.userId) return false;
      return true;
    });
  }

  static update(id, data) {
    const order = orders.get(id);
    if (!order) return null;
    Object.assign(order, data, { updatedAt: new Date().toISOString() });
    return order;
  }

  static delete(id) {
    return orders.delete(id);
  }

  static count(filters = {}) {
    return this.findAll(filters).length;
  }

  static sum(field, filters = {}) {
    return this.findAll(filters).reduce((acc, o) => acc + (o[field] || 0), 0);
  }
}

module.exports = Order;
