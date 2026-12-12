import { formatMediaTime, parseMediaTime, mediaHttps, MATCH_MEDIA_MAX_TIME } from './match-media.js';
import { publicLink } from './community-routes.js';
export const videoKinds = { recording: 'Полная запись', fragment: 'Фрагмент', clip: 'Отдельный клип' };
export const videoQuery = {
  discipline: '',
  season: '',
  tournamentId: '',
  matchId: '',
  teamId: '',
  playerId: '',
  caster: '',
  kind: '',
  search: '',
  video: '',
};
export function videoTime(value) {
  if (!String(value ?? '').trim()) return null;
  const n = String(value).trim();
  if (/^\d+$/.test(n)) return Number(n) <= MATCH_MEDIA_MAX_TIME ? Number(n) : null;
  return parseMediaTime(n);
}
export const asTime = (n) => (n == null ? '' : formatMediaTime(n).padStart(n >= 3600 ? 8 : 5, '0'));
export const videoPath = (values) =>
  publicLink(
    '/broadcasts',
    Object.fromEntries(Object.entries(values).filter(([field]) => Object.hasOwn(videoQuery, field))),
  ) + '#records';
export function visibleVideos(items, query) {
  const normal = (value) => value.normalize('NFKC').toLocaleLowerCase('ru').trim();
  const term = normal(query.search || '');
  return items.filter(
    (v) =>
      !['season', 'discipline', 'tournamentId', 'matchId', 'kind', 'video'].some(
        (key) =>
          query[key] &&
          query[key] !== v[{ season: 'seasonId', discipline: 'disciplineId', video: 'id' }[key] || key],
      ) &&
      (!query.teamId || v.teams.some((t) => t.id === query.teamId)) &&
      (!query.playerId || v.players.some((t) => t.id === query.playerId)) &&
      (!query.caster || v.casters.some((c) => normal(c.name) === normal(query.caster))) &&
      (!term ||
        normal(
          [
            v.title,
            v.team1,
            v.team2,
            v.tournament,
            v.stage,
            v.credit,
            ...v.players.map((p) => p.name),
            ...v.casters.map((p) => p.name),
          ]
            .filter(Boolean)
            .join(' '),
        ).includes(term)),
  );
}
export function facets(items, query) {
  const choices = {
    discipline: (v) => [[v.disciplineId, v.discipline]],
    tournamentId: (v) => [[v.tournamentId, v.tournament]],
    teamId: (v) => v.teams.map((t) => [t.id, t.name]),
    playerId: (v) => v.players.map((t) => [t.id, t.name]),
    caster: (v) => v.casters.map((t) => [t.name, t.name]),
    kind: (v) => [[v.kind, videoKinds[v.kind]]],
  };
  return Object.fromEntries(
    Object.entries(choices).map(([field, get]) => {
      const others = { ...query, [field]: '', search: '', video: '' };
      if (field === 'discipline') {
        others.tournamentId = '';
        others.season = '';
      }
      if (field === 'tournamentId' || field === 'discipline') others.matchId = '';
      const scoped = visibleVideos(items, others);
      const pairs = [...new Map(scoped.flatMap(get))];
      const duplicate = new Set(
        pairs.filter(([id, name]) => pairs.some(([i, n]) => n === name && i !== id)).map(([, name]) => name),
      );
      return [
        field,
        pairs
          .map(([id, n]) => [id, duplicate.has(n) ? n + ' · ' + id.slice(0, 8) : n])
          .sort((a, b) => a[1].localeCompare(b[1], 'ru')),
      ];
    }),
  );
}
export function broadcasts(snapshot, now = Date.now()) {
  const { matches = [] } = snapshot || {};
  const active = matches.filter((m) => m.broadcast?.links?.some((s) => mediaHttps(s.href)));
  const live = active.filter((m) => m.status === 'live' && m.broadcast.live);
  const next = active
    .filter((m) => m.status === 'scheduled' && m.scheduledAt && Date.parse(m.scheduledAt) > now)
    .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
  return { live, next };
}
