'use strict';

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const { getDb } = require('../config/database');
const logger = require('../config/logger');
const { authenticate } = require('../middleware/auth');
const { auditLog } = require('../middleware/compliance');

const router = express.Router();

const LEGAL_VERSIONS = {
  privacy_policy: '1.0.0',
  user_agreement: '1.0.0',
  gdpr: '1.0.0',
  kvkk: '1.0.0',
  ccpa: '1.0.0',
};

const REQUIRED_AGREEMENTS = ['privacy_policy', 'user_agreement'];
if (process.env.GDPR_ENABLED === 'true') REQUIRED_AGREEMENTS.push('gdpr');
if (process.env.KVKK_ENABLED === 'true') REQUIRED_AGREEMENTS.push('kvkk');
if (process.env.CCPA_ENABLED === 'true') REQUIRED_AGREEMENTS.push('ccpa');

// GET /api/compliance/agreements
router.get('/agreements', (req, res) => {
  res.json({
    requiredAgreements: REQUIRED_AGREEMENTS,
    versions: LEGAL_VERSIONS,
    documents: {
      privacy_policy: '/api/compliance/documents/privacy_policy',
      user_agreement: '/api/compliance/documents/user_agreement',
      gdpr: '/api/compliance/documents/gdpr',
      kvkk: '/api/compliance/documents/kvkk',
      ccpa: '/api/compliance/documents/ccpa',
    },
  });
});

// GET /api/compliance/agreements/status
router.get('/agreements/status', authenticate, (req, res) => {
  try {
    const db = getDb();
    const signed = db.prepare(
      'SELECT agreement_type, version, signed_at FROM legal_agreements WHERE user_id = ?'
    ).all(req.user.id);

    const status = {};
    REQUIRED_AGREEMENTS.forEach((type) => {
      const agreement = signed.find((s) => s.agreement_type === type);
      status[type] = {
        signed: !!agreement,
        version: agreement ? agreement.version : null,
        signedAt: agreement ? agreement.signed_at : null,
        currentVersion: LEGAL_VERSIONS[type],
        upToDate: agreement ? agreement.version === LEGAL_VERSIONS[type] : false,
      };
    });

    const allSigned = REQUIRED_AGREEMENTS.every((type) => status[type].signed && status[type].upToDate);

    res.json({ status, allSigned, requiredAgreements: REQUIRED_AGREEMENTS });
  } catch (err) {
    logger.error('Get agreement status error:', err);
    res.status(500).json({ error: 'Failed to get agreement status' });
  }
});

// POST /api/compliance/agreements/sign
router.post('/agreements/sign',
  authenticate,
  auditLog('compliance.sign_agreement'),
  [body('agreementType').isIn(Object.keys(LEGAL_VERSIONS))],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getDb();
      const { agreementType } = req.body;
      const version = LEGAL_VERSIONS[agreementType];

      // Remove old agreement of same type if exists
      db.prepare(
        'DELETE FROM legal_agreements WHERE user_id = ? AND agreement_type = ?'
      ).run(req.user.id, agreementType);

      db.prepare(`
        INSERT INTO legal_agreements (id, user_id, agreement_type, version, ip_address, user_agent)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        req.user.id,
        agreementType,
        version,
        req.ip || req.connection.remoteAddress,
        req.headers['user-agent'] || ''
      );

      logger.info(`User ${req.user.email} signed ${agreementType} v${version}`);
      res.json({ message: `${agreementType} signed successfully`, version });
    } catch (err) {
      logger.error('Sign agreement error:', err);
      res.status(500).json({ error: 'Failed to sign agreement' });
    }
  }
);

// POST /api/compliance/agreements/sign-all
router.post('/agreements/sign-all', authenticate, auditLog('compliance.sign_all'), (req, res) => {
  try {
    const db = getDb();

    REQUIRED_AGREEMENTS.forEach((agreementType) => {
      const version = LEGAL_VERSIONS[agreementType];
      db.prepare(
        'DELETE FROM legal_agreements WHERE user_id = ? AND agreement_type = ?'
      ).run(req.user.id, agreementType);

      db.prepare(`
        INSERT INTO legal_agreements (id, user_id, agreement_type, version, ip_address, user_agent)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        req.user.id,
        agreementType,
        version,
        req.ip || req.connection.remoteAddress,
        req.headers['user-agent'] || ''
      );
    });

    logger.info(`User ${req.user.email} signed all required agreements`);
    res.json({ message: 'All required agreements signed', signedAgreements: REQUIRED_AGREEMENTS });
  } catch (err) {
    logger.error('Sign all agreements error:', err);
    res.status(500).json({ error: 'Failed to sign agreements' });
  }
});

// GET /api/compliance/documents/:type
router.get('/documents/:type', (req, res) => {
  const { type } = req.params;
  if (!LEGAL_VERSIONS[type]) {
    return res.status(404).json({ error: 'Document not found' });
  }
  res.json({
    type,
    version: LEGAL_VERSIONS[type],
    title: getDocumentTitle(type),
    url: `/docs/${type}.md`,
    lastUpdated: '2024-01-01',
  });
});

// GET /api/compliance/gdpr/export
router.get('/gdpr/export', authenticate, auditLog('compliance.gdpr_export'), (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare(
      'SELECT id, email, name, preferred_language, created_at, last_login FROM users WHERE id = ?'
    ).get(req.user.id);

    const conversations = db.prepare(
      'SELECT id, title, language, created_at FROM conversations WHERE user_id = ?'
    ).all(req.user.id);

    const agreements = db.prepare(
      'SELECT agreement_type, version, signed_at FROM legal_agreements WHERE user_id = ?'
    ).all(req.user.id);

    const avatarSettings = db.prepare(
      'SELECT * FROM avatar_settings WHERE user_id = ?'
    ).get(req.user.id);

    res.json({
      exportedAt: new Date().toISOString(),
      user,
      conversations,
      legalAgreements: agreements,
      avatarSettings,
    });
  } catch (err) {
    logger.error('GDPR export error:', err);
    res.status(500).json({ error: 'Failed to export data' });
  }
});

function getDocumentTitle(type) {
  const titles = {
    privacy_policy: 'Privacy Policy / Gizlilik Politikası',
    user_agreement: 'User Agreement / Kullanıcı Sözleşmesi',
    gdpr: 'GDPR - EU Data Protection Policy',
    kvkk: 'KVKK - Kişisel Verilerin Korunması',
    ccpa: 'CCPA - California Consumer Privacy Act',
  };
  return titles[type] || type;
}

module.exports = router;
