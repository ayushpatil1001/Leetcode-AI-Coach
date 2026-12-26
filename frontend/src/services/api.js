import axios from "axios";

const envUrl = import.meta.env.VITE_API_URL?.trim();
const isPlaceholder =
  !envUrl || envUrl.includes("your-backend.up.railway.app");

export const API_BASE_URL = (
  isPlaceholder ? "http://localhost:8000" : envUrl
).replace(/\/+$/, "");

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
