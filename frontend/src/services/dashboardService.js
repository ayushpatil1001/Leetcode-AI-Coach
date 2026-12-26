import api from "./api";

export async function getDashboard(username) {
  const res = await api.get(`/api/dashboard/${encodeURIComponent(username)}`);
  return res.data;
}