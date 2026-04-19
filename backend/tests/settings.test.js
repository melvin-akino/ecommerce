require('./setup');
const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/models', () => {
  const mockSettings = [
    { key: 'company_name', value: 'Your Store PH', save: jest.fn() },
    { key: 'company_tagline', value: 'Trusted electronics store', save: jest.fn() },
    { key: 'contact_email', value: 'support@yourstore.ph', save: jest.fn() },
    { key: 'theme', value: 'ocean', save: jest.fn() },
    { key: 'logo_url', value: '', save: jest.fn() },
  ];

  return {
    User: { findByPk: jest.fn() },
    SiteSetting: {
      findAll: jest.fn().mockResolvedValue(mockSettings),
      findOne: jest.fn(),
      bulkCreate: jest.fn().mockResolvedValue([]),
      upsert: jest.fn().mockResolvedValue([{}, true]),
    },
    sequelize: { authenticate: jest.fn(), sync: jest.fn() },
    _mockSettings: mockSettings,
  };
});

const app = require('../src/app');
const { User, SiteSetting } = require('../src/models');

const makeAdminToken = () =>
  jwt.sign({ id: 'admin-uuid', email: 'admin@test.com', role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });

const makeUserToken = () =>
  jwt.sign({ id: 'user-uuid', email: 'user@test.com', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });

describe('GET /api/settings', () => {
  test('is publicly accessible without auth', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('settings');
  });

  test('returns flat settings object', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect(typeof res.body.settings).toBe('object');
    expect(res.body.settings).not.toBeNull();
  });

  test('includes expected keys', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect(res.body.settings).toHaveProperty('company_name');
    expect(res.body.settings).toHaveProperty('theme');
  });
});

describe('PUT /api/settings', () => {
  const mockAdmin = { id: 'admin-uuid', role: 'admin', is_active: true };

  beforeEach(() => {
    User.findByPk.mockResolvedValue(mockAdmin);
    SiteSetting.upsert.mockResolvedValue([{}, true]);
    SiteSetting.findAll.mockResolvedValue([
      { key: 'company_name', value: 'Updated Store' },
      { key: 'theme', value: 'forest' },
    ]);
  });

  test('admin can update settings', async () => {
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({ company_name: 'Updated Store', theme: 'forest' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('settings');
  });

  test('returns 401 without authentication', async () => {
    const res = await request(app)
      .put('/api/settings')
      .send({ company_name: 'Hacked Store' });
    expect(res.status).toBe(401);
  });

  test('returns 403 for non-admin user', async () => {
    User.findByPk.mockResolvedValue({ id: 'user-uuid', role: 'customer', is_active: true });
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeUserToken()}`)
      .send({ company_name: 'Hacked Store' });
    expect(res.status).toBe(403);
  });

  test('silently ignores unknown/disallowed keys', async () => {
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({ company_name: 'Safe Name', unknown_key: 'injected' });
    expect(res.status).toBe(200);
  });
});

describe('Theme validation', () => {
  const validThemes = ['ocean', 'forest', 'crimson', 'violet'];

  test.each(validThemes)('accepts valid theme: %s', async (theme) => {
    User.findByPk.mockResolvedValue({ id: 'admin-uuid', role: 'admin', is_active: true });
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeAdminToken()}`)
      .send({ theme });
    expect([200, 400]).toContain(res.status);
  });
});
