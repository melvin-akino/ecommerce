require('./setup');
const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/models', () => {
  const mockCart = { id: 'cart-uuid-1', user_id: null, session_id: null, coupon_code: null };

  return {
    User: { findByPk: jest.fn() },
    Cart: {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(mockCart),
      findOrCreate: jest.fn(),
    },
    CartItem: {
      findAll: jest.fn().mockResolvedValue([]),
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'item-1', quantity: 1 }),
      findByPk: jest.fn(),
      destroy: jest.fn().mockResolvedValue(1),
    },
    Product: {
      findOne: jest.fn(),
      findByPk: jest.fn(),
    },
    ProductVariant: { findByPk: jest.fn().mockResolvedValue(null) },
    ProductImage: {},
    Coupon: {
      findOne: jest.fn(),
    },
    sequelize: { authenticate: jest.fn(), sync: jest.fn() },
    Op: require('sequelize').Op,
    _mockCart: mockCart,
  };
});

const app = require('../src/app');
const { Cart, CartItem, Product, User, _mockCart } = require('../src/models');

const makeUserToken = () =>
  jwt.sign({ id: 'user-uuid-1', email: 'user@test.com', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });

describe('GET /api/cart', () => {
  test('returns cart for guest (creates new cart with empty items)', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('items');
  });

  test('returns cart for authenticated user', async () => {
    User.findByPk.mockResolvedValue({ id: 'user-uuid-1', role: 'customer', is_active: true });
    Cart.findOne.mockResolvedValue(_mockCart);
    const res = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${makeUserToken()}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('items');
  });
});

describe('POST /api/cart/items', () => {
  beforeEach(() => {
    User.findByPk.mockResolvedValue({ id: 'user-uuid-1', role: 'customer', is_active: true });
    Cart.findOne.mockResolvedValue(_mockCart);
    Product.findOne.mockResolvedValue({
      id: 'prod-uuid-1',
      price: 999,
      stock_quantity: 20,
      is_active: true,
    });
  });

  test('adds item to cart', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${makeUserToken()}`)
      .send({ product_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', quantity: 1 });
    expect([200, 201]).toContain(res.status);
  });

  test('rejects non-UUID product_id with 422', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .send({ product_id: 'not-a-uuid', quantity: 1 });
    expect(res.status).toBe(422);
  });

  test('rejects quantity < 1 with 422', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .send({ product_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', quantity: 0 });
    expect(res.status).toBe(422);
  });

  test('rejects missing product_id with 422', async () => {
    const res = await request(app).post('/api/cart/items').send({ quantity: 2 });
    expect(res.status).toBe(422);
  });
});

describe('PATCH /api/cart/items/:itemId', () => {
  test('rejects quantity update with non-integer with 422', async () => {
    const res = await request(app)
      .patch('/api/cart/items/item-uuid-1')
      .send({ quantity: 'abc' });
    expect(res.status).toBe(422);
  });
});

describe('DELETE /api/cart', () => {
  test('clears cart (returns 200)', async () => {
    User.findByPk.mockResolvedValue({ id: 'user-uuid-1', role: 'customer', is_active: true });
    Cart.findOne.mockResolvedValue({ ..._mockCart, destroy: jest.fn().mockResolvedValue(true) });
    const res = await request(app)
      .delete('/api/cart')
      .set('Authorization', `Bearer ${makeUserToken()}`);
    expect(res.status).toBe(200);
  });
});

describe('POST /api/cart/coupon', () => {
  test('rejects empty coupon code with 422', async () => {
    const res = await request(app).post('/api/cart/coupon').send({ code: '' });
    expect(res.status).toBe(422);
  });

  test('rejects missing coupon code with 422', async () => {
    const res = await request(app).post('/api/cart/coupon').send({});
    expect(res.status).toBe(422);
  });
});
