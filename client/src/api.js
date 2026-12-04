import axios from 'axios';

export const TOKEN_KEY = 'nearfix_token';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns any axios error into a readable message.
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

export default api;
