'use strict';

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');

const { getDb } = require('../config/database');
const logger = require('../config/logger');
const { authenticate } = require('../middleware/auth');
const { auditLog } = require('../middleware/compliance');
const claudeService = require('../services/claudeService');
const encryptionService = require('../services/encryptionService');

const router = express.Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { error: 'Too many chat requests' },
});

// GET /api/chat/conversations
router.get('/conversations', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const conversations = db.prepare(`
      SELECT c.id, c.title, c.language, c.created_at, c.updated_at,
        (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) as message_count
      FROM conversations c
      WHERE c.user_id = ?
      ORDER BY c.updated_at DESC
      LIMIT 100
    `).all(req.user.id);

    res.json({ conversations });
  } catch (err) {
    logger.error('Get conversations error:', err);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
});

// POST /api/chat/conversations
router.post('/conversations', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const { title, language } = req.body;
    const conversationId = uuidv4();

    db.prepare(`
      INSERT INTO conversations (id, user_id, title, language)
      VALUES (?, ?, ?, ?)
    `).run(conversationId, req.user.id, title || 'New Conversation', language || req.user.preferred_language || 'tr');

    res.status(201).json({ conversationId, message: 'Conversation created' });
  } catch (err) {
    logger.error('Create conversation error:', err);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

// GET /api/chat/conversations/:id/messages
router.get('/conversations/:id/messages', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const conversation = db.prepare(
      'SELECT * FROM conversations WHERE id = ? AND user_id = ?'
    ).get(req.params.id, req.user.id);

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const messages = db.prepare(
      'SELECT id, role, content, language, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
    ).all(req.params.id);

    const decryptedMessages = messages.map((m) => ({
      ...m,
      content: encryptionService.decrypt(m.content) || m.content,
    }));

    res.json({ conversation, messages: decryptedMessages });
  } catch (err) {
    logger.error('Get messages error:', err);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

// POST /api/chat/conversations/:id/messages
router.post('/conversations/:id/messages',
  authenticate,
  chatLimiter,
  auditLog('chat.message'),
  [body('message').notEmpty().isLength({ max: 32000 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getDb();
      const conversation = db.prepare(
        'SELECT * FROM conversations WHERE id = ? AND user_id = ?'
      ).get(req.params.id, req.user.id);

      if (!conversation) {
        return res.status(404).json({ error: 'Conversation not found' });
      }

      const { message, language } = req.body;
      const lang = language || conversation.language || 'tr';

      // Save user message (encrypted)
      const userMsgId = uuidv4();
      db.prepare(`
        INSERT INTO messages (id, conversation_id, role, content, language)
        VALUES (?, ?, 'user', ?, ?)
      `).run(userMsgId, req.params.id, encryptionService.encrypt(message), lang);

      // Get conversation history for context (last 20 messages)
      const history = db.prepare(`
        SELECT role, content FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at ASC
        LIMIT 40
      `).all(req.params.id);

      const contextMessages = history.map((m) => ({
        role: m.role,
        content: encryptionService.decrypt(m.content) || m.content,
      }));

      // Send to Claude
      const aiResponse = await claudeService.sendMessage(contextMessages, lang);

      // Save assistant message (encrypted)
      const assistantMsgId = uuidv4();
      db.prepare(`
        INSERT INTO messages (id, conversation_id, role, content, language)
        VALUES (?, ?, 'assistant', ?, ?)
      `).run(assistantMsgId, req.params.id, encryptionService.encrypt(aiResponse.content), lang);

      // Update conversation timestamp and auto-title
      if (!conversation.title || conversation.title === 'New Conversation') {
        const autoTitle = message.slice(0, 50) + (message.length > 50 ? '...' : '');
        db.prepare("UPDATE conversations SET title = ?, updated_at = datetime('now') WHERE id = ?")
          .run(autoTitle, req.params.id);
      } else {
        db.prepare("UPDATE conversations SET updated_at = datetime('now') WHERE id = ?")
          .run(req.params.id);
      }

      res.json({
        userMessage: {
          id: userMsgId,
          role: 'user',
          content: message,
          language: lang,
        },
        assistantMessage: {
          id: assistantMsgId,
          role: 'assistant',
          content: aiResponse.content,
          language: lang,
        },
        usage: aiResponse.usage,
      });
    } catch (err) {
      logger.error('Chat message error:', err);
      res.status(500).json({ error: 'Failed to send message' });
    }
  }
);

// DELETE /api/chat/conversations/:id
router.delete('/conversations/:id', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare(
      'DELETE FROM conversations WHERE id = ? AND user_id = ?'
    ).run(req.params.id, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json({ message: 'Conversation deleted' });
  } catch (err) {
    logger.error('Delete conversation error:', err);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

// POST /api/chat/translate
router.post('/translate', authenticate, [
  body('text').notEmpty().isLength({ max: 10000 }),
  body('targetLanguage').isIn(Object.keys(claudeService.SUPPORTED_LANGUAGES)),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { text, targetLanguage, sourceLanguage } = req.body;
    const translated = await claudeService.translateText(text, targetLanguage, sourceLanguage);
    res.json({ translated, targetLanguage, sourceLanguage: sourceLanguage || 'auto' });
  } catch (err) {
    logger.error('Translation error:', err);
    res.status(500).json({ error: 'Translation failed' });
  }
});

// POST /api/chat/detect-language
router.post('/detect-language', authenticate, [
  body('text').notEmpty().isLength({ max: 1000 }),
], async (req, res) => {
  try {
    const detected = await claudeService.detectLanguage(req.body.text);
    res.json({ language: detected });
  } catch (err) {
    logger.error('Language detection error:', err);
    res.status(500).json({ error: 'Language detection failed' });
  }
});

module.exports = router;
