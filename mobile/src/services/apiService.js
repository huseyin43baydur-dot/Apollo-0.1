import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@apollo_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const message = error.response.data?.message || 'An error occurred';
      return Promise.reject(new Error(message));
    }
    if (error.request) {
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }
    return Promise.reject(error);
  }
);

const ApiService = {
  // Auth
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getProfile: () => apiClient.get('/auth/profile'),

  // Chat
  sendMessage: (data) => apiClient.post('/chat/message', data),
  getConversations: (userId) => apiClient.get(`/chat/conversations/${userId}`),
  getConversation: (conversationId) => apiClient.get(`/chat/conversation/${conversationId}`),
  deleteConversation: (conversationId) => apiClient.delete(`/chat/conversation/${conversationId}`),

  // User
  updateProfile: (data) => apiClient.put('/user/profile', data),
  updateAvatar: (data) => apiClient.put('/user/avatar', data),
  updateAge: (data) => apiClient.put('/user/age', data),
  getUser: (userId) => apiClient.get(`/user/${userId}`),
};

export default ApiService;
