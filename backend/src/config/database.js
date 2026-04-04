'use strict';

// Use Node.js built-in SQLite (available from Node.js v22.5+)
// Falls back to better-sqlite3 if available
let Database;
try {
  const { DatabaseSync } = require('node:sqlite');
  Database = DatabaseSync;
} catch (_e) {
  Database = require('better-sqlite3');
}

const path = require('path');
const logger = require('./logger');

let db;

function initialize() {
  const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../apollo.db');
  db = new Database(dbPath);

  // Enable WAL mode for better performance
  try {
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  } catch (_e) {
    // Built-in Node.js sqlite may have slightly different pragma syntax
    db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  }

  createTables();
  createAdminUser();

  logger.info('Database initialized at: ' + dbPath);
  return db;
}

function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      preferred_language TEXT DEFAULT 'tr',
      is_active INTEGER DEFAULT 1,
      is_approved INTEGER DEFAULT 0,
      two_factor_enabled INTEGER DEFAULT 0,
      two_factor_secret TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      last_login TEXT
    );

    CREATE TABLE IF NOT EXISTS legal_agreements (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      agreement_type TEXT NOT NULL,
      version TEXT NOT NULL,
      signed_at TEXT DEFAULT (datetime('now')),
      ip_address TEXT,
      user_agent TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT,
      language TEXT DEFAULT 'tr',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      language TEXT DEFAULT 'tr',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS avatar_settings (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      avatar_type TEXT DEFAULT 'default',
      skin_color TEXT DEFAULT '#F5CBA7',
      hair_color TEXT DEFAULT '#2C3E50',
      eye_color TEXT DEFAULT '#2980B9',
      clothing_color TEXT DEFAULT '#3498DB',
      animation_speed REAL DEFAULT 1.0,
      lip_sync_enabled INTEGER DEFAULT 1,
      face_tracking_enabled INTEGER DEFAULT 1,
      learning_enabled INTEGER DEFAULT 1,
      gesture_intensity REAL DEFAULT 1.0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS avatar_interactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      interaction_type TEXT NOT NULL,
      data TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS access_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      resource TEXT,
      ip_address TEXT,
      user_agent TEXT,
      status TEXT DEFAULT 'success',
      details TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS data_deletion_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      processed_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);
    CREATE INDEX IF NOT EXISTS idx_access_logs_user ON access_logs(user_id);
    CREATE INDEX IF NOT EXISTS idx_access_logs_created ON access_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_legal_agreements_user ON legal_agreements(user_id);
  `);
}

function createAdminUser() {
  const bcrypt = require('bcryptjs');
  const { v4: uuidv4 } = require('uuid');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@apollo.app';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);

  if (!existing) {
    const adminPassword = process.env.ADMIN_PASSWORD || 'Apollo@Admin2024!';
    const hash = bcrypt.hashSync(adminPassword, 12);
    db.prepare(`
      INSERT INTO users (id, email, password_hash, name, role, is_active, is_approved)
      VALUES (?, ?, ?, ?, 'admin', 1, 1)
    `).run(uuidv4(), adminEmail, hash, 'System Administrator');
    logger.info('Default admin user created: ' + adminEmail);
  }
}

function getDb() {
  if (!db) throw new Error('Database not initialized');
  return db;
}

module.exports = { initialize, getDb };
