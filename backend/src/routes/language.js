'use strict';

const express = require('express');
const { claudeService } = require('../services/claudeService');
const { SUPPORTED_LANGUAGES } = require('../services/claudeService');

const router = express.Router();

// GET /api/language/supported
router.get('/supported', (req, res) => {
  const languages = Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => ({
    code,
    name,
    nativeName: getNativeName(code),
    flag: getFlag(code),
    rtl: isRTL(code),
  }));

  res.json({ languages, total: languages.length });
});

function getNativeName(code) {
  const nativeNames = {
    tr: 'Türkçe',
    en: 'English',
    ar: 'العربية',
    de: 'Deutsch',
    fr: 'Français',
    es: 'Español',
    it: 'Italiano',
    ja: '日本語',
    zh: '中文',
    ko: '한국어',
    ru: 'Русский',
    pt: 'Português',
    hi: 'हिन्दी',
    vi: 'Tiếng Việt',
    th: 'ภาษาไทย',
    pl: 'Polski',
    nl: 'Nederlands',
    sv: 'Svenska',
    no: 'Norsk',
    da: 'Dansk',
    el: 'Ελληνικά',
  };
  return nativeNames[code] || code;
}

function isRTL(code) {
  return ['ar', 'he', 'fa', 'ur'].includes(code);
}

function getFlag(code) {
  const flags = {
    tr: '🇹🇷',
    en: '🇺🇸',
    ar: '🇸🇦',
    de: '🇩🇪',
    fr: '🇫🇷',
    es: '🇪🇸',
    it: '🇮🇹',
    ja: '🇯🇵',
    zh: '🇨🇳',
    ko: '🇰🇷',
    ru: '🇷🇺',
    pt: '🇧🇷',
    hi: '🇮🇳',
    vi: '🇻🇳',
    th: '🇹🇭',
    pl: '🇵🇱',
    nl: '🇳🇱',
    sv: '🇸🇪',
    no: '🇳🇴',
    da: '🇩🇰',
    el: '🇬🇷',
  };
  return flags[code] || '🌐';
}

module.exports = router;
