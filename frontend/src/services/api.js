import axios from 'axios';

const isSubpath =
  typeof window !== 'undefined' && window.location.pathname.startsWith('/gameportal');

const api = axios.create({
  baseURL: isSubpath ? '/gameportal/api' : '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Otomatis lampirkan token Superadmin jika sudah login
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gameportal_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
