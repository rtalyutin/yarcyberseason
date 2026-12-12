import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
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
      checked = false,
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
    async function update(trigger) {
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
        // A release or withdrawal can change public projections without changing
        // a sporting result. Use the existing refresh cycle, no per-widget timer.
        if (same && checked && (!trigger || ['focus', 'ycs:refresh'].includes(trigger.type)))
          window.dispatchEvent(new Event('ycs:catalog-verified'));
        checked = true;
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
    const visible = (event) => {
      if (document.visibilityState === 'visible' && !reading) update(event);
    };
    const suspend = (status) => {
      window.clearTimeout(timer);
      controller?.abort();
      controller = undefined;
      reading = false;
      commit(archiveOf(catalogSnapshot), status);
    };
    const offline = () => suspend(catalogSnapshot ? 'archive' : 'unavailable');
    const pagehide = (event) => {
      if (event.persisted) flushSync(() => suspend('loading'));
    };
    update();
    window.addEventListener('focus', visible);
    window.addEventListener('pageshow', visible);
    window.addEventListener('pagehide', pagehide);
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('online', update);
    window.addEventListener('offline', offline);
    window.addEventListener('ycs:refresh', update);
    return () => {
      active = false;
      controller?.abort();
      window.clearTimeout(timer);
      window.removeEventListener('focus', visible);
      window.removeEventListener('pageshow', visible);
      window.removeEventListener('pagehide', pagehide);
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('online', update);
      window.removeEventListener('offline', offline);
      window.removeEventListener('ycs:refresh', update);
    };
  }, [path]);
  return view;
}
