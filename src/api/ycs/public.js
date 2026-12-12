import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { client, enabled, failure } from './transport.js';
import { routes } from './routes.js';
import { collect } from './desk.js';
import { catalogSnapshot } from '../../data/tournaments/index.js';

export const PublicReady = createContext(true);
// No persistent cache for material subject to revocation. A route or filter change makes
// the previous value unusable before React runs cleanup. Drop BFCache content on pagehide.
export async function fetchPublic(operation, options = {}, signal, api = client) {
  const read = (name, opts) => api.public(name, { ...opts, signal });
  const run = () =>
    options.list
      ? collect(
          (op, opts) => read(op, { ...opts, params: options.params }),
          operation,
          options.query,
          options.field || 'items',
        )
      : read(operation, options);
  try {
    return await run();
  } catch (error) {
    if (signal?.aborted || error.status !== 409 || !options.list) throw error;
    return run();
  }
}
// Share only concurrent reads of the same anonymous projection. There is no
// cache after settlement, and the last subscriber aborts the transport.
export function groupPublicReads(read = fetchPublic) {
  const running = new Map();
  return (operation, options, revision, receive) => {
    const route = Object.hasOwn(routes, operation) && routes[operation];
    if (
      !route ||
      route.method !== 'GET' ||
      !route.path.startsWith('/api/ycs/') ||
      options.body ||
      options.token
    )
      throw failure('invalid_route');
    const key = JSON.stringify([operation, options, revision]);
    let group = running.get(key);
    if (!group) {
      group = { controller: new AbortController(), subscribers: new Set() };
      running.set(key, group);
      const settle = (result) => {
        if (running.get(key) !== group) return;
        running.delete(key);
        for (const listener of group.subscribers) listener(result);
        group.subscribers.clear();
      };
      // A discarded StrictMode mount does not need a network request.
      queueMicrotask(() => {
        if (group.controller.signal.aborted) return;
        const signal = AbortSignal.any([group.controller.signal, AbortSignal.timeout(25000)]);
        read(operation, options, signal).then(
          (data) => settle({ data }),
          (error) => settle({ error }),
        );
      });
    }
    group.subscribers.add(receive);
    return () => {
      group.subscribers.delete(receive);
      if (!group.subscribers.size && running.get(key) === group) {
        running.delete(key);
        group.controller.abort();
      }
    };
  };
}
const subscribe = groupPublicReads();
export function usePublicResource(operation, options = {}, active = true) {
  const ready = useContext(PublicReady);
  const [epoch, advance] = useState(0);
  const [record, set] = useState(null);
  const refresh = useCallback(() => advance((value) => value + 1), []);
  const config = JSON.stringify(options);
  const key =
    active && enabled && operation && ready
      ? JSON.stringify([operation, config, catalogSnapshot?.revision, catalogSnapshot?.freshness, epoch])
      : '';
  useEffect(() => {
    if (!key) {
      set(null);
      return;
    }
    let release,
      hidden = false;
    const check = () => {
      if (hidden || document.visibilityState === 'hidden' || release) return;
      if (navigator.onLine === false) {
        set({ key, error: failure('service_unavailable', 503) });
        return;
      }
      release = subscribe(operation, JSON.parse(config), key, (outcome) => {
        release = null;
        set({ key, ...outcome });
      });
    };
    const hide = () => {
      hidden = true;
      release?.();
      release = null;
      // Do not preserve a consent-bound page in the browser's back/forward cache.
      flushSync(() => set(null));
    };
    const show = (event) => {
      if ((!hidden && event?.type !== 'online') || document.visibilityState === 'hidden') return;
      hidden = false;
      check();
    };
    const visibility = () => (document.visibilityState === 'hidden' ? hide() : show());
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pageshow', show);
    window.addEventListener('pagehide', hide);
    window.addEventListener('ycs:catalog-verified', check);
    const offline = () => {
      release?.();
      release = null;
      set({ key, error: failure('service_unavailable', 503) });
    };
    window.addEventListener('offline', offline);
    window.addEventListener('online', show);
    if (document.visibilityState === 'hidden') hidden = true;
    else check();
    return () => {
      release?.();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pageshow', show);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('ycs:catalog-verified', check);
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', show);
    };
  }, [key, operation, config]);
  const current = key && record?.key === key ? record : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: active && enabled && (!ready || (!!key && !current)),
    refresh,
    disabled: !key,
    clear: () => set(null),
  };
}
