const express = require('express');
const request = require('supertest');
const Order = require('../../src/models/Order');

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/orders', require('../../src/api/orders'));
  return app;
}

let app;

beforeAll(() => {
  app = createApp();
});

afterEach(() => {
  // Clear the in-memory store between tests
  Order.findAll().forEach((o) => Order.delete(o.id));
});

describe('GET /api/orders', () => {
  describe('pagination', () => {
    it('returns default pagination when no params given', async () => {
      const orders = Array.from({ length: 5 }, (_, i) =>
        Order.create({ userId: `u${i}`, total: i * 10, status: 'created' })
      );

      const res = await request(app).get('/api/orders');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(5);
      expect(res.body.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 5,
        totalPages: 1,
      });
    });

    it('paginates results with page and limit', async () => {
      Array.from({ length: 15 }, (_, i) =>
        Order.create({ userId: `u${i}`, total: i * 10, status: 'created' })
      );

      const res = await request(app).get('/api/orders?page=2&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(5);
      expect(res.body.pagination).toEqual({
        page: 2,
        limit: 5,
        total: 15,
        totalPages: 3,
      });
    });

    it('returns empty data on a page beyond results', async () => {
      Order.create({ userId: 'u1', total: 100, status: 'created' });

      const res = await request(app).get('/api/orders?page=5');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.pagination.total).toBe(1);
    });

    it('defaults invalid page/limit values to 1 and 10', async () => {
      Order.create({ userId: 'u1', total: 100, status: 'created' });

      const res = await request(app).get('/api/orders?page=-1&limit=abc');

      expect(res.status).toBe(200);
      expect(res.body.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      });
    });
  });

  describe('filtering', () => {
    beforeEach(() => {
      Order.create({ userId: 'u1', total: 50, status: 'created' });
      Order.create({ userId: 'u1', total: 100, status: 'shipped' });
      Order.create({ userId: 'u2', total: 75, status: 'created' });
      Order.create({ userId: 'u2', total: 200, status: 'delivered' });
    });

    it('filters by status', async () => {
      const res = await request(app).get('/api/orders?status=created');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data.every((o) => o.status === 'created')).toBe(true);
      expect(res.body.pagination.total).toBe(2);
    });

    it('filters by userId', async () => {
      const res = await request(app).get('/api/orders?userId=u2');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data.every((o) => o.userId === 'u2')).toBe(true);
      expect(res.body.pagination.total).toBe(2);
    });

    it('filters by both status and userId', async () => {
      const res = await request(app).get('/api/orders?status=created&userId=u1');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].userId).toBe('u1');
      expect(res.body.data[0].status).toBe('created');
    });
  });

  describe('empty results', () => {
    it('returns empty array when no orders exist', async () => {
      const res = await request(app).get('/api/orders');

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      });
    });

    it('returns empty array when filters match nothing', async () => {
      Order.create({ userId: 'u1', total: 50, status: 'created' });

      const res = await request(app).get('/api/orders?status=cancelled');

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.pagination.total).toBe(0);
    });
  });
});
