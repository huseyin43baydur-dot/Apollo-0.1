import axios, { AxiosInstance } from 'axios';
import Constants from 'expo-constants';

const API_BASE_URL: string =
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ||
  (typeof process !== 'undefined' && process.env?.APOLLO_API_URL) ||
  'http://localhost:3000/api';

class ApiService {
  private client: AxiosInstance;
  private token: string | null = null;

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
      (error) => {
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
