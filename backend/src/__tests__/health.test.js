'use strict';

require('./setup');

const request = require('supertest');
const app = require('../server');

describe('GET /health', () => {
  it('returns status ok and version', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.name).toBe('Apollo-0.1');
    expect(res.body.version).toBe('0.1.0');
    expect(typeof res.body.timestamp).toBe('string');
  });

  it('returns 404 for unknown endpoints', async () => {
    const res = await request(app).get('/api/unknown-endpoint-xyz');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Endpoint not found');
  });
});
