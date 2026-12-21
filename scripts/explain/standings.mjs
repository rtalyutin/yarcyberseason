import { getSwissRecordState } from '../../src/lib/swiss-presentation.js';
import { getSwissStandings, getPlayoffSeeding, getPlayoffView } from '../../src/lib/swiss-seeding.js';
import { autumn, requireInput } from './options.mjs';

const swissStage = (t) => t.stages.find((s) => s.type === 'swiss' && s.ranking === 'buchholz');
const playoffStage = (t, swiss) => t.stages.find((s) => s.seeding?.sourceStageId === swiss.id);
const through = (t, stage, count) => getSwissStandings(t, { ...stage, rounds: stage.rounds.slice(0, count) });
const record = ({ won, lost, buchholz }) => ({ won, lost, buchholz });

export function standings(tournament) {
  const stage = swissStage(tournament);
  if (!stage) return null;
  const playoff = playoffStage(tournament, stage);
  const seeding = playoff && getPlayoffSeeding(tournament, playoff);
  const rows = seeding?.rows ?? getSwissStandings(tournament, stage);
  return {
    complete: seeding?.complete ?? null,
    drawKnown: seeding?.drawKnown ?? null,
    rows: rows.map((row, i) => ({
      ...row,
      position: i + 1,
      state: getSwissRecordState(row.won, row.lost).kind,
      seed: seeding?.entrants.find((e) => e.teamId === row.teamId)?.seed ?? null,
    })),
  };
}

export function matchStandings(tournament, match, table) {
  const stage = swissStage(tournament);
  const index = stage?.rounds.findIndex((r) => r.matches.some((m) => m.id === match.id)) ?? -1;
  if (index < 0) return [];
  const before = through(tournament, stage, index);
  const after = through(tournament, stage, index + 1);
  // Round prefixes show the published sporting order, not a reconstruction of wall-clock history.
  return [match.team1Id, match.team2Id].flatMap((teamId) => {
    const row = table.rows.find((r) => r.teamId === teamId);
    if (!row) return [];
    return [
      {
        teamId,
        team: row.team,
        before: record(before.find((r) => r.teamId === teamId)),
        after: record(after.find((r) => r.teamId === teamId)),
        current: record(row),
        seed: row.seed,
      },
    ];
  });
}

export function playoffMatch(tournament, id) {
  const stage = swissStage(tournament);
  const playoff = stage && playoffStage(tournament, stage);
  if (!playoff) return null;
  const view = getPlayoffView(tournament, playoff);
  const match = view.rounds.flatMap((r) => r.matches).find((m) => m.id === id);
  if (!match) return null;
  return {
    complete: view.complete,
    slots: match.slots.map((slot) => ({
      teamId: slot.teamId ?? null,
      team: slot.team ?? null,
      seed: slot.seed ?? null,
      source: slot.published
        ? 'published'
        : slot.projected
          ? 'projected'
          : slot.advanced
            ? 'advanced'
            : 'unknown',
    })),
    winnerTo: match.winnerTo ?? null,
    loserTo: match.loserTo ?? null,
  };
}

export function teamStandings(table, id) {
  const row = table?.rows.find((r) => r.teamId === id);
  if (!row) return null;
  const peers = table.rows.filter((r) => r.won === row.won && r.lost === row.lost);
  return {
    ...row,
    complete: table.complete,
    opponents: row.opponents.map((teamId) => {
      const { team, won, lost } = table.rows.find((r) => r.teamId === teamId);
      return { teamId, team, won, lost };
    }),
    tied: peers.map(({ team, teamId, position, buchholz, initialSeed }) => ({
      team,
      teamId,
      position,
      buchholz,
      initialSeed,
    })),
  };
}

function scheduleConflicts(tournament, stage, index) {
  const conflicts = [];
  for (let i = index + 1; i < stage.rounds.length; i++) {
    const prior = through(tournament, stage, i);
    for (const m of stage.rounds[i].matches) {
      const teams = prior.filter((r) => [m.team1Id, m.team2Id].includes(r.teamId));
      if (teams.length !== 2) continue;
      for (const row of teams) {
        const { kind } = getSwissRecordState(row.won, row.lost);
        const reason =
          kind !== 'active'
            ? 'inactive_team'
            : teams[0].lost !== teams[1].lost
              ? 'different_losses'
              : m.bestOf !== (row.lost === 2 ? 'BO3' : 'BO1')
                ? 'wrong_format'
                : null;
        if (reason)
          conflicts.push({
            matchId: m.id,
            teamId: row.teamId,
            team: row.team,
            reason,
            won: row.won,
            lost: row.lost,
          });
      }
    }
  }
  return conflicts;
}

function advance(tournament, stage, match) {
  // Clear only the receiving slot in the scratch view: a published participant normally
  // takes precedence over a projection. Never resolve further results for another team.
  const targets = [match.winnerTo, match.loserTo].filter(Boolean);
  const fixtures = stage.rounds.flatMap((r) => r.matches);
  const destinations = targets.map(({ matchId, slot }) => {
    const destination = fixtures.find((m) => m.id === matchId);
    requireInput(destination && [1, 2].includes(slot), 'invalid_slot', 'Неверная ссылка в сетке.');
    const published = destination['team' + slot + 'Id'] ?? null;
    destination['team' + slot + 'Id'] = null;
    destination['team' + slot] = null;
    return { matchId, slot, published };
  });
  const view = getPlayoffView(tournament, stage).rounds.flatMap((r) => r.matches);
  return destinations.map((target) => {
    const projected = view.find((m) => m.id === target.matchId).slots[target.slot - 1].teamId ?? null;
    return { ...target, projected };
  });
}

export function simulate(tournament, id, score) {
  const copy = structuredClone(tournament);
  const swiss = swissStage(copy);
  requireInput(
    copy.id === autumn && swiss,
    'unsupported_impact',
    'Моделирование доступно для Swiss и плей-офф осенней Dota 2.',
  );
  const index = swiss.rounds.findIndex((r) => r.matches.some((m) => m.id === id));
  const stage = index < 0 ? playoffStage(copy, swiss) : swiss;
  const match = stage?.rounds.flatMap((r) => r.matches).find((m) => m.id === id);
  requireInput(
    match?.team1Id && match.team2Id && (score || match.resultConfirmed),
    'missing_result',
    'Нужны два участника и подтверждённый результат либо --score.',
  );
  const replacement = score ? score.split(':').map(Number) : null;
  // The model changes the sporting result only. It must not reuse map evidence from the original series.
  const side = replacement && (replacement[0] > replacement[1] ? 1 : 2);
  Object.assign(match, {
    resultConfirmed: Boolean(score),
    status: score ? 'completed' : 'scheduled',
    scoreKind: score ? 'series' : null,
    score1: replacement?.[0],
    score2: replacement?.[1],
    winnerTeamId: side ? match['team' + side + 'Id'] : null,
    winner: side ? match['team' + side] : null,
    maps: [],
    mapLinks: [],
    technicalMapNumbers: [],
    resultSource: 'simulation',
  });
  const model = { simulated: true, score: replacement, fixedFixtures: true };
  if (index < 0) return { ...model, stage: 'playoffs', destinations: advance(copy, stage, match) };
  const before = standings(tournament);
  const after = standings(copy);
  const summary = (r) => ({ ...record(r), position: r.position, seed: r.seed, state: r.state });
  const changes = after.rows.flatMap((row) => {
    const prior = before.rows.find((r) => r.teamId === row.teamId);
    if (Object.keys(summary(row)).every((k) => row[k] === prior[k])) return [];
    return [{ teamId: row.teamId, team: row.team, before: summary(prior), after: summary(row) }];
  });
  const conflicts = scheduleConflicts(copy, swiss, index);
  return { ...model, stage: 'swiss', complete: after.complete && !conflicts.length, changes, conflicts };
}
