import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { archiveSnapshot } from './ycs-contract.mjs';

export const migrated = process.env.VITE_YCS_V1 === '1';
export const archive = migrated ? archiveSnapshot() : null;
export const archiveVersion = migrated
  ? createHash('sha256').update(JSON.stringify(archive)).digest('hex')
  : null;

// Legacy presentation and Mini App imports can share a JS chunk. Do not ship withdrawn
// match URLs, including single-channel aliases, even as unreachable data in that chunk.
export function stripUnverifiedLinks() {
  return {
    name: 'ycs-archive-rights',
    enforce: 'pre',
    load(id) {
      if (!migrated || !/\/src\/data\/tournaments\/[^/?]+\.json$/.test(id)) return;
      const item = JSON.parse(readFileSync(id, 'utf8'), (key, value) =>
        ['broadcastLinks', 'broadcastUrl', 'streamUrl', 'replayUrl', 'liveConfirmedAt'].includes(key)
          ? undefined
          : value,
      );
      if (item.status === 'registration_open')
        item.primaryAction = {
          label: 'Условия турнира',
          target: '/tournaments/' + item.slug + '?section=info',
        };
      return JSON.stringify(item);
    },
  };
}
