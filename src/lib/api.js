// src/lib/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - attach token automatically
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      // ✅ Check for admin token first, then regular token
      const adminToken = localStorage.getItem('adminToken');
      const userToken = localStorage.getItem('token');
      
      const token = adminToken || userToken;
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('📥 API Error:', error.response?.status, error.config?.url);
    console.error('📥 Error data:', error.response?.data);

    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // Check which token to remove
        const isAdminRoute = error.config?.url?.includes('/admin');
        if (isAdminRoute) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
          window.location.href = '/admin/login';
        } else {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;