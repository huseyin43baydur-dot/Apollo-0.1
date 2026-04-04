'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');

const { getDb } = require('../config/database');
const logger = require('../config/logger');
const { authenticate } = require('../middleware/auth');
const { auditLog } = require('../middleware/compliance');
const twoFactorService = require('../services/twoFactorService');
const encryptionService = require('../services/encryptionService');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many authentication attempts' },
});

// POST /api/auth/register
router.post('/register',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('language').optional().isIn(['tr', 'en', 'ar', 'de', 'fr', 'es', 'it', 'ja', 'zh', 'ko', 'ru', 'pt', 'hi', 'vi', 'th', 'pl', 'nl', 'sv', 'no', 'da', 'el']),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getDb();
      const { email, password, name, language = 'tr' } = req.body;

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return res.status(409).json({ error: 'Email already registered' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const userId = uuidv4();

      db.prepare(`
        INSERT INTO users (id, email, password_hash, name, preferred_language)
        VALUES (?, ?, ?, ?, ?)
      `).run(userId, email, passwordHash, name, language);

      // Create default avatar settings
      db.prepare(`
        INSERT INTO avatar_settings (id, user_id) VALUES (?, ?)
      `).run(uuidv4(), userId);

      logger.info(`New user registered: ${email}`);
      res.status(201).json({
        message: 'Registration successful. Awaiting admin approval.',
        userId,
      });
    } catch (err) {
      logger.error('Registration error:', err);
      res.status(500).json({ error: 'Registration failed' });
    }
  }
);

// POST /api/auth/login
router.post('/login',
  authLimiter,
  auditLog('user.login'),
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getDb();
      const { email, password, totpToken } = req.body;

      const user = db.prepare(
        'SELECT * FROM users WHERE email = ? AND is_active = 1'
      ).get(email);

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const passwordValid = await bcrypt.compare(password, user.password_hash);
      if (!passwordValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      if (!user.is_approved) {
        return res.status(403).json({ error: 'Account pending admin approval' });
      }

      // 2FA check
      if (user.two_factor_enabled) {
        if (!totpToken) {
          return res.status(200).json({ requiresTwoFactor: true });
        }
        const valid = twoFactorService.verifyToken(user.two_factor_secret, totpToken);
        if (!valid) {
          return res.status(401).json({ error: 'Invalid 2FA token' });
        }
      }

      const accessToken = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      const refreshToken = encryptionService.generateSecureToken(32);
      const refreshTokenHash = encryptionService.hashData(refreshToken);
      const refreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      db.prepare(`
        INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at)
        VALUES (?, ?, ?, ?)
      `).run(uuidv4(), user.id, refreshTokenHash, refreshExpiry);

      db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(user.id);

      res.json({
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          preferredLanguage: user.preferred_language,
          twoFactorEnabled: !!user.two_factor_enabled,
        },
      });
    } catch (err) {
      logger.error('Login error:', err);
      res.status(500).json({ error: 'Login failed' });
    }
  }
);

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const db = getDb();
    const tokenHash = encryptionService.hashData(refreshToken);
    const stored = db.prepare(
      "SELECT * FROM refresh_tokens WHERE token_hash = ? AND expires_at > datetime('now')"
    ).get(tokenHash);

    if (!stored) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ? AND is_active = 1').get(stored.user_id);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ accessToken });
  } catch (err) {
    logger.error('Token refresh error:', err);
    res.status(500).json({ error: 'Token refresh failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      const db = getDb();
      const tokenHash = encryptionService.hashData(refreshToken);
      db.prepare('DELETE FROM refresh_tokens WHERE token_hash = ?').run(tokenHash);
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    logger.error('Logout error:', err);
    res.status(500).json({ error: 'Logout failed' });
  }
});

// POST /api/auth/2fa/setup
router.post('/2fa/setup', authenticate, async (req, res) => {
  try {
    const secret = twoFactorService.generateSecret(req.user.email);
    const qrCode = await twoFactorService.generateQRCode(secret.otpauthUrl);

    // Store secret temporarily (not enabled until verified)
    const db = getDb();
    db.prepare('UPDATE users SET two_factor_secret = ? WHERE id = ?')
      .run(secret.base32, req.user.id);

    res.json({
      secret: secret.base32,
      qrCode,
      message: 'Scan QR code with your authenticator app, then verify',
    });
  } catch (err) {
    logger.error('2FA setup error:', err);
    res.status(500).json({ error: '2FA setup failed' });
  }
});

// POST /api/auth/2fa/verify
router.post('/2fa/verify', authenticate, async (req, res) => {
  try {
    const { token } = req.body;
    const db = getDb();
    const user = db.prepare('SELECT two_factor_secret FROM users WHERE id = ?').get(req.user.id);

    if (!user || !user.two_factor_secret) {
      return res.status(400).json({ error: '2FA not set up yet' });
    }

    const valid = twoFactorService.verifyToken(user.two_factor_secret, token);
    if (!valid) {
      return res.status(400).json({ error: 'Invalid token' });
    }

    db.prepare('UPDATE users SET two_factor_enabled = 1 WHERE id = ?').run(req.user.id);
    res.json({ message: '2FA enabled successfully' });
  } catch (err) {
    logger.error('2FA verify error:', err);
    res.status(500).json({ error: '2FA verification failed' });
  }
});

// POST /api/auth/2fa/disable
router.post('/2fa/disable', authenticate, async (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE users SET two_factor_enabled = 0, two_factor_secret = NULL WHERE id = ?')
      .run(req.user.id);
    res.json({ message: '2FA disabled successfully' });
  } catch (err) {
    logger.error('2FA disable error:', err);
    res.status(500).json({ error: '2FA disable failed' });
  }
});

module.exports = router;
