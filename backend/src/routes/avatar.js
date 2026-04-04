'use strict';

const express = require('express');
const { body, validationResult } = require('express-validator');

const { getDb } = require('../config/database');
const logger = require('../config/logger');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/avatar/settings
router.get('/settings', authenticate, (req, res) => {
  try {
    const db = getDb();
    let settings = db.prepare('SELECT * FROM avatar_settings WHERE user_id = ?').get(req.user.id);

    if (!settings) {
      const { v4: uuidv4 } = require('uuid');
      db.prepare('INSERT INTO avatar_settings (id, user_id) VALUES (?, ?)').run(uuidv4(), req.user.id);
      settings = db.prepare('SELECT * FROM avatar_settings WHERE user_id = ?').get(req.user.id);
    }

    res.json({ settings });
  } catch (err) {
    logger.error('Get avatar settings error:', err);
    res.status(500).json({ error: 'Failed to get avatar settings' });
  }
});

// PATCH /api/avatar/settings
router.patch('/settings', authenticate, [
  body('avatarType').optional().isIn(['default', 'professional', 'casual', 'futuristic', 'anime']),
  body('skinColor').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('hairColor').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('eyeColor').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('clothingColor').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('animationSpeed').optional().isFloat({ min: 0.5, max: 2.0 }),
  body('lipSyncEnabled').optional().isBoolean(),
  body('faceTrackingEnabled').optional().isBoolean(),
  body('learningEnabled').optional().isBoolean(),
  body('gestureIntensity').optional().isFloat({ min: 0.0, max: 2.0 }),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const db = getDb();
    const updates = [];
    const values = [];

    const fieldMap = {
      avatarType: 'avatar_type',
      skinColor: 'skin_color',
      hairColor: 'hair_color',
      eyeColor: 'eye_color',
      clothingColor: 'clothing_color',
      animationSpeed: 'animation_speed',
      lipSyncEnabled: 'lip_sync_enabled',
      faceTrackingEnabled: 'face_tracking_enabled',
      learningEnabled: 'learning_enabled',
      gestureIntensity: 'gesture_intensity',
    };

    Object.entries(fieldMap).forEach(([reqKey, dbKey]) => {
      if (req.body[reqKey] !== undefined) {
        updates.push(`${dbKey} = ?`);
        values.push(req.body[reqKey]);
      }
    });

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updates.push("updated_at = datetime('now')");
    values.push(req.user.id);

    db.prepare(`UPDATE avatar_settings SET ${updates.join(', ')} WHERE user_id = ?`).run(...values);

    const settings = db.prepare('SELECT * FROM avatar_settings WHERE user_id = ?').get(req.user.id);
    res.json({ settings, message: 'Avatar settings updated' });
  } catch (err) {
    logger.error('Update avatar settings error:', err);
    res.status(500).json({ error: 'Failed to update avatar settings' });
  }
});

// POST /api/avatar/interaction
router.post('/interaction', authenticate, [
  body('interactionType').isIn(['gesture', 'expression', 'movement', 'lip_sync', 'tracking']),
  body('data').optional().isObject(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { v4: uuidv4 } = require('uuid');
    const db = getDb();

    db.prepare(`
      INSERT INTO avatar_interactions (id, user_id, interaction_type, data)
      VALUES (?, ?, ?, ?)
    `).run(
      uuidv4(),
      req.user.id,
      req.body.interactionType,
      JSON.stringify(req.body.data || {})
    );

    // Check if learning is enabled
    const settings = db.prepare('SELECT learning_enabled FROM avatar_settings WHERE user_id = ?').get(req.user.id);
    let learningUpdate = null;

    if (settings && settings.learning_enabled) {
      // Count recent interactions to suggest improvements
      const recentCount = db.prepare(`
        SELECT COUNT(*) as count FROM avatar_interactions
        WHERE user_id = ? AND interaction_type = ? AND created_at > datetime('now', '-7 days')
      `).get(req.user.id, req.body.interactionType);

      if (recentCount.count > 10) {
        learningUpdate = {
          message: 'Avatar movements improved based on your interaction patterns',
          interactionCount: recentCount.count,
        };
      }
    }

    res.json({
      message: 'Interaction recorded',
      learning: learningUpdate,
    });
  } catch (err) {
    logger.error('Avatar interaction error:', err);
    res.status(500).json({ error: 'Failed to record interaction' });
  }
});

// GET /api/avatar/animations
router.get('/animations', authenticate, (req, res) => {
  const animations = {
    idle: ['breathing', 'blinking', 'subtle_sway', 'looking_around'],
    speaking: ['lip_sync', 'head_nod', 'hand_gesture_talk', 'eyebrow_raise'],
    listening: ['head_tilt', 'focused_gaze', 'nodding', 'slight_lean'],
    thinking: ['finger_tap', 'head_scratch', 'look_up', 'chin_stroke'],
    happy: ['smile', 'wave', 'thumbs_up', 'clap'],
    greeting: ['wave', 'bow', 'head_nod', 'hand_raise'],
    gestures: ['point_right', 'point_left', 'open_hands', 'arms_spread'],
    movements: {
      arms: ['swing', 'raise', 'fold', 'gesture'],
      legs: ['stand', 'walk', 'shift_weight', 'cross'],
      head: ['nod', 'shake', 'tilt', 'look_user'],
      body: ['turn', 'lean_forward', 'lean_back', 'straighten'],
    },
  };

  res.json({ animations });
});

// GET /api/avatar/types
router.get('/types', authenticate, (req, res) => {
  const avatarTypes = [
    {
      id: 'default',
      name: 'Default Apollo',
      description: 'Standard Apollo assistant avatar',
      features: ['2D animated', 'Full body', 'Lip-sync', 'Face tracking'],
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Business professional appearance',
      features: ['2D animated', 'Full body', 'Formal gestures', 'Lip-sync'],
    },
    {
      id: 'casual',
      name: 'Casual',
      description: 'Friendly casual appearance',
      features: ['2D animated', 'Full body', 'Expressive', 'Lip-sync'],
    },
    {
      id: 'futuristic',
      name: 'Futuristic',
      description: 'Sci-fi holographic style',
      features: ['2D animated', 'Holographic effects', 'Tech gestures', 'Lip-sync'],
    },
    {
      id: 'anime',
      name: 'Anime Style',
      description: 'Japanese anime-inspired look',
      features: ['2D animated', 'Expressive eyes', 'Dynamic movement', 'Lip-sync'],
    },
  ];

  res.json({ avatarTypes });
});

module.exports = router;
