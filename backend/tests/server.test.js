process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';
process.env.ANTHROPIC_API_KEY = 'test_key';
process.env.DB_PATH = ':memory:';

const request = require('supertest');
const app = require('../server');
const { closeDatabase } = require('../config/database');

beforeAll(async () => {
  await app.ready;
});

describe('Health Check', () => {
  it('GET /health should return status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.name).toBe('Apollo Backend');
  });
});

describe('Auth Routes', () => {
  const testUser = {
    name: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'password123',
  };
  let authToken;

  it('POST /api/auth/register - should register a new user', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.email).toBe(testUser.email);
    authToken = res.body.token;
  });

  it('POST /api/auth/register - should reject duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.status).toBe(409);
  });

  it('POST /api/auth/register - should reject missing fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'x@x.com' });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login - should login with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    authToken = res.body.token;
  });

  it('POST /api/auth/login - should reject wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/profile - should return profile with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(testUser.email);
  });

  it('GET /api/auth/profile - should reject without token', async () => {
    const res = await request(app).get('/api/auth/profile');
    expect(res.status).toBe(401);
  });
});

describe('User Routes', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'User Test',
      email: `usertest_${Date.now()}@example.com`,
      password: 'password123',
    });
    authToken = res.body.token;
    userId = res.body.user.id;
  });

  it('PUT /api/user/avatar - should update avatar', async () => {
    const res = await request(app)
      .put('/api/user/avatar')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ avatar: { id: 'robot_blue', emoji: '🤖', name: 'Mavi Robot' } });
    expect(res.status).toBe(200);
  });

  it('PUT /api/user/age - should update age', async () => {
    const res = await request(app)
      .put('/api/user/age')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ age: 25 });
    expect(res.status).toBe(200);
  });

  it('PUT /api/user/age - should reject invalid age', async () => {
    const res = await request(app)
      .put('/api/user/age')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ age: 200 });
    expect(res.status).toBe(400);
  });
});

describe('404 Handler', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
  });
});

afterAll(async () => {
  await closeDatabase();
});
