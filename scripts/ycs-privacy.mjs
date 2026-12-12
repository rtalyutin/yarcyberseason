import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Collect channel counts only. Never copy a token, contact, private response or full URL into an error or evidence.
export function watchPrivacy({ context, api, auth, httpServer, pages }) {
  const values = new Set([
    auth.password,
    'synthetic-only',
    'synthetic_demo',
    'private-test-reference',
    'verified-synthetic',
    'synthetic-contact@example.org',
    'Рабочая правка',
    'Материал перед проверкой',
    'Уточните + эфир & #афиша',
    'privateSyntheticRate',
    'example.invalid/simulate',
    'YCS_RECEIPT_SECRET',
    'YCS_DRAFT_API_KEY',
    'YCS_DATABASE_URL',
    'YCS_PRICE_MODEL_FILE',
    'YCS_MODULE_CONFIG',
    'YCS_CAPTAIN_ENCRYPTION_KEY',
  ]);
  const issues = new Set();
  const counts = {
    files: 0,
    publicResponses: 0,
    protectedResponses: 0,
    headers: 0,
    storage: 0,
    login: 0,
    receipts: 0,
  };
  const sensitive = (text, channel) => {
    for (const value of values)
      if (value && text.includes(value)) {
        issues.add(channel);
        return;
      }
  };
  // Inspect bytes at the local HTTP boundary. When Chromium cancels a stale navigation
  // Playwright may no longer be able to reread the body. Never resend a request to inspect it.
  function observe(request, response) {
    if (request.method === 'OPTIONS') return;
    const url = new URL(request.url, api);
    const secret = url.pathname.startsWith('/api/orgs/');
    const login = url.pathname === '/api/orgs/login';
    const chunks = [];
    const capture = (chunk) => {
      if ((!secret || login) && chunk && typeof chunk !== 'function') chunks.push(Buffer.from(chunk));
    };
    const write = response.write,
      end = response.end;
    response.write = function (...args) {
      capture(args[0]);
      return write.apply(this, args);
    };
    response.end = function (...args) {
      capture(args[0]);
      try {
        const ok = response.statusCode >= 200 && response.statusCode < 300;
        if (!/no-store/i.test(response.getHeader('cache-control') || '')) issues.add('API cache policy');
        counts.headers++;
        if (secret) counts.protectedResponses++;
        else counts.publicResponses++;
        const body = Buffer.concat(chunks).toString('utf8');
        if (login && ok) {
          const { token } = JSON.parse(body);
          if (!/^[a-f0-9]{64}$/.test(token)) issues.add('session shape');
          values.add(token);
          counts.login++;
        } else if (!secret && response.statusCode !== 204) {
          if (url.pathname === '/api/ycs/v1/requests' && ok) {
            const receipt = JSON.parse(body);
            if (Object.keys(receipt).join() !== 'receipt' || !/^[0-9a-f]{32}$/.test(receipt.receipt))
              issues.add('intake shape');
            values.add(receipt.receipt);
            counts.receipts++;
          } else sensitive(body, 'public API');
        }
      } catch {
        issues.add('unreadable response');
      }
      return end.apply(this, args);
    };
  }
  httpServer.prependListener('request', observe);
  context.on('request', (req) => {
    const u = new URL(req.url());
    const closed = u.origin === api && u.pathname.startsWith('/api/orgs/');
    if (!closed && req.headers().authorization) issues.add('authorization crossed origin or scope');
    if (!closed) {
      sensitive(u.href, 'public address');
      for (const value of u.searchParams.values()) sensitive(value, 'query');
      if (req.postData() && !(u.origin === api && u.pathname === '/api/ycs/v1/requests'))
        sensitive(req.postData(), 'outbound data');
    }
  });
  for (const page of pages) {
    page.on('console', (m) => sensitive(m.text(), 'browser console'));
    page.on('pageerror', (e) => sensitive(e.message, 'browser exception'));
  }
  async function checkStorage(page) {
    const data = await page.evaluate(async () => ({
      local: JSON.stringify(localStorage),
      session: JSON.stringify(sessionStorage),
      state: JSON.stringify(history.state),
      url: location.href,
      cache: await caches.keys(),
      databases: await indexedDB.databases(),
      serviceWorkers: (await navigator.serviceWorker.getRegistrations()).length,
    }));
    sensitive(JSON.stringify(data), 'persists outside current form');
    if (data.cache.length || data.databases.length || data.serviceWorkers)
      issues.add('persistent browser cache');
    counts.storage++;
  }
  async function finish(dir) {
    for (const page of pages) await checkStorage(page);
    for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
      if (
        !entry.isFile() ||
        !/\.(?:html?|js|mjs|css|json|map|txt|svg|ics|xml|webmanifest)$/i.test(entry.name)
      )
        continue;
      const body = await readFile(join(entry.parentPath, entry.name), 'utf8');
      sensitive(body, 'static file');
      counts.files++;
    }
    httpServer.off('request', observe);
    assert.ok(counts.files > 100 && counts.publicResponses > 0, 'Missing public coverage');
    assert.deepEqual([...issues], []);
    return { ...counts, leaks: 0 };
  }
  return { checkStorage, finish };
}
