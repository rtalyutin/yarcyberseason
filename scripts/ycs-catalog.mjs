import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tournaments } from '../src/data/tournaments/index.js';
import registry from '../src/data/teams.json' with { type: 'json' };

// Stable namespace values for the original seven events, independent of title and dates.
// Future imports can supply these keys directly without being added to a second registry.
const keys = {
  'cs2-august-2026': ['cs2', 'ycs-2025-26'],
  'dota2-main-2026': ['dota2', 'ycs-2025-26'],
  'cs2-february-2026': ['cs2', 'ycs-2025-26'],
  'dota2-qual-2026': ['dota2', 'ycs-2025-26'],
  'dota2-autumn-2026': ['dota2', 'autumn-2026'],
  'cs2-lce-november-2026': ['cs2', 'lce-2026'],
  'mir-tankov-3x3-2026': ['mir-tankov', 'winter-2026-27'],
};
export function catalogInput(version, items = tournaments) {
  if (!Number.isSafeInteger(version) || version < 1)
    throw new Error('Provide an explicit catalogue version.');
  return {
    schemaVersion: 1,
    version,
    events: items.map((item) => {
      const [disciplineId, seasonId] = keys[item.id] || [item.disciplineId, item.seasonId];
      if (!disciplineId || !seasonId) throw new Error('Missing identifiers for ' + item.id);
      // Maps and IDs are required by the existing result readers. No captain state, assignments or registration records.
      const fields = [
        'id',
        'slug',
        'title',
        'discipline',
        'season',
        'summary',
        'dates',
        'status',
        'statusLabel',
        'catalogOnly',
        'leagueId',
        'teamLogos',
        'primaryAction',
        'participants',
        'stages',
        'results',
        'prizeDistribution',
      ];
      const tournament = structuredClone(
        Object.fromEntries(fields.filter((k) => item[k] !== undefined).map((k) => [k, item[k]])),
      );
      // Older tables include entrants who never got a match record. Use only a
      // reviewed tournament-specific binding from the original bundled source.
      // An incoming catalog (even with identical labels) supplies its own IDs.
      if (tournaments.includes(item)) {
        const bindings = new Map(
          registry.bindings.filter((b) => b.tournamentId === item.id).map((b) => [b.sourceName, b.teamId]),
        );
        for (const stage of tournament.stages) {
          for (const group of stage.groups || []) {
            for (const row of group.rows || []) {
              const known = bindings.get(row.team);
              if (!known) continue;
              if (row.teamId && row.teamId !== known) throw Error('Conflicting group binding in ' + item.id);
              row.teamId = known;
            }
          }
        }
      }
      return {
        disciplineId,
        seasonId,
        tournament,
        ...(item.eventCover === 'mir-tankov'
          ? {
              format: '3×3',
              participation: 'Бесплатно',
              prize: 'Клавиатуры и мыши AULA, кресло FragON для MVP',
            }
          : {}),
      };
    }),
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , version, destination] = process.argv;
  if (!destination) throw new Error('usage: node scripts/ycs-catalog.mjs VERSION OUTPUT.json');
  await writeFile(destination, JSON.stringify(catalogInput(Number(version))) + '\n', { flag: 'wx' });
}
