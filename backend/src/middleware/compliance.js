'use strict';

const { getDb } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

function auditLog(action, resource = null) {
  return (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = function (data) {
      try {
        const db = getDb();
        db.prepare(`
          INSERT INTO access_logs (id, user_id, action, resource, ip_address, user_agent, status, details)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          uuidv4(),
          req.user ? req.user.id : null,
          action,
          resource || req.path,
          req.ip || req.connection.remoteAddress,
          req.headers['user-agent'] || '',
          res.statusCode < 400 ? 'success' : 'failure',
          JSON.stringify({ method: req.method, status: res.statusCode })
        );
      } catch (_err) {
        // Don't fail the request if audit logging fails
      }
      return originalJson(data);
    };
    next();
  };
}

function complianceHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

module.exports = { auditLog, complianceHeaders };
