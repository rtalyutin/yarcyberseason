// Every newly migrated public path and link uses these patterns. No profile details
// are embedded in static metadata and the old one-time /player/profile stays separate.
export const sections = [
  {
    path: '/stories',
    label: 'Истории',
    description: 'Спортивные истории ЯрКиберСезона с протоколами матчей и ссылками на источники.',
    detail: 'История турнира',
  },
  {
    path: '/players',
    label: 'Игроки',
    description: 'Подтверждённые выступления, команды и результаты игроков ЯрКиберСезона.',
    detail: 'Профиль игрока',
  },
  {
    path: '/rankings',
    label: 'Рейтинг',
    description: 'Рейтинг команд и очки игроков по дисциплинам и сезонам. История расчёта.',
  },
  {
    path: '/hall-of-fame',
    label: 'Зал славы',
    description: 'Чемпионы, легендарные матчи, рекорды и голоса ЯрКиберСезона.',
  },
  {
    path: '/achievements',
    label: 'Достижения',
    description: 'Победы, призовые места и достижения участников ЯрКиберСезона.',
    detail: 'Карточка достижения',
  },
];
export function communityRoute(path) {
  const [prefix, part, id, ...tail] = path.replace(/\/+$/, '').split('/');
  if (prefix || tail.length || (id && !/^[a-z0-9][a-z0-9-]{0,127}$/.test(id))) return null;
  const section = sections.find((s) => s.path === '/' + part && (!id || s.detail));
  return section ? { ...section, id: id || null } : null;
}
export function detailHref(kind, id) {
  if (
    !/^[a-z0-9][a-z0-9-]{0,127}$/.test(id) ||
    !['players', 'teams', 'achievements', 'stories'].includes(kind)
  )
    throw new Error('Invalid public path');
  return '/' + kind + '/' + id;
}
export const personPath = (type, id) => detailHref(type === 'player' ? 'players' : 'teams', id);
export const tournamentPath = (event) => '/tournaments/' + event.slug;
export const sportPath = (event, id) => tournamentPath(event) + (id ? '/matches/' + id : '?section=results');
export const publicLink = (root, values) => {
  const filters = new URLSearchParams(Object.entries(values).filter(([, v]) => v));
  return root + (filters.size ? '?' + filters : '');
};
