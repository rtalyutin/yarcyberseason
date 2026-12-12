import { getTournamentModel, getTournamentOutcome } from './tournament.js';
import { matchKey, normalizeResult, exactStart } from './community.js';
import { getMoscowDate } from './home-board.js';

export function homeSeason(tournaments, selected, next, current) {
  // The disabled service retains the editorial home. Once enabled the server supplies
  // the lists and their order. A directly selected event stays independent of this view.
  const list = selected || {
    registration: next?.status === 'registration_open' ? [next] : [],
    upcoming: next && next.status !== 'registration_open' ? [next] : [],
    playing: current?.status === 'active' ? [current] : [],
    completed: current && getTournamentOutcome(current) ? [current] : [],
    recent: [],
    live: [],
  };
  const notices = [...list.registration, ...list.playing, ...list.upcoming];
  const first = (items) => (!selected || list.automatic || items.length === 1 ? items[0] : null);
  const recent = first(list.recent);
  const final = recent || first(list.completed) || null;
  const intro = next || first(list.playing) || null;
  const live = new Set(list.live.map((m) => matchKey(m.tournamentId, m.matchId)));
  const liveGames = list.playing.flatMap((t) =>
    getTournamentModel(t)
      .matches.filter((m) => live.has(matchKey(t.id, m.id)) && m.broadcast?.live)
      .map((m) => ({ t, match: m })),
  );
  return {
    notices,
    intro,
    final,
    recent,
    liveGames,
    playing: list.playing,
    offSeason: !notices.length && !list.recent.length,
    history: tournaments.filter((t) => !notices.some((e) => e.id === t.id) && getTournamentOutcome(t)),
  };
}
export function publicResult(m, discipline) {
  if (!m) return null;
  const result = normalizeResult(m, discipline);
  if (!result.confirmed) return null;
  if (result.technical)
    return {
      label:
        m.status === 'bye'
          ? 'Проход без игры'
          : m.outcome === 'double_no_show'
            ? 'Обоюдная неявка'
            : 'Технический исход',
      score: null,
    };
  if (m.scoreKind === 'rounds' && result.sourceScore) return { label: 'Раунды', score: result.sourceScore };
  if (result.series) return { label: 'Счёт серии', score: result.series };
  return { label: 'Счёт уточняется', score: null };
}

export function homeFixtures(tournament, now) {
  const model = getTournamentModel(tournament);
  const today = getMoscowDate(now);
  const games = model.matches.filter((m) => {
    if (m.broadcast?.live || m.resultConfirmed) return false;
    if (m.status === 'live') return true;
    if (m.status !== 'scheduled') return false;
    if (exactStart(m.scheduledAt)) return Date.parse(m.scheduledAt) >= Number(now);
    return !/^\d{4}-\d{2}-\d{2}$/.test(m.date || '') || m.date >= today;
  });
  const rank = (m) => (m.status === 'live' ? 0 : exactStart(m.scheduledAt) ? 1 : 2);
  games.sort(
    (a, b) =>
      rank(a) - rank(b) || (rank(a) === 1 ? Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt) : 0),
  );
  const last = model.matches.find(
    (m) => m.resultConfirmed && ['completed', 'walkover', 'bye'].includes(m.status),
  );
  return {
    model,
    games: games.slice(0, 2),
    last,
    result: publicResult(last, tournament.discipline),
  };
}
export function eventDescription(t) {
  const detail =
    t.eventCover === 'mir-tankov'
      ? ['Бесплатно', 'Техника X уровня', 'Пресс-аккаунты']
      : [t.format, t.participation];
  return [...detail, t.prize || (t.eventCover === 'mir-tankov' ? 'Призы AULA и FragON' : null)]
    .filter(Boolean)
    .join(' · ');
}
export function registrationLink(t) {
  if (t?.status !== 'registration_open' || (t.authoritative && t.registration?.status !== 'open'))
    return null;
  try {
    const url = new URL(t.primaryAction?.target);
    if (url.protocol === 'https:' && url.hostname === 'forms.yandex.ru' && !url.username && !url.password)
      return url.href;
  } catch {}
  return null;
}
export function timeRemaining(until, now) {
  const delta = Date.parse(until) - Number(now);
  if (!Number.isFinite(delta) || delta <= 0) return null;
  const minutes = Math.ceil(delta / 60000);
  const days = Math.floor(minutes / 1440),
    hours = Math.floor((minutes % 1440) / 60);
  return [days ? days + ' дн.' : '', hours ? hours + ' ч' : '', minutes % 60 ? (minutes % 60) + ' мин' : '']
    .filter(Boolean)
    .join(' ');
}
