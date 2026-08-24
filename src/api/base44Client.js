// Drop-in replacement for the old Base44 SDK client. It talks to our own
// Express server (see /server) instead of Base44's hosted backend, but
// keeps the same shape (`base44.entities.X`, `base44.functions.invoke`,
// `base44.integrations.Core.UploadFile`) so the rest of the app didn't
// need to be rewritten.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';
const ADMIN_TOKEN_KEY = 'admin_token';

function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

function setAdminToken(token) {
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    /* ignore (e.g. private browsing) */
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getAdminToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const isFormData = options.body instanceof FormData;
  if (options.body && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let data;
    try {
      data = await res.json();
    } catch {
      data = { error: res.statusText };
    }
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}

function makeEntity(entityName) {
  return {
    list: (sort) =>
      request(`/api/entities/${entityName}${sort ? `?sort=${encodeURIComponent(sort)}` : ''}`),

    filter: (query = {}, sort) => {
      const params = new URLSearchParams();
      params.set('filter', JSON.stringify(query));
      if (sort) params.set('sort', sort);
      return request(`/api/entities/${entityName}?${params.toString()}`);
    },

    create: (data) =>
      request(`/api/entities/${entityName}`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id, data) =>
      request(`/api/entities/${entityName}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id) =>
      request(`/api/entities/${entityName}/${id}`, {
        method: 'DELETE',
      }),
  };
}

export const base44 = {
  entities: {
    Certificate: makeEntity('Certificate'),
    Project: makeEntity('Project'),
  },

  functions: {
    invoke: async (name, payload) => {
      if (name === 'validateAdminPassword') {
        const result = await request('/api/admin/login', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (result.valid && result.token) setAdminToken(result.token);
        return { data: result };
      }
      throw new Error(`Unknown function: ${name}`);
    },
  },

  integrations: {
    Core: {
      UploadFile: async ({ file }) => {
        const formData = new FormData();
        formData.append('file', file);
        // returns { file_url }
        return request('/api/upload', { method: 'POST', body: formData });
      },
    },
  },
};
