const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok || json.success === false) {
    throw new Error(json.message || `Request failed (${response.status})`);
  }
  return json.data;
}

export const api = {
  getRooms: () => request('/rooms'),
  getRoom: (id) => request(`/rooms/${id}`),
  assignCleaner: (id, assignedCleaner) =>
    request(`/rooms/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ assignedCleaner })
    }),
  updateRoomNotes: (id, notes) =>
    request(`/rooms/${id}/notes`, {
      method: 'PATCH',
      body: JSON.stringify({ notes })
    }),
  checkinRoom: (id, guestName) =>
    request(`/rooms/${id}/checkin`, {
      method: 'POST',
      body: JSON.stringify({ guestName })
    }),
  checkoutRoom: (id) =>
    request(`/rooms/${id}/checkout`, { method: 'POST' }),
  markRoomCleaned: (id) =>
    request(`/rooms/${id}/cleaned`, { method: 'POST' }),
  getTasks: (status) =>
    request(status ? `/tasks?status=${encodeURIComponent(status)}` : '/tasks'),
  createTask: (payload) =>
    request('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  completeTask: (taskId) =>
    request(`/tasks/${taskId}/complete`, { method: 'PATCH' }),
  getRequests: (status) =>
    request(status ? `/requests?status=${encodeURIComponent(status)}` : '/requests'),
  submitGuestRequest: (payload) =>
    request('/requests', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  resolveGuestRequest: (id, payload) =>
    request(`/requests/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    })
};
