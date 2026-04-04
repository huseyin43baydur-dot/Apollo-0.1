const { run, get, all } = require('../../config/database');
const { v4: uuidv4 } = require('uuid');

const ConversationModel = {
  findById: async (id) => {
    return get('SELECT * FROM conversations WHERE id = ?', [id]);
  },

  findByUserId: async (userId, limit = 20) => {
    return all(
      'SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?',
      [userId, limit]
    );
  },

  create: async ({ userId, title = null }) => {
    const id = uuidv4();
    await run('INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)', [id, userId, title]);
    return ConversationModel.findById(id);
  },

  updateTitle: async (id, title) => {
    await run("UPDATE conversations SET title = ?, updated_at = datetime('now') WHERE id = ?", [title, id]);
    return ConversationModel.findById(id);
  },

  updateTimestamp: async (id) => {
    return run("UPDATE conversations SET updated_at = datetime('now') WHERE id = ?", [id]);
  },

  delete: async (id) => {
    return run('DELETE FROM conversations WHERE id = ?', [id]);
  },

  // Messages
  addMessage: async ({ conversationId, role, content }) => {
    const id = uuidv4();
    await run(
      'INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)',
      [id, conversationId, role, content]
    );
    await ConversationModel.updateTimestamp(conversationId);
    return get('SELECT * FROM messages WHERE id = ?', [id]);
  },

  getMessages: async (conversationId) => {
    return all(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [conversationId]
    );
  },
};

module.exports = ConversationModel;
