require('./setup');
const request = require('supertest');
const bcrypt = require('bcryptjs');

// Mock DB models before requiring app
jest.mock('../src/models', () => {
  const mockUser = {
    id: 'test-user-uuid-1234',
    first_name: 'Maria',
    last_name: 'Santos',
    email: 'maria@example.com',
    role: 'customer',
    is_active: true,
    is_verified: false,
    comparePassword: jest.fn(),
    update: jest.fn().mockResolvedValue(true),
    toJSON: jest.fn().mockReturnValue({
      id: 'test-user-uuid-1234',
      first_name: 'Maria',
      last_name: 'Santos',
      email: 'maria@example.com',
      role: 'customer',
    }),
  };

  return {
    User: {
      findOne: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
    },
    sequelize: { authenticate: jest.fn(), sync: jest.fn() },
    _mockUser: mockUser,
  };
});

jest.mock('../src/services/emailService', () => ({
  sendVerificationEmail: jest.fn().mockResolvedValue(true),
  sendPasswordResetEmail: jest.fn().mockResolvedValue(true),
}));

const app = require('../src/app');
const { User, _mockUser } = require('../src/models');

describe('POST /api/auth/register', () => {
  const validPayload = {
    first_name: 'Maria',
    last_name: 'Santos',
    email: 'maria@example.com',
    password: 'Password@123',
    phone: '+639170000001',
  };

  beforeEach(() => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({ ..._mockUser });
  });

  test('creates account and returns token', async () => {
    const res = await request(app).post('/api/auth/register').send(validPayload);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
    expect(res.body.message).toMatch(/verify/i);
  });

  test('rejects duplicate email with 409', async () => {
    User.findOne.mockResolvedValue(_mockUser);
    const res = await request(app).post('/api/auth/register').send(validPayload);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  test('rejects missing required fields with 422', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'test@test.com' });
    expect(res.status).toBe(422);
  });

  test('rejects weak password with 422', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...validPayload, password: 'weak' });
    expect(res.status).toBe(422);
  });

  test('rejects invalid email format with 422', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...validPayload, email: 'not-an-email' });
    expect(res.status).toBe(422);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    _mockUser.comparePassword.mockResolvedValue(true);
    User.findOne.mockResolvedValue(_mockUser);
  });

  test('returns token on valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'maria@example.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
  });

  test('returns 401 when user not found', async () => {
    User.findOne.mockResolvedValue(null);
    const res = await request(app).post('/api/auth/login').send({
      email: 'ghost@example.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid/i);
  });

  test('returns 401 on wrong password', async () => {
    _mockUser.comparePassword.mockResolvedValue(false);
    const res = await request(app).post('/api/auth/login').send({
      email: 'maria@example.com',
      password: 'WrongPass@1',
    });
    expect(res.status).toBe(401);
  });

  test('returns 403 for deactivated account', async () => {
    User.findOne.mockResolvedValue({ ..._mockUser, is_active: false });
    const res = await request(app).post('/api/auth/login').send({
      email: 'maria@example.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/deactivated/i);
  });

  test('rejects invalid email format with 422', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'bad', password: 'pwd' });
    expect(res.status).toBe(422);
  });
});

describe('POST /api/auth/logout', () => {
  test('clears refresh token cookie and returns 200', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/logged out/i);
  });
});

describe('GET /api/auth/me', () => {
  let token;

  beforeEach(() => {
    const jwt = require('jsonwebtoken');
    token = jwt.sign(
      { id: _mockUser.id, email: _mockUser.email, role: _mockUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    User.findByPk.mockResolvedValue(_mockUser);
  });

  test('returns current user with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('user');
  });

  test('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/forgot-password', () => {
  test('returns 200 regardless of whether email exists (anti-enumeration)', async () => {
    User.findOne.mockResolvedValue(null);
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'anyone@test.com' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBeTruthy();
  });

  test('sends reset email when account exists', async () => {
    const emailService = require('../src/services/emailService');
    User.findOne.mockResolvedValue({ ..._mockUser, update: jest.fn().mockResolvedValue(true) });
    await request(app).post('/api/auth/forgot-password').send({ email: 'maria@example.com' });
    expect(emailService.sendPasswordResetEmail).toHaveBeenCalled();
  });

  test('rejects invalid email format', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'not-email' });
    expect(res.status).toBe(422);
  });
});
