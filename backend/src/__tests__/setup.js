'use strict';

// Set test environment variables before any module is loaded
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-32-chars-minimum!!';
process.env.JWT_EXPIRES_IN = '1h';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-chars-min!';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.ENCRYPTION_KEY = 'test-encrypt-key-32-chars-minmum';
process.env.ENCRYPTION_IV = 'test-iv-16-chars';
process.env.ANTHROPIC_API_KEY = 'test-dummy-api-key';
process.env.ADMIN_EMAIL = 'admin@test.apollo.app';
process.env.ADMIN_PASSWORD = 'Test@Admin2024!';
process.env.DATABASE_PATH = ':memory:';
process.env.ALLOWED_ORIGINS = 'http://localhost:8081';
process.env.RATE_LIMIT_WINDOW_MS = '900000';
process.env.RATE_LIMIT_MAX_REQUESTS = '1000';
