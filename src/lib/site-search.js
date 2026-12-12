import { matchPath, teamPath } from './community.js';

// The query never leaves the tab. Only the current public projection is searchable.
const normalized = (value) =>
  String(value || '')
    .normalize('NFKC')
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export function searchPublic(query, tournaments, community, limit = 12) {
  const needle = normalized(query.slice(0, 100));
  const words = needle.split(' ');
  const entries = [];
  const add = (name, detail, href, tags = []) => {
    const title = normalized(name);
    const full = normalized([name, detail, ...tags].join(' '));
    if (!title || !words.every((w) => full.includes(w))) return;
    entries.push({
      name,
      detail,
      href,
      rank: title === needle ? 0 : title.startsWith(needle) ? 1 : title.includes(needle) ? 2 : 3,
    });
  };
  for (const t of tournaments) {
    add(
      t.title,
      ['Турнир', t.discipline, t.season || t.dates?.display].filter(Boolean).join(' · '),
      '/tournaments/' + encodeURIComponent(t.slug),
      [t.dates?.display, t.statusLabel],
    );
  }
  if (needle) {
    for (const team of community.teams.values()) {
      if (!team.entries.length && !team.matches.length) continue;
      add(
        team.name,
        'Команда · ' +
          [
            ...new Set(
              team.entries.map((e) => e.tournament.discipline).concat(team.matches.map((m) => m.discipline)),
            ),
          ].join(', '),
        teamPath(team.id),
        team.entries.map((e) => e.displayName),
      );
    }
    for (const m of community.matches.values()) {
      if (!m.team1 && !m.team2) continue;
      add(
        [m.team1 || 'Уточняется', m.team2 || 'Уточняется'].join(' — '),
        ['Матч', m.tournamentTitle, m.roundTitle].filter(Boolean).join(' · '),
        matchPath(m),
        [m.discipline, m.stageTitle],
      );
    }
  }
  entries.sort((a, b) => a.rank - b.rank);
  return { items: entries.slice(0, limit), count: entries.length };
}
