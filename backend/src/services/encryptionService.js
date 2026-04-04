'use strict';

const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const ENCODING = 'hex';

function getKey() {
  const key = process.env.ENCRYPTION_KEY || '';
  if (key.length < KEY_LENGTH) {
    const buf = Buffer.alloc(KEY_LENGTH, 0);
    Buffer.from(key, 'utf8').copy(buf);
    return buf;
  }
  return Buffer.from(key.slice(0, KEY_LENGTH), 'utf8');
}

function encrypt(plaintext) {
  if (!plaintext) return plaintext;
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString(ENCODING);
}

function decrypt(ciphertext) {
  if (!ciphertext) return ciphertext;
  try {
    const buf = Buffer.from(ciphertext, ENCODING);
    const iv = buf.slice(0, IV_LENGTH);
    const tag = buf.slice(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const encrypted = buf.slice(IV_LENGTH + TAG_LENGTH);
    const key = getKey();
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  } catch (_err) {
    return null;
  }
}

function hashData(data) {
  return crypto.createHash('sha256').update(String(data)).digest(ENCODING);
}

function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString(ENCODING);
}

module.exports = { encrypt, decrypt, hashData, generateSecureToken };
