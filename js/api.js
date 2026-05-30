const API_BASE = 'http://localhost:8090/api';

const api = {
  async _fetch(path, options = {}) {
    const url = `${API_BASE}${path}`;
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    };
    let response;
    try {
      response = await fetch(url, config);
    } catch {
      throw new Error('No se pudo conectar con el servidor. Verifique que el backend esté activo.');
    }
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  },

  get:    (path)       => api._fetch(path),
  post:   (path, data) => api._fetch(path, { method: 'POST',   body: JSON.stringify(data) }),
  put:    (path, data) => api._fetch(path, { method: 'PUT',    body: JSON.stringify(data) }),
  delete: (path)       => api._fetch(path, { method: 'DELETE' }),
};
