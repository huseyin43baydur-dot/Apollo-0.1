'use strict';

require('./setup');

const request = require('supertest');
const app = require('../server');

let adminToken;

async function getAdminToken() {
  if (adminToken) return adminToken;
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
  adminToken = res.body.accessToken;
  return adminToken;
}

describe('GET /api/admin/dashboard', () => {
  it('returns stats for admin user', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.stats).toBeDefined();
    expect(typeof res.body.stats.users).toBe('number');
    expect(typeof res.body.stats.conversations).toBe('number');
    expect(Array.isArray(res.body.recentUsers)).toBe(true);
    expect(Array.isArray(res.body.recentLogs)).toBe(true);
  });

  it('returns 401 without auth header', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/admin/users', () => {
  it('returns user list for admin', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
    // Admin user should be in the list
    const admin = res.body.users.find((u) => u.role === 'admin');
    expect(admin).toBeDefined();
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });
});

describe('PATCH /api/admin/users/:id/approve', () => {
  let testUserId;

  beforeAll(async () => {
    // Register a user so we can approve them
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'toapprove@apollo.app',
        password: 'TestPass@1234',
        name: 'Onay Bekleyen',
      });
    testUserId = regRes.body.userId;
  });

  it('approves a pending user', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post(`/api/admin/users/${testUserId}/approve`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/approved/i);
  });

  it('returns 404 for non-existent user', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/admin/users/non-existent-id-xyz/approve')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
