import { routes } from './routes.js';

import { apiOrigin, originalOrigin } from './origin.js';

export const apiBase = typeof __YCS_API_ORIGIN__ === 'undefined' ? originalOrigin : __YCS_API_ORIGIN__;
export { enabled, initialArchive } from './flags.js';
export const quoteEnabled = typeof __YCS_QUOTE__ !== 'undefined' && __YCS_QUOTE__;
const legacy = new Set(['login', 'logout', 'matches', 'media', 'lce-results', 'captains']);
export const failure = (code, status = 0, extra = {}) =>
  Object.assign(new Error(code), { code, status, ...extra });
const https = (value) => {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password;
  } catch {
    return false;
  }
};
function safeResponse(value) {
  if (!value || typeof value !== 'object') return;
  for (const [key, item] of Object.entries(value)) {
    if (item === null) continue;
    if (/^(?:url|href|replayUrl|faceitUrl|policyUrl|sourceUrl|videoUrl|creditUrl)$/.test(key) && !https(item))
      throw failure('invalid_response');
    if (/^(?:__proto__|prototype|constructor)$/.test(key)) throw failure('invalid_response');
    safeResponse(item);
  }
}
function address(path, query, base) {
  const url = new URL(path, apiOrigin(base));
  for (const [key, value] of Object.entries(query || {}))
    if (value != null && value !== '') url.searchParams.set(key, value);
  return url.href;
}
export function createClient({ base = apiBase, fetcher = (...args) => fetch(...args) } = {}) {
  async function request(path, method, { signal, body, query }, token) {
    if ((method === 'POST') !== (body !== undefined)) throw failure('invalid_method');
    if (token && (!path.startsWith('/api/orgs/') || !/^[a-f0-9]{64}$/.test(token)))
      throw failure('unauthorized', 401);
    const response = await fetcher(address(path, query, base), {
      method,
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      keepalive: path === '/api/orgs/logout',
      signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    if (response.status === 204) return null;
    let value;
    try {
      value = await response.json();
    } catch {
      throw failure('invalid_response', response.status);
    }
    if (!response.ok)
      throw failure(value?.error || 'service_unavailable', response.status, {
        currentRevision: value?.currentRevision,
        operationId: value?.operationId,
      });
    safeResponse(value);
    return value;
  }
  function operation(name, options, closed) {
    const route = Object.hasOwn(routes, name) ? routes[name] : null;
    if (!route || route.path.startsWith('/api/orgs/') !== closed) throw failure('invalid_route');
    if (closed && !options.token) throw failure('unauthorized', 401);
    const path = route.path.replace(/\{(\w+)\}/g, (_, key) => {
      const value = options.params?.[key];
      if (typeof value !== 'string' || !/^[a-z0-9][a-z0-9-]{0,127}$/.test(value))
        throw failure('invalid_identifier');
      return value;
    });
    return request(path, route.method, options, closed ? options.token : undefined);
  }
  return {
    public: (name, options = {}) => operation(name, options, false),
    private: (name, options = {}) => operation(name, options, true),
    legacy(path, options = {}) {
      if (!legacy.has(path)) throw failure('invalid_route');
      if (path !== 'login' && !options.token) throw failure('unauthorized', 401);
      return request(
        '/api/orgs/' + path,
        options.body !== undefined ? 'POST' : 'GET',
        options,
        path === 'login' ? undefined : options.token,
      );
    },
  };
}
export const client = createClient();
export function requestId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
