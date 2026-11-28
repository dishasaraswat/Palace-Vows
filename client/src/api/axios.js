import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ce_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ce_token');
      localStorage.removeItem('ce_user');
      window.dispatchEvent(new Event('ce-logout'));
      const path = window.location.pathname;
      if (!path.startsWith('/login') && !path.startsWith('/admin/login') && !path.startsWith('/signup')) {
        window.location.href = path.startsWith('/admin') ? '/admin/login' : '/login';
      }
    }
    return Promise.reject(err);
  }
);

export function mediaUrl(url) {
  if (!url) {
    return 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=80';
  }
  if (url.startsWith('http')) return url;
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${base}${url}`;
}

export default api;
