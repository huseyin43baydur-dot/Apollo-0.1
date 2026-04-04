const ClaudeService = require('../services/claudeService');
const ConversationModel = require('../models/Conversation');
const UserModel = require('../models/User');

const ChatController = {
  sendMessage: async (req, res) => {
    const { message, conversationId, systemPrompt, userId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const effectiveUserId = userId || req.user?.id;

    try {
      let conversation = null;
      let messages = [];

      // Load or create conversation
      if (conversationId) {
        conversation = await ConversationModel.findById(conversationId);
        if (conversation) {
          messages = await ConversationModel.getMessages(conversationId);
        }
      }

      if (!conversation && effectiveUserId) {
        conversation = await ConversationModel.create({
          userId: effectiveUserId,
          title: message.substring(0, 50),
        });
      }

      // Build message history for Claude
      const messageHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      messageHistory.push({ role: 'user', content: message.trim() });

      // Get user for age-appropriate prompt
      let builtSystemPrompt = systemPrompt;
      if (!builtSystemPrompt && effectiveUserId) {
        const user = await UserModel.findById(effectiveUserId);
        if (user) {
          const avatar = user.avatar ? JSON.parse(user.avatar) : null;
          builtSystemPrompt = ClaudeService.buildSystemPrompt(user.age, avatar?.name);
        }
      }

      // Call Claude
      const responseText = await ClaudeService.sendMessage(messageHistory, builtSystemPrompt);

      // Save messages to database if we have a conversation
      if (conversation) {
        await ConversationModel.addMessage({
          conversationId: conversation.id,
          role: 'user',
          content: message.trim(),
        });
        await ConversationModel.addMessage({
          conversationId: conversation.id,
          role: 'assistant',
          content: responseText,
        });
      }

      return res.json({
        message: responseText,
        conversationId: conversation?.id || null,
      });
    } catch (error) {
      console.error('Chat error:', error);
      return res.status(500).json({ message: 'Failed to process message' });
    }
  },

  getConversations: async (req, res) => {
    const { userId } = req.params;
    const effectiveUserId = userId || req.user?.id;

    if (!effectiveUserId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    try {
      const conversations = await ConversationModel.findByUserId(effectiveUserId);
      return res.json({ conversations });
    } catch (error) {
      console.error('Get conversations error:', error);
      return res.status(500).json({ message: 'Failed to get conversations' });
    }
  },

  getConversation: async (req, res) => {
    const { conversationId } = req.params;

    try {
      const conversation = await ConversationModel.findById(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
      const messages = await ConversationModel.getMessages(conversationId);
      return res.json({ conversation, messages });
    } catch (error) {
      console.error('Get conversation error:', error);
      return res.status(500).json({ message: 'Failed to get conversation' });
    }
  },

  deleteConversation: async (req, res) => {
    const { conversationId } = req.params;

    try {
      const conversation = await ConversationModel.findById(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
      await ConversationModel.delete(conversationId);
      return res.json({ message: 'Conversation deleted' });
    } catch (error) {
      console.error('Delete conversation error:', error);
      return res.status(500).json({ message: 'Failed to delete conversation' });
    }
  },
};

module.exports = ChatController;
