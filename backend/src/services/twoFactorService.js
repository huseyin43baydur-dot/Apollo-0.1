'use strict';

const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

function generateSecret(userEmail) {
  const issuer = process.env.TOTP_ISSUER || 'Apollo-0.1';
  const secret = speakeasy.generateSecret({
    name: `${issuer}:${userEmail}`,
    issuer,
    length: 20,
  });
  return {
    base32: secret.base32,
    otpauthUrl: secret.otpauth_url,
  };
}

async function generateQRCode(otpauthUrl) {
  return QRCode.toDataURL(otpauthUrl);
}

function verifyToken(secret, token) {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 2,
  });
}

module.exports = { generateSecret, generateQRCode, verifyToken };
