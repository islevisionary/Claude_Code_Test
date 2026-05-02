const express = require('express');
const request = require('supertest');
const Order = require('../../src/models/Order');
const app = express();
app.use(express.json());
app.use('/api/orders', require('../../src/api/orders'));
describe('GET /api/orders/stats', () => {
  test('returns correct stats', async () => {
    Order.create({ userId: 'u1', items: [{}], total: 100 });
    Order.create({ userId: 'u1', items: [{}], total: 200, status: 'paid' });
    Order.create({ userId: 'u2', items: [{}], total: 50, status: 'cancelled' });
    const res = await request(app).get('/api/orders/stats');
    expect(res.status).toBe(200);
    expect(res.body.totalOrders).toBe(3);
    expect(res.body.totalRevenue).toBe(350);
  });
  test('filters by userId', async () => {
    Order.create({ userId: 'u1', items: [{}], total: 100 });
    Order.create({ userId: 'u2', items: [{}], total: 200 });
    const res = await request(app).get('/api/orders/stats?userId=u1');
    expect(res.body.totalOrders).toBe(1);
  });
  test('empty dataset returns zeros', async () => {
    const res = await request(app).get('/api/orders/stats');
    expect(res.body.totalOrders).toBe(0);
    expect(res.body.totalRevenue).toBe(0);
  });
});
