import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@apollo_user',
  AVATAR: '@apollo_avatar',
  AGE: '@apollo_age',
  TOKEN: '@apollo_token',
  CONVERSATIONS: '@apollo_conversations',
  PREFERENCES: '@apollo_preferences',
};

const StorageService = {
  // User
  saveUser: async (user) => {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  getUser: async () => {
    const data = await AsyncStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  // Avatar
  saveAvatar: async (avatar) => {
    await AsyncStorage.setItem(KEYS.AVATAR, JSON.stringify(avatar));
  },
  getAvatar: async () => {
    const data = await AsyncStorage.getItem(KEYS.AVATAR);
    return data ? JSON.parse(data) : null;
  },

  // Age
  saveAge: async (age) => {
    await AsyncStorage.setItem(KEYS.AGE, String(age));
  },
  getAge: async () => {
    const data = await AsyncStorage.getItem(KEYS.AGE);
    return data ? parseInt(data, 10) : null;
  },

  // Auth Token
  saveToken: async (token) => {
    await AsyncStorage.setItem(KEYS.TOKEN, token);
  },
  getToken: async () => {
    return await AsyncStorage.getItem(KEYS.TOKEN);
  },

  // Conversations
  saveConversations: async (conversations) => {
    await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(conversations));
  },
  getConversations: async () => {
    const data = await AsyncStorage.getItem(KEYS.CONVERSATIONS);
    return data ? JSON.parse(data) : [];
  },

  // Preferences
  savePreferences: async (preferences) => {
    await AsyncStorage.setItem(KEYS.PREFERENCES, JSON.stringify(preferences));
  },
  getPreferences: async () => {
    const data = await AsyncStorage.getItem(KEYS.PREFERENCES);
    return data ? JSON.parse(data) : {};
  },

  // Clear all data
  clearAll: async () => {
    const keys = Object.values(KEYS);
    await AsyncStorage.multiRemove(keys);
  },
};

export default StorageService;
