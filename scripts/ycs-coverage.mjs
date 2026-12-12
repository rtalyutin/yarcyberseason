import { readFile, writeFile } from 'node:fs/promises';
import { rosters } from '../src/data/rosters.js';
import teams from '../src/data/teams.json' with { type: 'json' };
import { getTournamentModel } from '../src/lib/tournament.js';
import { normalizeResult } from '../src/lib/community.js';
import { catalogInput } from './ycs-catalog.mjs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function coverage() {
  const events = catalogInput(1).events;
  return events
    .map(({ disciplineId, seasonId, tournament: t }) => {
      const squads = rosters.records.filter((r) => r.tournamentId === t.id);
      const matches = getTournamentModel(t).matches;
      const groups = t.results?.divisions || [t.results];
      const aliases = teams.bindings.filter((b) => b.tournamentId === t.id);
      const places = groups.flatMap((g) => g?.placements || []);
      const teamIds = new Set([
        ...aliases.map((a) => a.teamId),
        ...(t.participants || []).map((p) => p.teamId),
      ]);
      return {
        tournamentId: t.id,
        disciplineId,
        seasonId,
        knownTeams: teamIds.size,
        fixtures: matches.length,
        officialPlacements: places.length,
        confirmedResults: matches.filter((m) => normalizeResult(m, t.discipline).confirmed).length,
        distinctTeamsWithRoster: new Set(squads.map((s) => s.teamId)).size,
        listedMembers: squads.reduce((n, r) => n + r.members.length, 0),
        sourceCount: new Set(squads.map((r) => r.sourceId)).size,
        rosterEvidence: squads.length ? 'listed_only' : 'unavailable',
        matchesWithMapReferences: matches.filter((m) => m.mapLinks?.length || m.maps?.length).length,
        verifiedIndividualLinks: 0,
      };
    })
    .sort((a, b) => a.tournamentId.localeCompare(b.tournamentId, 'en'));
}

// Only explicitly published roster sources. Never run this during an HTTP request.
// An external organizer must check identity, actual play and permission separately.
export function rosterCandidates(allowed, events = catalogInput(1).events) {
  const valid = new Map(events.map((e) => [e.tournament.id, e]));
  return rosters.records
    .filter((r) => valid.has(r.tournamentId) && allowed.includes(r.sourceId))
    .flatMap((r) =>
      r.members.map((member, i) => ({
        source: r.sourceId,
        sourceKey: [r.tournamentId, r.teamId, r.sourceId, i].join('/'),
        tournamentId: r.tournamentId,
        teamId: r.teamId,
        displayName: member.name,
        role: member.role,
        evidence: 'listed',
        matchIds: [],
      })),
    );
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, file, ...sources] = process.argv.slice(2);
  if (command === '--candidates') {
    if (!file || !sources.length) throw Error('Explicit isolated output and approved sources required');
    const data = rosterCandidates(sources);
    await writeFile(file, JSON.stringify(data) + '\n', { flag: 'wx', mode: 0o600 });
    console.log('Unverified rows', data.length);
  } else {
    const content = JSON.stringify(coverage(), null, 2) + '\n',
      path = new URL('../docs/ycs/coverage.json', import.meta.url);
    if (command === '--write') await writeFile(path, content);
    else if (content !== (await readFile(path, 'utf8')))
      throw Error('Refresh coverage using --write after source review');
    console.log('Verified source inventory for', coverage().length, 'events');
  }
}
