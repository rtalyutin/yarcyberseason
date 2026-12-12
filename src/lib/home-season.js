import { getTournamentModel, getTournamentOutcome } from './tournament.js';
import { matchKey } from './community.js';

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
  const final = list.recent[0] || list.completed[0] || null;
  const intro = next || list.playing[0] || null;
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
    liveGames,
    playing: list.playing,
    offSeason: !notices.length && !list.recent.length,
    history: tournaments.filter((t) => !notices.some((e) => e.id === t.id) && getTournamentOutcome(t)),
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
