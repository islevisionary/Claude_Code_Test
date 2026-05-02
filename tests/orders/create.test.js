const request = require('supertest');
const app = require('../../src/app');
const Order = require('../../src/models/Order');

describe('POST /api/orders', () => {
  beforeEach(() => {
    // Clear the in-memory store between tests
    Order.findAll().forEach(o => Order.delete(o.id));
  });

  const validPayload = {
    userId: 'user-123',
    items: [
      { productId: 'prod-1', quantity: 2 },
      { productId: 'prod-2', quantity: 1 },
    ],
    total: 59.99,
  };

  // --- Success cases ---

  it('should create an order and return 201', async () => {
    const res = await request(app).post('/api/orders').send(validPayload);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      userId: 'user-123',
      items: validPayload.items,
      total: 59.99,
      status: 'created',
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
  });

  it('should persist the created order', async () => {
    const res = await request(app).post('/api/orders').send(validPayload);

    const found = Order.findById(res.body.id);
    expect(found).not.toBeNull();
    expect(found.userId).toBe('user-123');
  });

  // --- Validation: missing / invalid userId ---

  it('should return 400 when userId is missing', async () => {
    const { userId, ...noUserId } = validPayload;
    const res = await request(app).post('/api/orders').send(noUserId);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('userId')])
    );
  });

  it('should return 400 when userId is an empty string', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, userId: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('userId')])
    );
  });

  // --- Validation: items ---

  it('should return 400 when items is missing', async () => {
    const { items, ...noItems } = validPayload;
    const res = await request(app).post('/api/orders').send(noItems);

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('items')])
    );
  });

  it('should return 400 when items is not an array', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, items: 'not-array' });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('items must be an array')])
    );
  });

  it('should return 400 when items is an empty array', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, items: [] });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('at least one item')])
    );
  });

  it('should return 400 when an item is missing productId', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, items: [{ quantity: 1 }] });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('productId')])
    );
  });

  it('should return 400 when an item has invalid quantity', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, items: [{ productId: 'p1', quantity: 0 }] });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('quantity')])
    );
  });

  it('should return 400 when an item has non-integer quantity', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, items: [{ productId: 'p1', quantity: 1.5 }] });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('quantity')])
    );
  });

  // --- Validation: total ---

  it('should return 400 when total is missing', async () => {
    const { total, ...noTotal } = validPayload;
    const res = await request(app).post('/api/orders').send(noTotal);

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('total')])
    );
  });

  it('should return 400 when total is zero', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, total: 0 });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('total')])
    );
  });

  it('should return 400 when total is negative', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, total: -10 });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('total')])
    );
  });

  it('should return 400 when total is a string', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload, total: 'ten' });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.stringContaining('total')])
    );
  });

  // --- Validation: empty body ---

  it('should return 400 when body is empty', async () => {
    const res = await request(app).post('/api/orders').send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details.length).toBeGreaterThanOrEqual(3);
  });
});
