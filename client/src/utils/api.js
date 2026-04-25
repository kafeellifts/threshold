export const api = {
  async submitTask(raw_input) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_input })
    });
    if (!res.ok) throw new Error('API error');
    return res.json();
  },
  async getTasks() {
    const res = await fetch('/api/tasks');
    if (!res.ok) throw new Error('API error');
    return res.json();
  },
  async crossTask(id) {
    const res = await fetch(`/api/tasks/${id}/cross`, { method: 'PATCH' });
    if (!res.ok) throw new Error('API error');
    return res.json();
  },
  async doneTask(id) {
    const res = await fetch(`/api/tasks/${id}/done`, { method: 'PATCH' });
    if (!res.ok) throw new Error('API error');
    return res.json();
  },
  async dismissTask(id) {
    const res = await fetch(`/api/tasks/${id}/dismiss`, { method: 'PATCH' });
    if (!res.ok) throw new Error('API error');
    return res.json();
  },
  async getStats() {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('API error');
    return res.json();
  }
};
