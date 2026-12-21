import { isDeepStrictEqual as same } from 'node:util';
import { tournaments } from '../../src/data/tournaments/index.js';
import registry from '../../src/data/teams.json' with { type: 'json' };
import {
  buildCommunityModel,
  flattenMatches,
  normalizeResult,
  teamSummary,
} from '../../src/lib/community.js';
import { getMatchBroadcastLinks } from '../../src/lib/broadcasts.js';
import { matchMvp, playerReport } from './mvp.mjs';
import { matchStandings, playoffMatch, simulate, teamStandings } from './standings.mjs';
import { audit, matchViews } from './audit.mjs';
import { digest, loadInputs, sourceFile } from './inputs.mjs';
import { selectTournaments } from './options.mjs';

export const rules = {
  results: ['src/lib/dota-results.js', 'applyDotaSnapshot', 'tests/dota-results.test.mjs'],
  result: ['src/lib/community.js', 'normalizeResult', 'tests/community.test.mjs'],
  team: ['src/lib/community.js', 'buildCommunityModel', 'tests/community-registration.test.mjs'],
  maps: ['src/lib/match-center.js', 'getMatchMapSlots', 'tests/match-center.test.mjs'],
  swiss: ['src/lib/swiss-seeding.js', 'getSwissStandings', 'tests/swiss-seeding.test.mjs'],
  seeding: ['src/lib/swiss-seeding.js', 'getPlayoffSeeding', 'tests/swiss-seeding.test.mjs'],
  playoffs: ['src/lib/swiss-seeding.js', 'getPlayoffView', 'tests/swiss-playoffs-render.test.mjs'],
  groups: ['src/lib/dota-results.js', 'updateDotaStandings', 'tests/dota-results.test.mjs'],
  mvp: ['src/lib/dota-match-mvp.js', 'getDotaSeriesMvp', 'tests/dota-series-mvp.test.mjs'],
  points: ['src/lib/dota-mvp.js', 'mvpContributions', 'tests/dota-mvp.test.mjs'],
  miniApp: ['src/telegram/data/model.js', 'buildMiniAppModel', 'tests/telegram-step6-matches.test.mjs'],
  organizer: ['src/lib/organizer-table.js', 'buildOrganizerTable', 'tests/organizer.test.mjs'],
  api: ['src/api/ycs/projection.js', 'projectSnapshot', 'tests/ycs-contract.test.mjs'],
  captain: [
    'Tg-mcp/ycs-dota/backend/captain-service.mjs',
    'createCaptainService',
    'Tg-mcp/test/ycs-captain.test.ts',
  ],
};

function resultOf(match) {
  const result = normalizeResult(match, match.discipline);
  return {
    status: match.status,
    confirmed: result.confirmed,
    technical: result.technical,
    score: result.score,
    sourceScore: result.sourceScore,
    scoreKind: match.scoreKind ?? null,
    winnerTeamId: result.winnerSide ? (match['team' + result.winnerSide + 'Id'] ?? null) : null,
  };
}

function summary(match) {
  return {
    id: match.id,
    stageId: match.stageId,
    roundId: match.roundId,
    team1: match.team1 ?? null,
    team1Id: match.team1Id ?? null,
    team2: match.team2 ?? null,
    team2Id: match.team2Id ?? null,
    ...resultOf(match),
  };
}

function overlayResult(inputs, match) {
  const { baseline, results } = inputs;
  const original = flattenMatches([baseline]).find((m) => m.id === match.id);
  const local = resultOf(original);
  const effective = resultOf(match);
  const incoming = results.data?.matches[match.id];
  const changed = !same(local, effective);
  const conflict =
    incoming &&
    (incoming.status !== effective.status ||
      !same([incoming.score1, incoming.score2], effective.sourceScore));
  const decision = !incoming
    ? results.data
      ? 'not_in_snapshot'
      : 'local'
    : conflict
      ? 'retained'
      : changed
        ? 'updated'
        : 'same_result';
  const evidence = changed ? incoming : original;
  const mapIds = (m) => (m.maps || []).map((map) => String(map.matchId ?? map.id));
  return {
    ...effective,
    source: changed ? (incoming?.source ?? 'snapshot') : (original.resultSource ?? null),
    confirmedAt: Number.isFinite(Date.parse(evidence?.confirmedAt))
      ? new Date(evidence.confirmedAt).toISOString()
      : null,
    decision,
    ...(incoming && {
      local,
      incoming: {
        status: incoming.status,
        score: [incoming.score1, incoming.score2],
        source: incoming.source ?? 'snapshot',
      },
      maps: { local: mapIds(original), incoming: mapIds(incoming), effective: mapIds(match) },
    }),
  };
}

function describeMatch(inputs, checked, id, detailed) {
  const { tournament, mvp } = inputs;
  const match = checked.views.web.get(id);
  return {
    id,
    tournamentId: tournament.id,
    round: match.roundTitle,
    stage: match.stageTitle,
    bestOf: match.bestOf ?? null,
    team1: match.team1 ?? null,
    team2: match.team2 ?? null,
    team1Id: match.team1Id ?? null,
    team2Id: match.team2Id ?? null,
    scheduledAt: match.scheduledAt ?? null,
    channels: getMatchBroadcastLinks(match).map((link) => link.platform),
    result: overlayResult(inputs, match),
    mvp: matchMvp(tournament, match, mvp, detailed),
    swiss: matchStandings(tournament, match, checked.table),
    playoff: playoffMatch(tournament, id),
    views: matchViews(checked.views, id),
  };
}

function describeTeam(tournament, table, id) {
  const team = buildCommunityModel([tournament], registry).getTeam(id);
  const { wins, losses, draws, technical } = teamSummary(team);
  const entry = team.entries.find((e) => e.tournament.id === tournament.id);
  return {
    tournamentId: tournament.id,
    teamId: team.id,
    team: entry?.displayName ?? team.name,
    placement: entry?.placement ?? null,
    division: entry?.division ?? null,
    totals: { wins, losses, draws, technical },
    swiss: teamStandings(table, team.id),
    matches: team.matches.map(summary),
  };
}

// Explicitly select the public envelope: an input can hold full roster records.
const metadata = ({ state, origin, revision, updatedAt, sha256, http }) => ({
  state,
  origin,
  revision,
  updatedAt,
  sha256,
  http,
});
export const exitCodes = { ok: 0, difference: 1, error: 2, incomplete: 3 };

export async function explain(options, { catalog = tournaments, fetcher } = {}) {
  const { selected, team } = selectTournaments(options, catalog);
  const report = {
    schemaVersion: 1,
    command: options.command,
    published: Boolean(options.published),
    ...(team && { team }),
    tournaments: [],
    findings: [],
    status: 'ok',
  };
  const used = new Set(selected.length ? ['result', 'organizer'] : []);
  if (team) used.add('team');
  for (const baseline of selected) {
    const inputs = await loadInputs(baseline, options, fetcher);
    const { tournament, results, mvp, peer } = inputs;
    const checked = await audit(inputs, options);
    const { checks, table, findings, matches } = checked;
    const event = {
      id: tournament.id,
      title: tournament.title,
      discipline: tournament.discipline,
      matchCount: matches.length,
      confirmedCount: matches.filter((m) => resultOf(m).confirmed).length,
      channels: matches.reduce((n, m) => n + getMatchBroadcastLinks(m).length, 0),
      sources: {
        web: { file: sourceFile(baseline.id), sha256: digest(baseline) },
        results: metadata(results),
        mvp: metadata(mvp),
        package: metadata(peer),
      },
      checks,
    };
    report.tournaments.push(event);
    if (checks.miniApp !== 'not_applicable') used.add('miniApp');
    if (options.api) used.add('api');
    if (checks.captain === 'checked') used.add('captain');
    if (table) for (const key of ['swiss', 'groups', 'seeding']) used.add(key);
    if (results.origin) used.add('results');
    const ambiguous = findings.some((f) => f.layer === 'source' && f.code === 'duplicate_match');
    if (!ambiguous) {
      if (options.command === 'tournament') {
        event.matches = matches.map(summary);
        event.swiss = table;
      }
      if (team) event.team = describeTeam(tournament, table, team.id);
      if (options.player) {
        if (mvp.data || !options.published) report.player = playerReport(mvp.data, options.id);
        used.add('points');
      } else if (['mvp', 'match', 'impact'].includes(options.command)) {
        report.match = describeMatch(inputs, checked, options.id, options.command === 'mvp');
        if (report.match.playoff) used.add('playoffs');
        used.add('maps');
        if (tournament.discipline === 'Dota 2') used.add('mvp');
        if (options.command === 'mvp' && mvp.data) used.add('points');
        if (options.command === 'impact') report.impact = simulate(tournament, options.id, options.score);
      }
    }
    report.findings.push(...findings.map((f) => ({ tournamentId: tournament.id, ...f })));
  }
  report.references = Object.fromEntries(
    [...used].map((key) => {
      const [file, rule, test] = rules[key];
      return [key, { file, rule, test }];
    }),
  );
  report.firstDifference = report.findings.find((f) => f.level === 'error') ?? null;
  report.status = report.firstDifference
    ? 'difference'
    : report.findings.some((f) => f.level === 'incomplete')
      ? 'incomplete'
      : 'ok';
  return report;
}
