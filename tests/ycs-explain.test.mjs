import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tournaments } from '../src/data/tournaments/index.js';
import { getTournamentModel } from '../src/lib/tournament.js';

const cli = fileURLToPath(new URL('../scripts/ycs-explain.mjs', import.meta.url));
const id = 'dota-autumn-swiss-r2-07';
const fummo = 'dota2-autumn-2026-fummo';
const liqa = 'dota2-autumn-2026-liqa-sto';

function run(args, expected = 0) {
  const result = spawnSync(process.execPath, [cli, ...args, '--json'], { encoding: 'utf8', timeout: 15000 });
  assert.equal(result.status, expected, result.stderr || result.stdout.slice(0, 1000));
  assert.equal(result.stderr, '');
  return JSON.parse(result.stdout);
}

test('match explains an organizer walkover without a played map or MVP and without contacting production', () => {
  const report = run(['match', id]);
  assert.equal(report.status, 'ok');
  assert.equal(report.published, false);
  assert.equal(report.match.id, id);
  assert.equal(report.match.result.source, 'organizer');
  assert.deepEqual(report.match.result.score, [0, 1]);
  assert.equal(report.match.result.winnerTeamId, fummo);
  assert.equal(report.match.mvp.reason, 'no-played-series');
  assert.equal(report.match.mvp.playedMapCount, 0);
  assert.deepEqual(report.match.mvp.leaders, []);
  assert.equal(report.match.views.miniApp.status, 'walkover');
  assert.equal(report.match.views.organizer.status, 'walkover');
  assert.deepEqual(
    report.match.swiss.map((r) => [
      r.teamId,
      r.before.won,
      r.before.lost,
      r.after.won,
      r.after.lost,
      r.current.won,
      r.current.lost,
    ]),
    [
      [liqa, 0, 1, 0, 2, 0, 3],
      [fummo, 0, 1, 1, 1, 2, 3],
    ],
  );
});

test('impact is a counterfactual on a copy, with no silent rewrites of later pairs', () => {
  const report = run(['impact', id, '--score', '1:0']);
  assert.equal(report.impact.simulated, true);
  assert.equal(
    report.impact.conflicts.some((c) => c.teamId === fummo),
    true,
  );
  const delta = report.impact.changes.find((c) => c.teamId === fummo);
  assert.deepEqual([delta.before.won, delta.after.won], [2, 1]);
  assert.deepEqual(report.match.result.score, [0, 1]);
});

test('CLI refuses an impossible score and unknown match without a stack or input echo', () => {
  assert.equal(run(['impact', id, '--score', '2:1'], 2).error.code, 'invalid_score');
  const invalid = run(['match', 'not-a-real-match'], 2);
  assert.equal(invalid.error.code, 'unknown_match');
  assert.doesNotMatch(JSON.stringify(invalid), /not-a-real-match|file:\/\//);
});

test('JSON-only invocation covers the full catalog, keeping empty events separate from errors', () => {
  const overview = run([]);
  assert.deepEqual(
    overview.tournaments.map((t) => [t.id, t.matchCount]),
    tournaments.map((t) => [t.id, getTournamentModel(t).matches.filter((m) => m.published !== false).length]),
  );
  const empty = run(['tournament', 'mir-tankov-3x3-2026']).tournaments[0];
  assert.deepEqual(empty.matches, []);
  assert.equal(empty.swiss, null);
  assert.equal(empty.checks.miniApp, 'not_applicable');
});

test('a known team without entries has an empty history, distinct from an unknown ID', () => {
  const withdrawn = 'dota2-autumn-2026-leto-jr';
  const history = run(['team', withdrawn]);
  assert.equal(history.status, 'ok');
  assert.deepEqual(history.team, { id: withdrawn, name: 'Leto Jr', tournamentId: null });
  assert.deepEqual(history.tournaments, []);
  const scoped = run(['team', fummo, '--tournament', 'mir-tankov-3x3-2026']);
  assert.equal(scoped.team.tournamentId, 'mir-tankov-3x3-2026');
  assert.deepEqual(scoped.tournaments, []);
});

test('short form, Dota playoffs and CS2 use their real data paths', () => {
  const match = run(['upper-1']).match;
  assert.equal(match.playoff.slots[0].source, 'published');
  assert.equal(match.playoff.winnerTo.matchId, 'upper-5');
  const cs = run(['mvp', 'cs2-group-01']).match;
  assert.equal(cs.mvp.status, 'per-map');
  assert.equal(cs.swiss.length, 0);
});

test('an explicitly missing API is an incomplete check rather than a passing comparison', () => {
  const report = run(['compare', 'dota2-autumn-2026', '--api', './nonexistent-peer'], 3);
  assert.equal(report.status, 'incomplete');
  assert.equal(report.tournaments[0].checks.api, 'unavailable');
  assert.equal(report.tournaments[0].checks.miniApp, 'checked');
  assert.ok(report.findings.some((f) => f.code === 'peer_unavailable'));
  assert.doesNotMatch(JSON.stringify(report), /nonexistent-peer/);
});

test('bad flags, wrong sources and unsupported simulations fail before any public read', () => {
  for (const [args, code] of [
    [['team', 'missing-team'], 'unknown_team'],
    [['tournament', 'unknown'], 'unknown_tournament'],
    [['match', id, '--score', '1:0'], 'usage'],
    [['impact', 'upper-1', '--score', '1:1'], 'invalid_score'],
    [['impact', 'cs2-group-01'], 'unsupported_impact'],
    [['match', id, '--results', 'missing.json', '--published'], 'usage'],
    [['match', id, '--results', 'missing.json'], 'missing_results'],
    [['match', 'cs2-group-01', '--published'], 'wrong_source'],
    [['match', id, '--mvp', 'x', '--mvp', 'y'], 'usage'],
  ])
    assert.equal(run(args, 2).error.code, code, args.join(' '));
});
