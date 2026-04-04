'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const logger = require('../config/logger');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SUPPORTED_LANGUAGES = {
  tr: 'Turkish',
  en: 'English',
  ar: 'Arabic',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  it: 'Italian',
  ja: 'Japanese',
  zh: 'Chinese',
  ko: 'Korean',
  ru: 'Russian',
  pt: 'Portuguese',
  hi: 'Hindi',
  vi: 'Vietnamese',
  th: 'Thai',
  pl: 'Polish',
  nl: 'Dutch',
  sv: 'Swedish',
  no: 'Norwegian',
  da: 'Danish',
  el: 'Greek',
};

function getSystemPrompt(language) {
  const langName = SUPPORTED_LANGUAGES[language] || 'English';
  return `You are Apollo, an advanced AI assistant. You are helpful, knowledgeable, and friendly.
Always respond in ${langName} unless the user explicitly asks for a different language.
You have access to help users with a wide range of tasks including answering questions, 
providing information, assisting with tasks, and engaging in meaningful conversations.
Be concise yet comprehensive in your responses.
You support voice interactions and avatar animations - your responses should be natural and conversational.`;
}

async function sendMessage(messages, language = 'tr', systemOverride = null) {
  try {
    const model = process.env.ANTHROPIC_MODEL || 'claude-opus-4-5';
    const systemPrompt = systemOverride || getSystemPrompt(language);

    const response = await client.messages.create({
      model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    return {
      content: response.content[0].text,
      usage: response.usage,
      model: response.model,
    };
  } catch (err) {
    logger.error('Claude API error:', err);
    throw err;
  }
}

async function translateText(text, targetLanguage, sourceLanguage = 'auto') {
  try {
    const targetLang = SUPPORTED_LANGUAGES[targetLanguage] || targetLanguage;
    const prompt = sourceLanguage === 'auto'
      ? `Translate the following text to ${targetLang}. Return only the translation, nothing else:\n\n${text}`
      : `Translate the following text from ${SUPPORTED_LANGUAGES[sourceLanguage] || sourceLanguage} to ${targetLang}. Return only the translation, nothing else:\n\n${text}`;

    const response = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-opus-4-5',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].text.trim();
  } catch (err) {
    logger.error('Translation error:', err);
    throw err;
  }
}

async function detectLanguage(text) {
  try {
    const response = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-opus-4-5',
      max_tokens: 50,
      messages: [{
        role: 'user',
        content: `Detect the language of the following text and respond with only the ISO 639-1 language code (e.g., "tr", "en", "ar"):\n\n${text}`,
      }],
    });

    const detectedCode = response.content[0].text.trim().toLowerCase().slice(0, 2);
    return SUPPORTED_LANGUAGES[detectedCode] ? detectedCode : 'en';
  } catch (err) {
    logger.error('Language detection error:', err);
    return 'en';
  }
}

module.exports = { sendMessage, translateText, detectLanguage, SUPPORTED_LANGUAGES };
