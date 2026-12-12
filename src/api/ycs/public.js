import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { client, enabled } from './transport.js';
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
export function usePublicResource(operation, options = {}, active = true) {
  const ready = useContext(PublicReady);
  const [epoch, advance] = useState(0);
  const [record, set] = useState(null);
  const refresh = useCallback(() => advance((value) => value + 1), []);
  const config = JSON.stringify(options);
  const key =
    active && enabled && operation && ready
      ? JSON.stringify([operation, config, catalogSnapshot?.revision, epoch])
      : '';
  useEffect(() => {
    if (!key) {
      set(null);
      return;
    }
    const request = new AbortController();
    const hide = () => {
      request.abort();
      set(null);
    };
    const visibility = () => {
      if (document.visibilityState === 'hidden') hide();
      else refresh();
    };
    const show = (e) => {
      if (e.persisted) refresh();
    };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pageshow', show);
    window.addEventListener('pagehide', hide);
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(25000)]);
    fetchPublic(operation, JSON.parse(config), signal).then(
      (data) => {
        if (!request.signal.aborted) set({ key, data });
      },
      (error) => {
        if (!request.signal.aborted) set({ key, error });
      },
    );
    return () => {
      request.abort();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pageshow', show);
      window.removeEventListener('pagehide', hide);
    };
  }, [key, operation, config, refresh]);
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
