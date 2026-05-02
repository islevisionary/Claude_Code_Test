const express = require('express');
const request = require('supertest');
const Order = require('../../src/models/Order');
const app = express();
app.use(express.json());
app.use('/api/orders', require('../../src/api/orders'));
describe('PATCH /api/orders/:id/status', () => {
  test('created -> paid returns 200', async () => {
    const o = Order.create({ userId: 'u1', items: [{ productId: 'p1', quantity: 1 }], total: 100 });
    const res = await request(app).patch('/api/orders/' + o.id + '/status').send({ status: 'paid' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('paid');
  });
  test('invalid transition returns 400', async () => {
    const o = Order.create({ userId: 'u1', items: [{}], total: 100, status: 'delivered' });
    const res = await request(app).patch('/api/orders/' + o.id + '/status').send({ status: 'created' });
    expect(res.status).toBe(400);
  });
  test('from cancelled returns 400', async () => {
    const o = Order.create({ userId: 'u1', items: [{}], total: 100, status: 'cancelled' });
    const res = await request(app).patch('/api/orders/' + o.id + '/status').send({ status: 'paid' });
    expect(res.status).toBe(400);
  });
  test('not found returns 404', async () => {
    const res = await request(app).patch('/api/orders/nope/status').send({ status: 'paid' });
    expect(res.status).toBe(404);
  });
});
