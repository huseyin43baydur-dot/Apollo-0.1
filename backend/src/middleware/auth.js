'use strict';

const jwt = require('jsonwebtoken');
const { getDb } = require('../config/database');
const logger = require('../config/logger');

function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const db = getDb();
    const user = db.prepare(
      'SELECT id, email, name, role, is_active, is_approved, preferred_language FROM users WHERE id = ?'
    ).get(decoded.userId);

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    if (!user.is_approved) {
      return res.status(403).json({ error: 'Account pending admin approval' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    logger.error('Auth middleware error:', err);
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const db = getDb();
      const user = db.prepare(
        'SELECT id, email, name, role, is_active, is_approved FROM users WHERE id = ?'
      ).get(decoded.userId);
      if (user && user.is_active) {
        req.user = user;
      }
    }
  } catch (_err) {
    // Optional auth - ignore errors
  }
  next();
}

module.exports = { authenticate, requireAdmin, optionalAuth };
