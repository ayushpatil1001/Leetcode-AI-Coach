import axios from "axios";

const envUrl = import.meta.env.VITE_API_URL?.trim();
const isPlaceholder =
  !envUrl || envUrl.includes("your-backend.up.railway.app");

// Default to same-origin relative URLs so Vercel Services rewrites (/api, /uploads)
// and Vite dev proxy both work without hardcoding localhost:8000.
export const API_BASE_URL = (isPlaceholder ? "" : envUrl).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
