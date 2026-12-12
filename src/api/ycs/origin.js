// Both the build and runtime accept an origin only, never a path, credentials or a query.
// Do not echo a rejected value into a user-facing error or a build log.
export const originalOrigin = 'https://rtalyutin-tg-mcp-4776.twc1.net';
export function apiOrigin(value = originalOrigin) {
  try {
    const clean = value.replace(/\/+$/, '');
    const parsed = new URL(clean);
    if (
      parsed.origin === clean &&
      (parsed.protocol === 'https:' ||
        (parsed.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname)))
    )
      return clean;
  } catch {
    // Drop the URL error because its message can contain the supplied string.
  }
  throw Object.assign(new Error('invalid_origin'), { code: 'invalid_origin', status: 0 });
}
