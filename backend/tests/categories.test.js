require('./setup');
const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/models', () => {
  const mockCategory = {
    id: 'cat-uuid-1',
    name: 'Smartphones',
    name_fil: 'Mga Smartphone',
    slug: 'smartphones',
    is_active: true,
    sort_order: 1,
    parent_id: null,
    subcategories: [],
    update: jest.fn().mockResolvedValue(true),
  };

  return {
    User: { findByPk: jest.fn() },
    Category: {
      findAll: jest.fn(),
      findOne: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
    },
    Product: {},
    sequelize: { authenticate: jest.fn(), sync: jest.fn() },
    _mockCategory: mockCategory,
  };
});

const app = require('../src/app');
const { Category, User, _mockCategory } = require('../src/models');

const makeAdminToken = () =>
  jwt.sign({ id: 'admin-uuid', email: 'admin@test.com', role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });

describe('GET /api/categories', () => {
  test('returns list of active categories', async () => {
    Category.findAll.mockResolvedValue([_mockCategory]);
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('categories');
    expect(Array.isArray(res.body.categories)).toBe(true);
  });

  test('returns empty array when no categories', async () => {
    Category.findAll.mockResolvedValue([]);
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body.categories).toHaveLength(0);
  });
});

describe('GET /api/categories/:slug', () => {
  test('returns category by slug', async () => {
    Category.findOne.mockResolvedValue(_mockCategory);
    const res = await request(app).get('/api/categories/smartphones');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('category');
    expect(res.body.category.slug).toBe('smartphones');
  });

  test('returns 404 for unknown slug', async () => {
    Category.findOne.mockResolvedValue(null);
    const res = await request(app).get('/api/categories/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});

describe('POST /api/categories (admin)', () => {
  const mockAdmin = { id: 'admin-uuid', role: 'admin', is_active: true };

  beforeEach(() => {
    User.findByPk.mockResolvedValue(mockAdmin);
    Category.create.mockResolvedValue({ ..._mockCategory });
  });

  test('admin can create category', async () => {
    const res = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({ name: 'Lighting', slug: 'lighting' });
    expect([200, 201]).toContain(res.status);
    expect(res.body).toHaveProperty('category');
  });

  test('auto-generates slug from name if not provided', async () => {
    const res = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({ name: 'Smart Lighting' });
    expect([200, 201]).toContain(res.status);
  });

  test('returns 401 without authentication', async () => {
    const res = await request(app).post('/api/categories').send({ name: 'Test' });
    expect(res.status).toBe(401);
  });

  test('returns 422 when name is missing', async () => {
    const res = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({});
    expect(res.status).toBe(422);
  });
});

describe('DELETE /api/categories/:id (admin)', () => {
  const mockAdmin = { id: 'admin-uuid', role: 'admin', is_active: true };

  test('deactivates category (soft delete)', async () => {
    User.findByPk.mockResolvedValue(mockAdmin);
    Category.findByPk.mockResolvedValue({ ..._mockCategory });
    const res = await request(app)
      .delete('/api/categories/cat-uuid-1')
      .set('Authorization', `Bearer ${makeAdminToken()}`);
    expect(res.status).toBe(200);
  });

  test('returns 404 for unknown category id', async () => {
    User.findByPk.mockResolvedValue(mockAdmin);
    Category.findByPk.mockResolvedValue(null);
    const res = await request(app)
      .delete('/api/categories/does-not-exist')
      .set('Authorization', `Bearer ${makeAdminToken()}`);
    expect(res.status).toBe(404);
  });
});
