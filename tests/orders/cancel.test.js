const express = require('express');
const request = require('supertest');
const Order = require('../../src/models/Order');
const app = express();
app.use(express.json());
app.use('/api/orders', require('../../src/api/orders'));
describe('DELETE /api/orders/:id', () => {
  test('cancel created order returns 200', async () => {
    const o = Order.create({ userId: 'u1', items: [{}], total: 100 });
    const res = await request(app).delete('/api/orders/' + o.id);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
  });
  test('cancel paid order returns 200', async () => {
    const o = Order.create({ userId: 'u1', items: [{}], total: 100, status: 'paid' });
    const res = await request(app).delete('/api/orders/' + o.id);
    expect(res.status).toBe(200);
  });
  test('cancel shipped order returns 400', async () => {
    const o = Order.create({ userId: 'u1', items: [{}], total: 100, status: 'shipped' });
    const res = await request(app).delete('/api/orders/' + o.id);
    expect(res.status).toBe(400);
  });
  test('not found returns 404', async () => {
    const res = await request(app).delete('/api/orders/nope');
    expect(res.status).toBe(404);
  });
});
