/**
 * API Client Service
 * Axios instance with base URL configuration
 * Handles all requests to backend API
 */
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Create axios instance with default config
 */
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available (future feature)
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 */
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const message = error.response?.data?.error?.message || error.message || 'Unknown error';
    console.error('[API Error]', message);
    return Promise.reject(new Error(message));
  }
);

/**
 * API service methods
 */
export const apiService = {
  /**
   * Health check
   */
  async getHealth() {
    return apiClient.get('/health');
  },

  /**
   * API info
   */
  async getInfo() {
    return apiClient.get('/info');
  },

  /**
   * Generic GET request
   */
  async get(url, params = {}) {
    return apiClient.get(url, { params });
  },

  /**
   * Generic POST request
   */
  async post(url, data = {}) {
    return apiClient.post(url, data);
  },

  /**
   * Generic PUT request
   */
  async put(url, data = {}) {
    return apiClient.put(url, data);
  },

  /**
   * Generic DELETE request
   */
  async delete(url) {
    return apiClient.delete(url);
  },

  /**
   * Download file (PDF/CSV)
   */
  async downloadFile(url, filename) {
    return axios.get(url, {
      baseURL: API_URL,
      responseType: 'blob',
    }).then((response) => {
      const href = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = href;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(href);
    });
  },
};

export default apiService;
