async function req(path, opts = {}) {
  const res = await fetch(path, {
    credentials: 'same-origin',
    headers: opts.body ? { 'content-type': 'application/json' } : undefined,
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { status: res.status });
  return data;
}

export const api = {
  me: () => req('/api/me'),
  authOptions: () => req('/api/auth/options'),
  devLogin: (name, char, code) => req('/api/auth/dev', { method: 'POST', body: { name, char, code } }),
  logout: () => req('/api/auth/logout', { method: 'POST' }),
};
