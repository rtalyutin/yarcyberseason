export const reasons = {
  technical: 'Технический исход',
  bye: 'Пропуск',
  postponed: 'Перенос',
  cancelled: 'Отмена',
  unconfirmed: 'Нет подтверждённого результата',
  duplicate: 'Повтор записи',
  'unknown-opponent': 'Неизвестный соперник',
  'invalid-winner': 'Победитель не подтверждён',
  'invalid-draw': 'Исход ничьей требует сверки',
  'draw-not-final': 'Ничья требует переигровки',
  'order-unverified': 'Неизвестен порядок игр',
  'incomplete-order': 'Не все даты установлены',
  simultaneous: 'Совпадает время начала',
  'unknown-season': 'Не определён сезон',
  'test-event': 'Тестовое событие',
  'outside-scope': 'Вне зачёта',
  'conflicting-results': 'Расхождение результатов',
  'identity-conflict': 'Не подтверждены команды',
  'rules-unavailable': 'Нет правил начисления',
  'no-official-place': 'Место не опубликовано',
  'unapproved-division': 'Дивизион вне зачёта',
  'unknown-points': 'Нет оценки этого места',
};
export const formatNumber = (value) =>
  value == null ? '—' : Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 8 });
export const delta = (value) => (value > 0 ? '+' : '') + formatNumber(value);
export const humanDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Europe/Moscow',
      })
    : 'Дата уточняется';
export const seasonName = (events, id) => events.find((e) => e.seasonId === id)?.season || id;
export const gamesOf = (items) => [
  ...new Map(items.filter((e) => e.disciplineId).map((e) => [e.disciplineId, e.discipline])),
];
export const seasonsOf = (items) => [
  ...new Map(items.filter((e) => e.seasonId).map((e) => [e.seasonId, e.season || e.seasonId])),
];
export const seasonQuery = { discipline: '', season: '' };
export const matchesPeriod = (h, q) =>
  (!q.discipline || h.disciplineId === q.discipline) && (!q.season || h.seasonId === q.season);
export function initials(label) {
  return [
    ...label
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => Array.from(p)[0])
      .join(''),
  ]
    .join('')
    .toLocaleUpperCase('ru-RU');
}
export const awardKinds = {
  champion: 'Чемпионство',
  podium: 'Призовое место',
  mvp: 'Официальный MVP',
  record: 'Рекорд',
  hall: 'Зал славы',
};
export const achievementText = (item, url) =>
  [
    item.title + ' · ' + item.name,
    item.discipline + ' · ' + item.tournament,
    item.condition + (item.partial ? ' — среди учтённых матчей' : ''),
    humanDate(item.date),
    url,
  ].join('\n');
export const teamOutcome = (m, teamId) => {
  if (!m) return null;
  if (!m.resultConfirmed)
    return ['live', 'scheduled', 'upcoming', 'planned'].includes(m.status) ? 'next' : null;
  if (
    m.technical ||
    m.status === 'walkover' ||
    ['walkover', 'bye', 'series_forfeit', 'double_no_show'].includes(m.outcome)
  )
    return 'technical';
  if (m.outcome === 'draw') return 'draw';
  return m.winnerTeamId ? (m.winnerTeamId === teamId ? 'won' : 'lost') : null;
};
