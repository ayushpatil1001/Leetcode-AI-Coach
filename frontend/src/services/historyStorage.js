const MAX_ITEMS = 30;

function getKey(type, userId) {
  return `lac_history_${type}_${userId || "guest"}`;
}

export function loadHistory(type, userId) {
  try {
    const raw = localStorage.getItem(getKey(type, userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryItem(type, userId, item) {
  const existing = loadHistory(type, userId);
  const filtered = existing.filter((entry) => entry.id !== item.id);
  const updated = [item, ...filtered].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(getKey(type, userId), JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function updateHistoryItem(type, userId, id, patch) {
  const existing = loadHistory(type, userId);
  const updated = existing.map((entry) =>
    entry.id === id ? { ...entry, ...patch } : entry
  );
  try {
    localStorage.setItem(getKey(type, userId), JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function deleteHistoryItem(type, userId, id) {
  const existing = loadHistory(type, userId);
  const updated = existing.filter((entry) => entry.id !== id);
  try {
    localStorage.setItem(getKey(type, userId), JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function clearHistory(type, userId) {
  try {
    localStorage.removeItem(getKey(type, userId));
  } catch {
    // ignore
  }
  return [];
}
