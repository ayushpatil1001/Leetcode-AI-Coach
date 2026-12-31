import api from "./api";

export async function fetchHistory(type) {
  const res = await api.get(`/api/history/${type}`);
  return Array.isArray(res.data) ? res.data : [];
}

export async function createHistoryItem(type, title, payload) {
  const res = await api.post(`/api/history/${type}`, { title, payload });
  return res.data;
}

export async function patchHistoryItem(type, id, patch, title) {
  const body = { patch };
  if (title !== undefined) body.title = title;
  const res = await api.patch(`/api/history/${type}/${id}`, body);
  return res.data;
}

export async function removeHistoryItem(type, id) {
  await api.delete(`/api/history/${type}/${id}`);
}

export async function clearAllHistory(type) {
  await api.delete(`/api/history/${type}`);
}
