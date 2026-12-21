import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempDisposable, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseOptions } from '../scripts/explain/options.mjs';
import { explain } from '../scripts/explain/report.mjs';
import { formatReport } from '../scripts/explain/format.mjs';
import { audit } from '../scripts/explain/audit.mjs';
import { loadInputs } from '../scripts/explain/inputs.mjs';
import { tournaments } from '../src/data/tournaments/index.js';
import { declaredMatches } from '../src/lib/data-integrity.js';
import { buildMvpSnapshot, scoreMvpMetrics } from '../src/lib/dota-mvp.js';
import { collectDotaResults } from '../src/lib/dota-import.js';
import { DOTA_RESULTS_URL } from '../src/lib/dota-results.js';
import { dotaMvpUrl } from '../src/lib/dota-mvp-client.js';

const autumn = tournaments.find((t) => t.id === 'dota2-autumn-2026');
const id = 'dota-autumn-swiss-r2-07';
const mixed = 'dota-autumn-swiss-r3-02';
const at = '2026-10-25T18:00:00.000Z';
const inspect = (args, deps) => explain(parseOptions(args), deps);
const results = () => collectDotaResults(autumn, [], null, new Date(at)).snapshot;

async function json(folder, data, name = 'test.json') {
  const path = join(folder, name);
  await writeFile(path, JSON.stringify(data), { flag: 'wx' });
  return path;
}

function syntheticMvp() {
  const fixture = declaredMatches(autumn).find((m) => m.id === mixed);
  const records = fixture.maps.map((map) => ({
    matchId: map.matchId,
    fixtureId: mixed,
    status: 'ready',
    players: Array.from({ length: 10 }, (_, i) => {
      const side = i < 5 ? 1 : 2;
      const metrics = { K: i < 2 ? 1 : 0, A: 0, L: 0, D: 0, T: 0, H: 0, C: 0, V: 0, S: 0 };
      return {
        accountId: String(i + 1),
        heroId: i + 1,
        nickname: 'Synthetic private text',
        teamId: fixture['team' + side + 'Id'],
        teamName: fixture['team' + side],
        metrics,
        scoreExact: scoreMvpMetrics(metrics),
      };
    }),
  }));
  return buildMvpSnapshot(records, {
    tournamentId: autumn.id,
    leagueId: autumn.leagueId,
    revision: 7,
    updatedAt: at,
  });
}

test('repeated ID is reported before secondary failures; never pick a duplicate as the answer', async () => {
  const t = structuredClone(autumn);
  const round = t.stages[0].rounds[1];
  round.matches.push(structuredClone(round.matches.find((m) => m.id === id)));
  const before = structuredClone(t);
  const report = await inspect(['match', id], { catalog: [t] });
  assert.equal(report.status, 'difference');
  assert.equal(report.findings[0].code, 'duplicate_match');
  assert.equal(report.findings[0].matchId, id);
  assert.equal(report.findings[0].count, 2);
  assert.equal(report.match, undefined);
  assert.equal(report.tournaments[0].checks.miniApp, 'rejected');
  const fummo = report.findings.find((f) => f.layer === 'groups' && f.teamId.endsWith('-fummo'));
  assert.deepEqual(fummo.web, [2, 3]);
  assert.deepEqual(fummo.actual, [3, 3]);
  assert.deepEqual(t, before);
});

test('compare notices a missing fixture, changed score and lost channel without printing raw URLs', async () => {
  const inputs = await loadInputs(autumn, {});
  const data = structuredClone(autumn);
  inputs.peer = { state: 'available', data };
  const round = data.stages[0].rounds[0];
  const missing = round.matches.pop();
  const linked = round.matches.find((m) => m.broadcastLinks?.twitch);
  delete linked.broadcastLinks;
  const edited = declaredMatches(data).find((m) => m.id === id);
  edited.score2 = 0;
  edited.note = 'Synthetic private text';
  const { findings } = await audit(inputs);
  assert.ok(findings.some((f) => f.matchId === missing.id && f.code === 'missing_match'));
  assert.deepEqual(findings.find((f) => f.matchId === id).fields, ['score2']);
  assert.ok(findings.some((f) => f.matchId === linked.id && f.fields.includes('broadcastLinks')));
  assert.doesNotMatch(JSON.stringify(findings), /Synthetic private text|https:/);
});

test('a valid conflicting snapshot cannot erase an organizer decision; partial input preserves other fixtures', async () => {
  await using tmp = await mkdtempDisposable(join(tmpdir(), 'explain-source-'));
  const data = results();
  const entry = data.matches[id];
  Object.assign(entry, { score1: 1, score2: 0, winnerTeamId: entry.team1Id });
  const file = await json(tmp.path, data);
  const report = await inspect(['match', id, '--results', file]);
  const result = report.match.result;
  assert.equal(result.decision, 'retained');
  assert.deepEqual(result.incoming.score, [1, 0]);
  assert.deepEqual(result.score, [0, 1]);
  assert.equal(report.tournaments[0].sources.results.revision, data.revision);
  const other = await inspect(['match', 'dota-autumn-swiss-r1-01', '--results', file]);
  assert.equal(other.match.result.decision, 'not_in_snapshot');
  assert.equal(other.match.result.confirmed, true);
  assert.doesNotMatch(JSON.stringify(report), /confirmationSource|organizer-message|explain-source-/);
});

test('Dota MVP sums exact contributions over two actual maps, preserves ties and excludes a technical third', async () => {
  await using tmp = await mkdtempDisposable(join(tmpdir(), 'explain-mvp-'));
  const data = syntheticMvp();
  const path = await json(tmp.path, data);
  const report = await inspect(['mvp', mixed, '--mvp', path]);
  const mvp = report.match.mvp;
  assert.equal(mvp.final, true);
  assert.equal(mvp.leaders.length, 2);
  assert.equal(mvp.playedMapCount, 2);
  assert.equal(mvp.maps[2].state, 'not-played');
  assert.deepEqual(mvp.pendingMapNumbers, []);
  assert.deepEqual(mvp.leaders[0].total, { numerator: '2', denominator: '3', display: '0.67' });
  assert.equal(mvp.leaders[0].records[0].contributions.combat.denominator, '3');
  const player = await inspect(['mvp', '1', '--mvp', path]);
  assert.deepEqual(player.player.total, mvp.leaders[0].total);
  assert.equal(player.player.records.length, 2);
  assert.doesNotMatch(
    JSON.stringify([report, player]) + formatReport(report),
    /Synthetic private text|accountId|steamId|nickname|explain-mvp-/,
  );
  data.players[0].records[0].scoreExact.numerator = '42';
  await assert.rejects(inspect(['mvp', mixed, '--mvp', await json(tmp.path, data, 'bad.json')]), {
    code: 'invalid_mvp',
  });
});

test('public snapshot fetches are explicit, bounded and independent, with no redirects or retry', async () => {
  const calls = [];
  const snapshots = new Map([
    [DOTA_RESULTS_URL, results()],
    [dotaMvpUrl(autumn.id), syntheticMvp()],
  ]);
  const fetcher = async (url, options) => {
    calls.push(url);
    assert.equal(options.method, 'GET');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.headers, undefined);
    return Response.json(snapshots.get(url));
  };
  await inspect(['match', mixed], { fetcher });
  assert.deepEqual(calls, []);
  const report = await inspect(['match', mixed, '--published'], { fetcher });
  assert.deepEqual(calls.sort(), [...snapshots.keys()].sort());
  assert.equal(report.status, 'ok');
  assert.equal(report.match.mvp.final, true);
  assert.equal(report.tournaments[0].sources.mvp.revision, 7);
  assert.equal(report.tournaments[0].sources.results.revision, 1);
});

test('missing, denied, truncated and invalid responses never replace the local input or expose response data', async () => {
  for (const [response, state, status] of [
    [() => new Response(null, { status: 404 }), 'missing', 'incomplete'],
    [() => new Response('Synthetic private text', { status: 403 }), 'unavailable', 'incomplete'],
    [() => new Response('Synthetic private text', { status: 206 }), 'unavailable', 'incomplete'],
    [
      () => {
        throw new Error('Synthetic private text');
      },
      'unavailable',
      'incomplete',
    ],
    [() => Response.json(null), 'invalid', 'difference'],
    [() => Response.json({ ...results(), matches: null }), 'invalid', 'difference'],
  ]) {
    const report = await inspect(['match', id, '--published'], {
      fetcher: async (url) => (url === DOTA_RESULTS_URL ? response() : Response.json(syntheticMvp())),
    });
    assert.equal(report.status, status);
    assert.equal(report.tournaments[0].sources.results.state, state);
    assert.equal(report.tournaments[0].sources.mvp.state, 'available');
    assert.deepEqual(report.match.result.score, [0, 1]);
    assert.doesNotMatch(JSON.stringify(report), /Synthetic private text/);
  }
});

test('an ambiguous cross-event ID requires explicit tournament selection', async () => {
  const another = structuredClone(autumn);
  another.id = 'synthetic';
  const catalog = [autumn, another];
  await assert.rejects(inspect(['match', id], { catalog }), { code: 'ambiguous_match' });
  const report = await inspect(['match', id, '--tournament', autumn.id], { catalog });
  assert.equal(report.match.tournamentId, autumn.id);
});

test('impact does not change the tournament, transitions or subsequently calculated results', async () => {
  const before = structuredClone(autumn);
  const without = await inspect(['impact', id]);
  assert.equal(without.impact.score, null);
  assert.equal(without.impact.complete, false);
  const playoff = await inspect(['impact', 'upper-1', '--score', '0:2']);
  assert.equal(playoff.impact.destinations.length, 2);
  assert.ok(playoff.impact.destinations.every((d) => d.published !== d.projected));
  assert.deepEqual(autumn, before);
  assert.deepEqual((await inspect(['match', id])).match.result.score, [0, 1]);
});

test('team profile totals and Swiss records use distinct definitions of technical results', async () => {
  const report = await inspect(['team', 'dota2-autumn-2026-fummo']);
  const { team } = report.tournaments[0];
  assert.deepEqual(team.totals, { wins: 1, losses: 3, draws: 0, technical: 1 });
  assert.deepEqual([team.swiss.won, team.swiss.lost, team.swiss.buchholz], [2, 3, 0]);
  assert.equal(team.swiss.opponents.length, 5);
  assert.equal(team.swiss.seed, null);
  assert.equal(team.matches.filter((m) => m.id === id).length, 1);
});

test('failed public MVP retrieval is distinguished from a valid empty player list', async () => {
  const request = (response) =>
    inspect(['mvp', '1', '--published'], {
      fetcher: async (url) => (url === DOTA_RESULTS_URL ? Response.json(results()) : response),
    });
  const denied = await request(new Response(null, { status: 403 }));
  assert.equal(denied.status, 'incomplete');
  assert.equal(denied.player, undefined);
  assert.equal(denied.tournaments[0].sources.mvp.state, 'unavailable');
  const empty = buildMvpSnapshot([], { tournamentId: autumn.id, leagueId: autumn.leagueId, updatedAt: at });
  await assert.rejects(request(Response.json(empty)), { code: 'unknown_player' });
});

test('reject invalid simulation options before reading any snapshot', async () => {
  let calls = 0;
  await assert.rejects(
    inspect(['impact', id, '--score', '2:0', '--published'], {
      fetcher: async () => {
        calls++;
        return Response.json(null);
      },
    }),
    { code: 'invalid_score' },
  );
  assert.equal(calls, 0);
});
