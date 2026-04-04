'use strict';

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const { getDb } = require('../config/database');
const logger = require('../config/logger');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { auditLog } = require('../middleware/compliance');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate, requireAdmin);

// GET /api/admin/dashboard
router.get('/dashboard', (req, res) => {
  try {
    const db = getDb();

    const stats = {
      users: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
      activeUsers: db.prepare('SELECT COUNT(*) as count FROM users WHERE is_active = 1').get().count,
      pendingApproval: db.prepare('SELECT COUNT(*) as count FROM users WHERE is_approved = 0').get().count,
      conversations: db.prepare('SELECT COUNT(*) as count FROM conversations').get().count,
      messages: db.prepare('SELECT COUNT(*) as count FROM messages').get().count,
      deletionRequests: db.prepare("SELECT COUNT(*) as count FROM data_deletion_requests WHERE status = 'pending'").get().count,
    };

    const recentUsers = db.prepare(`
      SELECT id, email, name, role, is_active, is_approved, created_at, last_login
      FROM users ORDER BY created_at DESC LIMIT 10
    `).all();

    const recentLogs = db.prepare(`
      SELECT al.*, u.email FROM access_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC LIMIT 20
    `).all();

    res.json({ stats, recentUsers, recentLogs });
  } catch (err) {
    logger.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

// GET /api/admin/users
router.get('/users', (req, res) => {
  try {
    const db = getDb();
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const users = db.prepare(`
      SELECT id, email, name, role, is_active, is_approved, preferred_language,
             two_factor_enabled, created_at, last_login
      FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).all(limit, offset);

    const total = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

    res.json({ users, total, page, limit });
  } catch (err) {
    logger.error('Admin get users error:', err);
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// POST /api/admin/users/:id/approve
router.post('/users/:id/approve', auditLog('admin.approve_user'), (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('UPDATE users SET is_approved = 1 WHERE id = ?').run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    logger.info(`Admin ${req.user.email} approved user ${req.params.id}`);
    res.json({ message: 'User approved successfully' });
  } catch (err) {
    logger.error('Admin approve user error:', err);
    res.status(500).json({ error: 'Failed to approve user' });
  }
});

// POST /api/admin/users/:id/suspend
router.post('/users/:id/suspend', auditLog('admin.suspend_user'), (req, res) => {
  try {
    const db = getDb();
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot suspend yourself' });
    }
    const result = db.prepare('UPDATE users SET is_active = 0 WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    logger.info(`Admin ${req.user.email} suspended user ${req.params.id}`);
    res.json({ message: 'User suspended successfully' });
  } catch (err) {
    logger.error('Admin suspend user error:', err);
    res.status(500).json({ error: 'Failed to suspend user' });
  }
});

// POST /api/admin/users/:id/activate
router.post('/users/:id/activate', auditLog('admin.activate_user'), (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('UPDATE users SET is_active = 1 WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User activated successfully' });
  } catch (err) {
    logger.error('Admin activate user error:', err);
    res.status(500).json({ error: 'Failed to activate user' });
  }
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', auditLog('admin.change_role'), [
  body('role').isIn(['user', 'admin']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const db = getDb();
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(req.body.role, req.params.id);
    res.json({ message: 'User role updated' });
  } catch (err) {
    logger.error('Change role error:', err);
    res.status(500).json({ error: 'Failed to change role' });
  }
});

// GET /api/admin/logs
router.get('/logs', (req, res) => {
  try {
    const db = getDb();
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);
    const offset = (page - 1) * limit;

    const logs = db.prepare(`
      SELECT al.*, u.email FROM access_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC LIMIT ? OFFSET ?
    `).all(limit, offset);

    const total = db.prepare('SELECT COUNT(*) as count FROM access_logs').get().count;
    res.json({ logs, total, page, limit });
  } catch (err) {
    logger.error('Get logs error:', err);
    res.status(500).json({ error: 'Failed to get logs' });
  }
});

// GET /api/admin/deletion-requests
router.get('/deletion-requests', (req, res) => {
  try {
    const db = getDb();
    const requests = db.prepare(`
      SELECT dr.*, u.email, u.name FROM data_deletion_requests dr
      JOIN users u ON dr.user_id = u.id
      WHERE dr.status = 'pending'
      ORDER BY dr.created_at ASC
    `).all();
    res.json({ requests });
  } catch (err) {
    logger.error('Get deletion requests error:', err);
    res.status(500).json({ error: 'Failed to get deletion requests' });
  }
});

// POST /api/admin/deletion-requests/:id/process
router.post('/deletion-requests/:id/process', auditLog('admin.process_deletion'), (req, res) => {
  try {
    const db = getDb();
    const request = db.prepare(
      'SELECT * FROM data_deletion_requests WHERE id = ?'
    ).get(req.params.id);

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Delete user data (soft delete - just deactivate and clear PII)
    db.prepare(`
      UPDATE users SET 
        is_active = 0,
        email = 'deleted_' || id || '@deleted.apollo',
        name = 'Deleted User',
        password_hash = '',
        updated_at = datetime('now')
      WHERE id = ?
    `).run(request.user_id);

    db.prepare('DELETE FROM conversations WHERE user_id = ?').run(request.user_id);
    db.prepare('DELETE FROM avatar_settings WHERE user_id = ?').run(request.user_id);

    db.prepare(`
      UPDATE data_deletion_requests SET status = 'processed', processed_at = datetime('now')
      WHERE id = ?
    `).run(req.params.id);

    logger.info(`Admin ${req.user.email} processed deletion request for user ${request.user_id}`);
    res.json({ message: 'Deletion request processed. User data removed.' });
  } catch (err) {
    logger.error('Process deletion error:', err);
    res.status(500).json({ error: 'Failed to process deletion request' });
  }
});

module.exports = router;
