import { exactStart, matchKey, matchStates } from './community.js';
import { filterDate } from './public-search.js';
import { getMoscowDate } from './home-board.js';

export const calendarFilters = { date: '', game: '', tournament: '', status: '', team: '' };
export function disciplineId(t) {
  return (
    t.disciplineId ||
    { 'Counter-Strike 2': 'cs2', 'Dota 2': 'dota2', 'Мир танков': 'mir-tankov' }[t.discipline] ||
    t.id
  );
}
const fold = (value) =>
  String(value || '')
    .trim()
    .normalize('NFKC')
    .toLocaleLowerCase('ru-RU');
const day = (value) => filterDate(value) || null;
export const groups = [
  ['live', 'Сейчас'],
  ['next', 'Далее'],
  ['pending', 'Время уточняется'],
  ['changes', 'Изменения расписания'],
  ['finished', 'Завершены'],
  ['history', 'Архив без точного времени'],
];
export function calendarModel(tournaments, matches, filters = calendarFilters, now = Date.now()) {
  const today = getMoscowDate(now);
  const eventById = new Map(tournaments.map((t) => [t.id, t]));
  const filtered = new Map();
  const dates = new Set();
  for (const match of matches) {
    const t = eventById.get(match.tournamentId);
    if (!t) continue;
    const time = exactStart(match.scheduledAt);
    const date = time ? getMoscowDate(time) : day(match.date);
    const at = time ? Date.parse(time) : null;
    const ended = match.result?.confirmed === true;
    const changed = ['postponed', 'cancelled'].includes(match.status);
    const stale =
      !ended &&
      !changed &&
      match.status === 'scheduled' &&
      ((date && date < today) || (t.dates?.end && t.dates.end < today));
    const status = stale ? 'unknown' : match.status in matchStates ? match.status : 'unknown';
    const group = changed
      ? 'changes'
      : ended
        ? time
          ? 'finished'
          : 'history'
        : status === 'live'
          ? 'live'
          : status === 'scheduled' && at !== null && at >= now
            ? 'next'
            : 'pending';
    if (
      (filters.game && disciplineId(t) !== filters.game) ||
      (filters.tournament && t.id !== filters.tournament) ||
      (filters.status && status !== filters.status) ||
      (filters.team && ![match.team1, match.team2].some((s) => fold(s).includes(fold(filters.team))))
    )
      continue;
    if (date && group !== 'changes' && !stale) dates.add(date);
    if (filters.date && filters.date !== date) continue;
    const key = matchKey(match.tournamentId, match.id);
    filtered.set(key, { key, match, t, date, at, status, group, stale });
  }
  const visible = [...filtered.values()];
  const rows = groups
    .map(([id, title]) => {
      const rows = visible.filter((m) => m.group === id);
      const reverse = ['finished', 'history'].includes(id) ? -1 : 1;
      rows.sort((a, b) => {
        if (a.at !== null && b.at !== null) return reverse * (a.at - b.at) || a.key.localeCompare(b.key);
        if (a.date && b.date) return reverse * a.date.localeCompare(b.date) || a.key.localeCompare(b.key);
        return Number(!a.date) - Number(!b.date) || a.key.localeCompare(b.key);
      });
      return { id, title, rows };
    })
    .filter((g) => g.rows.length);
  const base = filters.date || today;
  const future = [...dates].filter((d) => d > base).sort()[0];
  const waiting = tournaments.filter(
    (t) =>
      (!filters.game || disciplineId(t) === filters.game) &&
      (!filters.tournament || t.id === filters.tournament) &&
      ['upcoming', 'registration_open', 'registration_closed', 'active'].includes(t.status) &&
      (!t.dates?.end || t.dates.end >= today) &&
      !matches.some((m) => m.tournamentId === t.id),
  );
  return { today, hasDate: dates.has(base), future, waiting, rows, total: visible.length };
}
export function outcomeText(m) {
  if (m.outcome === 'double_no_show') return 'Обоюдная неявка';
  if (m.status === 'bye') return 'Проход без игры';
  if (m.result?.technical) return 'Технический исход';
  if (m.status === 'completed' && !m.result?.confirmed) return 'Итог уточняется';
  return matchStates[m.status] || matchStates.unknown;
}
