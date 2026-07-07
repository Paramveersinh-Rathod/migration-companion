// public/js/api.js
// Tiny fetch wrapper shared by all pages. Keeps API calls consistent.

const API = {
  async get(url) {
    const res = await fetch(url);
    return API._handle(res);
  },
  async post(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return API._handle(res);
  },
  async put(url, body) {
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return API._handle(res);
  },
  async delete(url) {
    const res = await fetch(url, { method: 'DELETE' });
    return API._handle(res);
  },
  async _handle(res) {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    return data;
  },
};
