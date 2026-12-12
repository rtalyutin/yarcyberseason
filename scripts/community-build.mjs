import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCommunityModel, validateCommunity } from '../src/lib/community.js';
import { validatePublicRosters } from '../src/lib/rosters.js';
import { validateDataIntegrity } from '../src/lib/data-integrity.js';
import { reconcilePublications, teamCalendar } from '../src/lib/calendar.js';
import { archive, migrated } from './ycs-archive.mjs';
import { projectSnapshot } from '../src/api/ycs/projection.js';
import { withParticipants } from '../src/api/ycs/registry.js';
import { PUBLIC_ORIGIN } from '../src/lib/public-origin.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (name) => JSON.parse(readFileSync(resolve(root, name), 'utf8'));
const tournaments = readdirSync(resolve(root, 'src/data/tournaments')).filter((f) => f.endsWith('.json')).map((f) => read('src/data/tournaments/' + f));
const registry = read('src/data/teams.json');
const historicalRosters = read('src/data/team-rosters.json');
const currentRosters = read('src/data/team-rosters-autumn-2026.json');
const rosters = {
  schemaVersion: 1,
  sources: [...historicalRosters.sources, ...currentRosters.sources],
  records: [...historicalRosters.records, ...currentRosters.records],
};
const provenance = read('src/data/data-sources.json');
const errors = [...validateCommunity(tournaments, registry), ...validatePublicRosters(tournaments, registry, rosters), ...validateDataIntegrity(tournaments, registry, rosters, provenance)];
for (const name of readdirSync(resolve(root, 'src/data/tournaments')).filter((f) => f.endsWith('.json'))) {
  if (!provenance.files.some((file) => file.path === `src/data/tournaments/${name}`)) errors.push(`Missing tournament provenance: ${name}`);
}
if (errors.length) throw new Error(errors.join('\n'));
const model = buildCommunityModel(tournaments, registry, rosters);
const previous = read('src/data/calendar-publications.json');
const next = reconcilePublications([...model.matches.values()], previous, new Date().toISOString());
if (process.argv.includes('--sync')) {
  writeFileSync(resolve(root, 'src/data/calendar-publications.json'), JSON.stringify(next, null, 2) + '\n');
  console.log('Updated public calendar publication records. Include this file in the schedule change.');
} else {
  if (JSON.stringify(next) !== JSON.stringify(previous)) throw new Error('Schedule changed: run npm run calendar:sync and commit its publication records with the schedule.');
  if (!process.argv.includes('--check')) {
    const target = resolve(root, 'dist/client/calendars/teams');
    mkdirSync(target, { recursive: true });
    const items=migrated ? (archive?projectSnapshot(archive,tournaments):[]) : tournaments;
    const visible=migrated ? buildCommunityModel(items,withParticipants(registry,items),rosters) : model;
    const records=migrated ? reconcilePublications([...visible.matches.values()],{records:previous.records.filter(r=>visible.matches.has(r.matchKey))},archive?.generatedAt||new Date().toISOString()) : previous;
    for (const team of visible.teams.values()) writeFileSync(resolve(target, `${team.id}.ics`), teamCalendar(team, records, PUBLIC_ORIGIN));
    for (const [oldId, teamId] of visible.teamAliases) writeFileSync(resolve(target, `${oldId}.ics`), teamCalendar(visible.getTeam(teamId), records, PUBLIC_ORIGIN));
  }
  console.log(`Validated ${model.teams.size} team records and ${model.matches.size} matches; calendars ready.`);
}
