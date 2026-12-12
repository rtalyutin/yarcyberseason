import { useEffect, useState } from 'react';
import { enabled } from './transport.js';
import { archiveOf, readSnapshot } from './client.js';
import { applySnapshot, catalogSnapshot, expireLegacyEvents } from '../../data/tournaments/index.js';
import { rebuildCommunity } from '../../data/community.js';

export function useCatalog(path) {
  const [view, setView] = useState(() => ({
    status: enabled ? 'loading' : 'legacy',
    snapshot: catalogSnapshot,
  }));
  useEffect(() => {
    if (!enabled) {
      const check = () => {
        if (expireLegacyEvents()) {
          rebuildCommunity();
          setView({ status: 'legacy', snapshot: null, expired: true });
        }
      };
      check();
      const timer = window.setInterval(check, 60000);
      window.addEventListener('focus', check);
      return () => {
        window.clearInterval(timer);
        window.removeEventListener('focus', check);
      };
    }
    let active = true,
      controller,
      timer,
      reading = false;
    const commit = (snapshot, status) => {
      if (snapshot !== catalogSnapshot) {
        applySnapshot(snapshot);
        rebuildCommunity();
      }
      setView((old) => (old.status === status && old.snapshot === snapshot ? old : { status, snapshot }));
    };
    const plan = () => {
      const selection = catalogSnapshot?.selection;
      const delays = [selection?.refreshMs];
      if (selection?.nextChange) delays.push(Date.parse(selection.nextChange) - Date.now());
      const valid = delays.filter((n) => Number.isFinite(n) && n > 0);
      if (valid.length) timer = window.setTimeout(update, Math.min(...valid, 2147483647));
    };
    async function update() {
      if (!active) return;
      window.clearTimeout(timer);
      controller?.abort();
      const request = (controller = new AbortController());
      reading = true;
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(15000)]);
      // Expired actions disappear immediately, even when the network is slow.
      if (
        catalogSnapshot?.selection.nextChange &&
        Date.parse(catalogSnapshot.selection.nextChange) <= Date.now()
      )
        commit(archiveOf(catalogSnapshot), 'loading');
      try {
        const data = await readSnapshot(path, signal, undefined, catalogSnapshot);
        if (!active || request.signal.aborted) return;
        if (data.sequence < (catalogSnapshot?.sequence || 0)) throw Error('Stale response');
        const status = data.freshness === 'current' ? 'current' : 'delayed';
        const same =
          data.revision === catalogSnapshot?.revision && catalogSnapshot?.freshness === data.freshness;
        commit(same ? catalogSnapshot : data, status);
      } catch {
        if (!active || request.signal.aborted) return;
        commit(archiveOf(catalogSnapshot), catalogSnapshot ? 'archive' : 'unavailable');
      } finally {
        if (active && request === controller) {
          reading = false;
          plan();
        }
      }
    }
    const visible = () => {
      if (document.visibilityState === 'visible' && !reading) update();
    };
    update();
    window.addEventListener('focus', visible);
    window.addEventListener('pageshow', visible);
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('online', update);
    window.addEventListener('ycs:refresh', update);
    return () => {
      active = false;
      controller?.abort();
      window.clearTimeout(timer);
      window.removeEventListener('focus', visible);
      window.removeEventListener('pageshow', visible);
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('online', update);
      window.removeEventListener('ycs:refresh', update);
    };
  }, [path]);
  return view;
}
