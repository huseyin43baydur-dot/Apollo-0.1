const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const DEFAULT_SYSTEM_PROMPT = `You are Apollo, a helpful AI assistant. 
You are knowledgeable, friendly, and always provide accurate and helpful information.
Respond in the same language the user writes in.`;

const MAX_TOKENS = 1024;
const MODEL = 'claude-3-5-sonnet-20241022';

const ClaudeService = {
  /**
   * Send a message to Claude and get a response
   * @param {Array} messages - Array of {role, content} objects
   * @param {string} systemPrompt - Optional system prompt
   * @returns {Promise<string>} - Claude's response
   */
  sendMessage: async (messages, systemPrompt = DEFAULT_SYSTEM_PROMPT) => {
    const formattedMessages = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      messages: formattedMessages,
    });

    const textBlock = response.content.find((block) => block.type === 'text');
    if (!textBlock) {
      throw new Error('No text response from Claude');
    }

    return textBlock.text;
  },

  /**
   * Build age-appropriate system prompt
   * @param {number|null} age
   * @param {string|null} avatarName
   * @returns {string}
   */
  buildSystemPrompt: (age, avatarName) => {
    let prompt = `You are Apollo${avatarName ? ` (${avatarName})` : ''}, a helpful AI assistant. `;

    if (age !== null && age !== undefined) {
      if (age < 13) {
        prompt += 'The user is a child. Use simple, fun, and child-friendly language. Avoid complex topics. Keep responses short and engaging. ';
      } else if (age < 18) {
        prompt += 'The user is a teenager. Be energetic, modern, and use language appropriate for young people. ';
      } else if (age >= 60) {
        prompt += 'The user is a senior. Be patient, clear, and respectful. Use simple language and avoid jargon. ';
      } else {
        prompt += 'The user is an adult. Provide comprehensive and detailed responses. ';
      }
    }

    prompt += 'Respond in the same language the user writes in. Always be helpful, accurate, and respectful.';
    return prompt;
  },
};

module.exports = ClaudeService;
