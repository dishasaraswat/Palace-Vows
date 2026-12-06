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

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=80';

export const SVG_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23FBEFEF'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%237B1E3A' font-family='serif' font-size='18'%3EColors Events%3C/text%3E%3C/svg%3E";

export function mediaUrl(url) {
  if (!url) {
    return FALLBACK_IMAGE;
  }
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${base}${url}`;
}

export function onImgError(e) {
  const img = e.currentTarget;
  if (img.dataset.fallbackStage === '2') return;
  if (img.dataset.fallbackStage === '1' || img.src === FALLBACK_IMAGE) {
    img.dataset.fallbackStage = '2';
    img.src = SVG_FALLBACK;
    return;
  }
  img.dataset.fallbackStage = '1';
  img.src = FALLBACK_IMAGE;
}

export default api;
