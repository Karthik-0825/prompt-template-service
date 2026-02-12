// Use environment variable or default to /api
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  // If path already starts with http, use it as-is
  // If API_BASE starts with http, prepend it
  // Otherwise, prepend /api
  let url: string;
  if (path.startsWith('http')) {
    url = path;
  } else if (API_BASE.startsWith('http')) {
    url = `${API_BASE}${path}`;
  } else {
    url = `${API_BASE}${path}`;
  }
  
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || String(err) || res.statusText);
  }
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
