import { getMoscowDate } from './home-board.js';

// Only a defensive expiry check for the original static service. No promotion to
// playing/completed, no live inference, no registration enabled by the clock.
export function datedFallback(t, now) {
  if (
    !t?.dates?.end ||
    !now ||
    t.dates.end >= getMoscowDate(now) ||
    !['upcoming', 'registration_open', 'registration_closed', 'active'].includes(t.status)
  )
    return t;
  const archived = structuredClone(t);
  archived.status = 'archive';
  archived.freshness = 'archive';
  archived.statusLabel = 'Архив · итоги пока недоступны';
  archived.primaryAction = { label: 'О турнире', target: '/tournaments/' + t.slug + '?section=info' };
  for (const s of archived.stages)
    for (const r of s.rounds || [s])
      for (const m of r.matches || []) {
        if (!m.resultConfirmed && ['scheduled', 'live'].includes(m.status)) m.status = 'unknown';
        delete m.broadcastLinks;
      }
  return archived;
}
