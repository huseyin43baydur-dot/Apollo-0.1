'use strict';

require('./setup');

const request = require('supertest');
const app = require('../server');

const TEST_USER = {
  email: 'testuser@apollo.app',
  password: 'TestPass@1234',
  name: 'Test Kullanıcı',
  language: 'tr',
};

let accessToken;
let refreshToken;

describe('POST /api/auth/register', () => {
  it('registers a new user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(TEST_USER);

    expect(res.status).toBe(201);
    expect(res.body.message).toMatch(/Registration successful/i);
    expect(typeof res.body.userId).toBe('string');
  });

  it('rejects duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(TEST_USER);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it('rejects missing required fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'incomplete@apollo.app' });

    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('rejects invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'TestPass@1234', name: 'Test' });

    expect(res.status).toBe(400);
  });

  it('rejects short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'new@apollo.app', password: 'short', name: 'Test' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('rejects login for unapproved user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password });

    // User must be approved first by admin
    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/pending admin approval/i);
  });

  it('rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_USER.email, password: 'WrongPass@1234' });

    expect([401, 403]).toContain(res.status);
  });

  it('rejects non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@apollo.app', password: 'TestPass@1234' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/Invalid credentials/i);
  });

  it('rejects invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bad-email', password: 'TestPass@1234' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login (admin)', () => {
  it('allows admin to log in', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });

    expect(res.status).toBe(200);
    expect(typeof res.body.accessToken).toBe('string');
    expect(typeof res.body.refreshToken).toBe('string');
    expect(res.body.user.role).toBe('admin');

    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
  });
});

describe('POST /api/auth/refresh', () => {
  it('issues new access token using a valid refresh token', async () => {
    // Ensure we have tokens from the admin login test
    if (!refreshToken) {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
      refreshToken = loginRes.body.refreshToken;
    }

    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken });

    expect(res.status).toBe(200);
    expect(typeof res.body.accessToken).toBe('string');
  });

  it('rejects an invalid refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: 'invalid-token-that-does-not-exist' });

    expect(res.status).toBe(401);
  });

  it('rejects missing refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({});

    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('logs out successfully with a valid token', async () => {
    if (!accessToken) {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
      accessToken = loginRes.body.accessToken;
      refreshToken = loginRes.body.refreshToken;
    }

    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ refreshToken });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/logged out/i);
  });

  it('returns 401 without auth header', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .send({});

    expect(res.status).toBe(401);
  });
});
