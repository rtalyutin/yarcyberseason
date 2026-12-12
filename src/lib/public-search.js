import { useState, useEffect, useCallback } from 'react';

// Only the page's explicitly listed, non-private filters may enter the public URL.
// SSR and hydration both start with the same neutral state.
export function readFilters(search, defaults) {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    Object.entries(defaults).map(([field, original]) => [
      field,
      (params.get(field) || original)
        .normalize('NFC')
        .replace(/[\x00-\x1f\x7f]/g, '')
        .slice(0, 160),
    ]),
  );
}
export function writeFilters(defaults, next) {
  const params = new URLSearchParams();
  for (const key of Object.keys(defaults))
    if (next[key] && next[key] !== defaults[key]) params.set(key, next[key]);
  return params.size ? '?' + params : '';
}
export function usePublicFilters(defaults) {
  const [values, set] = useState(defaults);
  useEffect(() => {
    const sync = () => set(readFilters(window.location.search, defaults));
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [defaults]);
  const change = useCallback(
    (patch, replace = false) => {
      const next = { ...values, ...patch };
      const search = writeFilters(defaults, next);
      const value = window.location.pathname + search;
      if (window.location.pathname + window.location.search !== value)
        window.history[replace ? 'replaceState' : 'pushState']({}, '', value);
      set(next);
    },
    [defaults, values],
  );
  return [values, change, () => change(defaults)];
}
