import { publicLink } from './community-routes.js';
export const hallKinds = {
  champion: 'Чемпионы',
  match: 'Легендарный матч',
  comeback: 'Камбэк',
  record: 'Рекорд',
  quote: 'Голоса ЯКС',
  meme: 'Мем сезона',
  story: 'Локальная история',
};
export const hallSections = {
  champions: 'Чемпионы',
  matches: 'Легендарные матчи и камбэки',
  records: 'Рекорды и игроки',
  voices: 'Голоса ЯКС и локальные истории',
};
export const hallGroup = {
  champion: 'champions',
  match: 'matches',
  comeback: 'matches',
  record: 'records',
  quote: 'voices',
  meme: 'voices',
  story: 'voices',
};
export const hallQuery = { discipline: '', season: '', section: '', story: '' };
export const hallPath = (story, values = {}) =>
  publicLink('/hall-of-fame', {
    season: values.season,
    discipline: values.discipline,
    section: values.section,
    story,
  });
export function showcase(items, query) {
  const current = items.filter(
    (v) =>
      (!query.discipline || v.disciplineId === query.discipline) &&
      (!query.season || v.seasonId === query.season),
  );
  const options = Object.entries(hallSections).filter(([id]) =>
    current.some((v) => hallGroup[v.kind] === id),
  );
  const scoped = current.filter((v) => !query.section || hallGroup[v.kind] === query.section);
  const featured = query.story ? scoped.find((v) => v.id === query.story) : scoped[0];
  const timeline = [...scoped].sort((a, b) => b.date.localeCompare(a.date) || a.position - b.position);
  return { featured, timeline, options };
}
