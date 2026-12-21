import { getMatchMapSlots, getPublishedMapStats } from '../../src/lib/match-center.js';
import { getDotaMapMvp, getDotaSeriesMvp } from '../../src/lib/dota-match-mvp.js';
import { formatMvpScore, mvpContributions } from '../../src/lib/dota-mvp.js';
import { requireInput } from './options.mjs';

// A report is safe to attach to a ticket: keep exact public contributions, not a player profile.
// Ordinals refer to a single validated snapshot, never to an account in another tournament.
function score({ numerator, denominator }) {
  return { numerator, denominator, display: formatMvpScore({ numerator, denominator }) };
}

function participant(player, snapshot, details) {
  const number = snapshot.players.findIndex((p) => p.accountId === player.accountId) + 1;
  return {
    number,
    rank: player.rank,
    total: player.countedMaps ? score(player.ratingExact) : null,
    ...(details && {
      records: player.records.map((r) => ({
        mapId: r.matchId,
        matchId: r.fixtureId,
        mapNumber: Number.isSafeInteger(r.mapNumber) ? r.mapNumber : null,
        points: score(r.scoreExact),
        ...(r.estimation
          ? {
              estimate: {
                mean: score(snapshot.estimation.meanExact),
                factor: score(r.estimation.factorExact),
              },
            }
          : {
              contributions: Object.fromEntries(
                Object.entries(mvpContributions(r.metrics)).map(([k, v]) => [k, score(v)]),
              ),
            }),
      })),
    }),
  };
}

export function playerReport(snapshot, accountId) {
  requireInput(
    snapshot,
    'missing_mvp',
    'Нет снимка MVP. Укажите --mvp или выберите турнир со встроенным снимком.',
  );
  const player = snapshot.players.find((p) => p.accountId === accountId);
  requireInput(player, 'unknown_player', 'Игрок не найден в выбранном снимке MVP.');
  return {
    ...participant(player, snapshot, true),
    formulaVersion: snapshot.formulaVersion,
    correctionPending: player.records.some((r) => snapshot.correctionPendingMatchIds?.includes(r.matchId)),
  };
}

export function matchMvp(tournament, match, input, details = false) {
  const snapshot = input.data ?? null;
  const availability = snapshot
    ? input.origin === 'bundled'
      ? 'bundled'
      : 'current'
    : input.state === 'not_requested' || input.state === 'missing'
      ? 'pending'
      : 'unavailable';
  const context = { tournament, match, snapshot, availability };
  const slots = getMatchMapSlots(
    { ...match, discipline: tournament.discipline, tournamentId: tournament.id },
    snapshot,
  );
  const dota = tournament.discipline === 'Dota 2';
  const maps = slots.map((slot) => {
    const { number, state, technical } = slot;
    const base = {
      number,
      state,
      technical,
      mapId: state === 'not-played' ? null : slot.mapId,
      winnerTeamId: slot.winnerTeamId,
      score: slot.result?.score ?? null,
      kills: slot.result?.kills ?? null,
      durationSeconds: slot.result?.durationSeconds ?? null,
    };
    if (state === 'not-played') return { ...base, reason: 'map-not-played' };
    if (dota) {
      const map = getDotaMapMvp({ ...context, mapId: slot.mapId });
      return {
        ...base,
        status: map.status,
        reason: map.reason,
        preliminary: map.preliminary,
        leaders: map.leaders.map((p) => participant(p, snapshot, false).number),
      };
    }
    const stats = getPublishedMapStats({ ...match, discipline: tournament.discipline }, slot);
    return {
      ...base,
      reason: stats ? stats.mvpReason : 'no-published-stats',
      leaders: stats?.leaders.map((p) => stats.players.indexOf(p) + 1) ?? [],
    };
  });
  if (!dota) return { status: 'per-map', maps, leaders: [] };
  const series = getDotaSeriesMvp(context);
  const {
    status,
    reason,
    playedMapCount,
    final,
    preliminary,
    countedMapIds,
    estimatedMapIds,
    pendingMapNumbers,
    correctionPendingMatchIds,
  } = series;
  return {
    status,
    reason,
    playedMapCount,
    final,
    preliminary,
    availability,
    maps,
    countedMapIds,
    estimatedMapIds,
    pendingMapNumbers,
    correctionPendingMatchIds,
    leaders: series.leaders.map((p) => participant(p, snapshot, details)),
    ...(details && {
      formulaVersion: snapshot?.formulaVersion ?? null,
      ranking: series.players.map((p) => participant(p, snapshot, false)),
    }),
  };
}
