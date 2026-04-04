'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');

const { getDb } = require('../config/database');
const logger = require('../config/logger');
const { authenticate } = require('../middleware/auth');
const { auditLog } = require('../middleware/compliance');

const router = express.Router();

// GET /api/users/me
router.get('/me', authenticate, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare(`
      SELECT id, email, name, role, preferred_language, is_active, two_factor_enabled, created_at, last_login
      FROM users WHERE id = ?
    `).get(req.user.id);

    const avatarSettings = db.prepare(
      'SELECT * FROM avatar_settings WHERE user_id = ?'
    ).get(req.user.id);

    const agreementCount = db.prepare(
      'SELECT COUNT(*) as count FROM legal_agreements WHERE user_id = ?'
    ).get(req.user.id);

    res.json({
      user: {
        ...user,
        twoFactorEnabled: !!user.two_factor_enabled,
      },
      avatarSettings,
      legalAgreementsSigned: agreementCount.count,
    });
  } catch (err) {
    logger.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

// PATCH /api/users/me
router.patch('/me', authenticate, [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('preferredLanguage').optional().isIn(['tr', 'en', 'ar', 'de', 'fr', 'es', 'it', 'ja', 'zh', 'ko', 'ru', 'pt', 'hi', 'vi', 'th', 'pl', 'nl', 'sv', 'no', 'da', 'el']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const db = getDb();
    const { name, preferredLanguage } = req.body;
    const updates = [];
    const values = [];

    if (name) { updates.push('name = ?'); values.push(name); }
    if (preferredLanguage) { updates.push('preferred_language = ?'); values.push(preferredLanguage); }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updates.push("updated_at = datetime('now')");
    values.push(req.user.id);

    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    logger.error('Update user error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// POST /api/users/me/change-password
router.post('/me/change-password', authenticate, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const db = getDb();
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
    const valid = await bcrypt.compare(req.body.currentPassword, user.password_hash);

    if (!valid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const newHash = await bcrypt.hash(req.body.newPassword, 12);
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?")
      .run(newHash, req.user.id);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    logger.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// GET /api/users/me/permissions
router.get('/me/permissions', authenticate, (req, res) => {
  const permissions = {
    camera: true,
    microphone: true,
    contacts: req.user.role === 'admin',
    calendar: true,
    gallery: true,
    files: true,
    systemSettings: req.user.role === 'admin',
    notifications: true,
    location: false,
    biometrics: true,
  };
  res.json({ permissions });
});

// POST /api/users/me/delete-request
router.post('/me/delete-request', authenticate, auditLog('user.delete_request'), async (req, res) => {
  try {
    const { v4: uuidv4 } = require('uuid');
    const db = getDb();

    const existing = db.prepare(
      "SELECT id FROM data_deletion_requests WHERE user_id = ? AND status = 'pending'"
    ).get(req.user.id);

    if (existing) {
      return res.status(409).json({ error: 'A deletion request is already pending' });
    }

    db.prepare(`
      INSERT INTO data_deletion_requests (id, user_id, reason)
      VALUES (?, ?, ?)
    `).run(uuidv4(), req.user.id, req.body.reason || '');

    res.json({ message: 'Data deletion request submitted. Will be processed within 30 days.' });
  } catch (err) {
    logger.error('Delete request error:', err);
    res.status(500).json({ error: 'Failed to submit deletion request' });
  }
});

module.exports = router;
