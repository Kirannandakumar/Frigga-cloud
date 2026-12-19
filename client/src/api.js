const API_URL = import.meta.env.VITE_API_URL ?? '';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message ?? 'Something went wrong. Please try again.');
  }
  return payload;
}

export const applicationsApi = {
  list: () => request('/applications'),
  create: (application) => request('/applications', {
    method: 'POST',
    body: JSON.stringify(application),
  }),
  update: (id, application) => request(`/applications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(application),
  }),
  remove: (id) => request(`/applications/${id}`, {
    method: 'DELETE',
  }),
};
