import axios from "axios";
import { API_BASE_URL } from "./api";

const ADMIN_TOKEN_KEY = "lac_admin_token";

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

const adminApi = axios.create({
  baseURL: API_BASE_URL,
});

adminApi.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function adminLogin(email, password) {
  const res = await adminApi.post("/api/admin/login", { email, password });
  return res.data;
}

export async function fetchAdminMe() {
  const res = await adminApi.get("/api/admin/me");
  return res.data;
}

export async function fetchRegisteredUsers(search = "") {
  const params = search.trim() ? { search: search.trim() } : {};
  const res = await adminApi.get("/api/admin/users", { params });
  return res.data;
}
