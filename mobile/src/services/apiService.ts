import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const API_BASE_URL: string =
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ||
  (typeof process !== 'undefined' && process.env?.APOLLO_API_URL) ||
  'http://localhost:3000/api';

class ApiService {
  private client: AxiosInstance;
  private token: string | null = null;
  private refreshing = false;
  private refreshQueue: Array<(token: string | null) => void> = [];
  private onLogout: (() => void) | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.response.use(
      (response) => response.data,
      async (error) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Auto-refresh on 401
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (this.refreshing) {
            // Queue subsequent 401s until refresh completes
            return new Promise((resolve, reject) => {
              this.refreshQueue.push((newToken) => {
                if (newToken) {
                  originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                  resolve(this.client(originalRequest));
                } else {
                  reject(new Error('Session expired'));
                }
              });
            });
          }

          this.refreshing = true;
          try {
            const storedRefreshToken = await AsyncStorage.getItem('apollo_refresh_token');
            if (!storedRefreshToken) throw new Error('No refresh token');

            const response = await this.client.post('/auth/refresh', {
              refreshToken: storedRefreshToken,
            });
            const { accessToken: newToken, refreshToken: newRefreshToken } = response as any;

            this.setToken(newToken);
            await AsyncStorage.setItem('apollo_access_token', newToken);
            if (newRefreshToken) {
              await AsyncStorage.setItem('apollo_refresh_token', newRefreshToken);
            }

            this.refreshQueue.forEach((cb) => cb(newToken));
            this.refreshQueue = [];

            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            return this.client(originalRequest);
          } catch (_refreshErr) {
            this.refreshQueue.forEach((cb) => cb(null));
            this.refreshQueue = [];
            this.setToken(null);
            await AsyncStorage.multiRemove(['apollo_access_token', 'apollo_refresh_token', 'apollo_user']);
            this.onLogout?.();
            return Promise.reject(new Error('Session expired. Please log in again.'));
          } finally {
            this.refreshing = false;
          }
        }

        if (error.response) {
          const { status, data } = error.response;
          const message = data?.error || data?.message || 'An error occurred';
          const err = new Error(message) as Error & { status: number };
          err.status = status;
          return Promise.reject(err);
        }
        if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
          return Promise.reject(new Error('Network connection error'));
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  setLogoutCallback(callback: () => void) {
    this.onLogout = callback;
  }

  async get(path: string, params?: object) {
    return this.client.get(path, { params });
  }

  async post(path: string, data?: object) {
    return this.client.post(path, data);
  }

  async patch(path: string, data?: object) {
    return this.client.patch(path, data);
  }

  async delete(path: string) {
    return this.client.delete(path);
  }
}

export default new ApiService();
