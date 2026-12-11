const API_BASE = import.meta.env.VITE_API_URL || '';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getState: () => apiFetch('/api/state'),
  resetState: () => apiFetch('/api/reset', { method: 'POST' }),

  login: (email, password) =>
    apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload) =>
    apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveOnboarding: (userId, payload) =>
    apiFetch(`/api/users/${encodeURIComponent(userId)}/onboarding`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  saveProfile: (userId, payload) =>
    apiFetch(`/api/users/${encodeURIComponent(userId)}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  saveSettings: (userId, payload) =>
    apiFetch(`/api/users/${encodeURIComponent(userId)}/settings`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  sendRequest: (fromId, toId, message) =>
    apiFetch('/api/requests', {
      method: 'POST',
      body: JSON.stringify({ fromId, toId, message }),
    }),

  acceptRequest: (reqId) =>
    apiFetch(`/api/requests/${encodeURIComponent(reqId)}/accept`, {
      method: 'POST',
    }),

  rejectRequest: (reqId) =>
    apiFetch(`/api/requests/${encodeURIComponent(reqId)}/reject`, {
      method: 'POST',
    }),

  cancelRequest: (reqId) =>
    apiFetch(`/api/requests/${encodeURIComponent(reqId)}`, {
      method: 'DELETE',
    }),

  sendMessage: (fromId, toId, text) =>
    apiFetch('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ fromId, toId, text }),
    }),

  createGroup: (payload) =>
    apiFetch('/api/groups', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleGroupMembership: (groupId, userId) =>
    apiFetch(`/api/groups/${encodeURIComponent(groupId)}/toggle-membership`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  sendGroupMessage: (groupId, senderId, text) =>
    apiFetch(`/api/groups/${encodeURIComponent(groupId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ senderId, text }),
    }),

  scheduleSession: (payload) =>
    apiFetch('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  completeSession: (sessionId, userId) =>
    apiFetch(`/api/sessions/${encodeURIComponent(sessionId)}/complete`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  deleteSession: (sessionId) =>
    apiFetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    }),

  logHours: (payload) =>
    apiFetch('/api/logs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
