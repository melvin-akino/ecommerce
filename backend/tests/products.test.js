require('./setup');
const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/models', () => {
  const mockProduct = {
    id: 'prod-uuid-1234',
    name: 'Samsung Galaxy A55',
    slug: 'samsung-galaxy-a55',
    price: 15999,
    stock_quantity: 50,
    is_active: true,
    is_featured: true,
    rating_average: 4.5,
    increment: jest.fn().mockResolvedValue(true),
    toJSON: jest.fn().mockReturnValue({ id: 'prod-uuid-1234', name: 'Samsung Galaxy A55', slug: 'samsung-galaxy-a55', price: 15999 }),
  };

  const mockCategory = { id: 'cat-uuid-1', name: 'Smartphones', slug: 'smartphones' };

  return {
    User: { findByPk: jest.fn() },
    Product: {
      findAll: jest.fn(),
      findOne: jest.fn(),
      findAndCountAll: jest.fn(),
      create: jest.fn(),
      findByPk: jest.fn(),
    },
    Category: { findOne: jest.fn(), findAll: jest.fn() },
    ProductImage: { create: jest.fn(), findAll: jest.fn() },
    ProductVariant: { findAll: jest.fn() },
    Review: {},
    sequelize: {
      authenticate: jest.fn(),
      sync: jest.fn(),
      literal: jest.fn(),
      col: jest.fn(),
      fn: jest.fn(),
    },
    Op: require('sequelize').Op,
    _mockProduct: mockProduct,
    _mockCategory: mockCategory,
  };
});

const app = require('../src/app');
const { Product, User, _mockProduct, _mockCategory } = require('../src/models');

const makeAdminToken = () =>
  jwt.sign({ id: 'admin-uuid', email: 'admin@test.com', role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });

const makeUserToken = () =>
  jwt.sign({ id: 'user-uuid', email: 'user@test.com', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });

describe('GET /api/products', () => {
  beforeEach(() => {
    Product.findAndCountAll.mockResolvedValue({
      count: 1,
      rows: [_mockProduct],
    });
  });

  test('returns paginated product list', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('products');
    expect(res.body).toHaveProperty('meta');
  });

  test('accepts query params without error', async () => {
    const res = await request(app).get('/api/products?page=1&limit=6&sort=price&order=ASC');
    expect(res.status).toBe(200);
  });

  test('accepts search param', async () => {
    const res = await request(app).get('/api/products?search=samsung');
    expect(res.status).toBe(200);
  });
});

describe('GET /api/products/featured', () => {
  test('returns featured products', async () => {
    Product.findAll.mockResolvedValue([_mockProduct]);
    const res = await request(app).get('/api/products/featured');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('products');
  });
});

describe('GET /api/products/:slug', () => {
  test('returns product by slug', async () => {
    Product.findOne.mockResolvedValue({
      ..._mockProduct,
      category: _mockCategory,
      images: [],
      variants: [],
      reviews: [],
    });
    const res = await request(app).get('/api/products/samsung-galaxy-a55');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('product');
  });

  test('returns 404 for unknown slug', async () => {
    Product.findOne.mockResolvedValue(null);
    const res = await request(app).get('/api/products/no-such-product');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/products (admin)', () => {
  const mockAdmin = {
    id: 'admin-uuid',
    role: 'admin',
    is_active: true,
    toJSON: jest.fn().mockReturnValue({ id: 'admin-uuid', role: 'admin' }),
  };

  beforeEach(() => {
    User.findByPk.mockResolvedValue(mockAdmin);
    Product.create.mockResolvedValue({ ..._mockProduct, toJSON: () => ({ id: 'prod-uuid-1234' }) });
    Product.findOne.mockResolvedValue(null); // slug uniqueness check
  });

  test('admin can create product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({
        name: 'Test Product',
        price: 999,
        category_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        stock_quantity: 10,
      });
    expect([200, 201]).toContain(res.status);
  });

  test('returns 401 without token', async () => {
    const res = await request(app).post('/api/products').send({
      name: 'Test Product',
      price: 999,
      category_id: 'cat-uuid-1',
      stock_quantity: 10,
    });
    expect(res.status).toBe(401);
  });

  test('returns 403 for non-admin user', async () => {
    User.findByPk.mockResolvedValue({ id: 'user-uuid', role: 'customer', is_active: true });
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeUserToken()}`)
      .send({
        name: 'Test Product',
        price: 999,
        category_id: 'cat-uuid-1',
        stock_quantity: 10,
      });
    expect(res.status).toBe(403);
  });

  test('returns 422 on missing required fields', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({ name: 'Incomplete' });
    expect(res.status).toBe(422);
  });
});
