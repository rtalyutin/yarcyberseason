import { isDeepStrictEqual as same } from 'node:util';
import { declaredMatches, validateDataIntegrity } from '../../src/lib/data-integrity.js';
import { flattenMatches, matchStates, normalizeResult } from '../../src/lib/community.js';
import { getMatchBroadcastLinks } from '../../src/lib/broadcasts.js';
import { buildOrganizerTable } from '../../src/lib/organizer-table.js';
import { updateDotaStandings } from '../../src/lib/dota-results.js';
import { buildMiniAppModel } from '../../src/telegram/data/model.js';
import { hasMiniAppTournament } from '../../src/telegram/data/load.js';
import { projectContent } from '../../src/data/project-content.js';
import registry from '../../src/data/teams.json' with { type: 'json' };
import rosters from '../../src/data/rosters.js';
import provenance from '../../src/data/data-sources.json' with { type: 'json' };
import { captainCatalog, projectApi } from './peer.mjs';
import { matchMvp } from './mvp.mjs';
import { standings } from './standings.mjs';
import { autumn } from './options.mjs';

const index = (rows) => new Map(rows.map((row) => [row.id, row]));
const different = (a, b) => Object.keys(a).filter((k) => !same(a[k], b[k]));
const links = (m) => getMatchBroadcastLinks(m).map((l) => l.href);
const field = (object, key) => (Object.hasOwn(object, key) ? [object[key]] : []);
const sports = (m, r = normalizeResult(m, m.discipline)) => ({
  status: m.status,
  team1Id: m.team1Id ?? null,
  team2Id: m.team2Id ?? null,
  stageId: m.stageId,
  roundId: m.roundId ?? null,
  bestOf: m.bestOf ?? null,
  scheduledAt: m.scheduledAt ?? null,
  confirmed: r.confirmed,
  score: r.score,
  technical: r.technical,
  winnerSide: r.winnerSide,
});
const organizer = (m) => ({
  status: m.status,
  score: m.score,
  technical: m.technical,
  confirmed: m.resultConfirmed,
  scheduledAt: m.scheduledAt,
  channels: m.broadcast.links.map((l) => l.href),
});

function duplicates(tournament) {
  const counts = new Map();
  for (const match of declaredMatches(tournament)) counts.set(match.id, (counts.get(match.id) || 0) + 1);
  return [...counts].filter(([, count]) => count > 1);
}

function checkPackage(baseline, peer, issue) {
  const source = index(flattenMatches([baseline]));
  const packaged = index(flattenMatches([peer]));
  // Only public identifiers, statuses and integer scores may flow into the report.
  for (const m of declaredMatches(peer)) {
    if (
      typeof m.id !== 'string' ||
      !/^[a-z0-9][a-z0-9-]{0,127}$/.test(m.id) ||
      typeof m.status !== 'string' ||
      !Object.hasOwn(matchStates, m.status) ||
      [m.score1, m.score2].some((n) => n != null && (!Number.isSafeInteger(n) || n < 0)) ||
      Object.hasOwn(m, 'authoritative')
    )
      throw new Error('invalid_package');
  }
  for (const [id, count] of duplicates(peer))
    issue('package', 'duplicate_match', 'Повтор ID в пакете Tg-mcp.', { matchId: id, count });
  for (const matchId of new Set([...source.keys(), ...packaged.keys()])) {
    const web = source.get(matchId),
      other = packaged.get(matchId);
    if (!web || !other) {
      issue(
        'package',
        'missing_match',
        web ? 'Матч отсутствует в пакете Tg-mcp.' : 'Матч отсутствует в WEB.',
        { matchId },
      );
      continue;
    }
    const keys = [
      'team1Id',
      'team2Id',
      'stageId',
      'roundId',
      'status',
      'bestOf',
      'resultConfirmed',
      'resultSource',
      'confirmedAt',
      'scoreKind',
      'score1',
      'score2',
      'winnerTeamId',
      'maps',
      'mapLinks',
      'mapId',
      'technicalMapNumbers',
      'scheduledAt',
      'date',
      'time',
      'broadcastLinks',
      'winnerTo',
      'loserTo',
    ];
    // Keep an absent optional field distinct from null or a deliberately empty list.
    const fields = keys.filter((k) => !same(field(web, k), field(other, k)));
    if (fields.length)
      issue('package', 'source_drift', 'Спортивные данные WEB и пакета Tg-mcp различаются.', {
        matchId,
        fields,
      });
    const names = ['team1', 'team2'].filter((k) => web[k] !== other[k]);
    if (names.length)
      issue(
        'package',
        'display_name',
        'Разные названия в WEB и пакете Tg-mcp.',
        { matchId, fields: names },
        names.every((k) => web[k + 'Id'] && web[k + 'Id'] === other[k + 'Id']) ? 'info' : 'error',
      );
  }
}

function checkSwiss(tournament, table, mini, issue) {
  if (!table) return;
  const grouped = updateDotaStandings(tournament).stages.find((s) => s.type === 'swiss').groups?.[0]?.rows;
  const app = mini?.stages.find((s) => s.type === 'swiss')?.tables[0]?.rows;
  for (const row of table.rows) {
    const { teamId, won, lost } = row;
    for (const [layer, other] of [
      ['groups', grouped?.find((r) => r.teamId === teamId)],
      ...(mini ? [['miniApp', app?.find((r) => r.teamId === teamId)?.cells]] : []),
    ]) {
      if (other?.won !== won || other?.lost !== lost)
        issue(layer, 'swiss_record', 'Баланс побед и поражений расходится с таблицей WEB.', {
          teamId,
          web: [won, lost],
          actual: other ? [other.won, other.lost] : null,
        });
    }
  }
}

function compareRow(layer, matchId, expected, actual, issue) {
  if (!actual) {
    issue(layer, 'missing_projection', 'Матч отсутствует в представлении.', { matchId });
    return;
  }
  const fields = different(expected, actual);
  if (fields.length)
    issue(layer, 'projection_drift', 'Расхождение с WEB после преобразования.', { matchId, fields });
}

function verifyViews({ tournament, mvp }, match, views, issue) {
  const { id } = match;
  const fact = sports(match);
  const channels = links(match);
  const row = views.organizer.get(id);
  const expected = {
    status: fact.status,
    score: fact.score,
    technical: fact.technical,
    confirmed: fact.confirmed,
    scheduledAt: fact.scheduledAt,
    channels,
  };
  compareRow('organizer', id, expected, row && organizer(row), issue);

  if (views.miniApp) {
    const mini = views.miniApp.get(id);
    compareRow('miniApp', id, fact, mini && sports(mini, mini.result), issue);
    if (mini && channels.some((url) => !mini.links.some((link) => link.url === url)))
      issue('miniApp', 'missing_channel', 'В Mini App потеряна ссылка на трансляцию.', { matchId: id });
  }
  if (views.api) {
    const projected = views.api.get(id);
    compareRow(
      'api',
      id,
      { ...fact, channels },
      projected && { ...sports(projected), channels: links(projected) },
      issue,
    );
    const panel = views.apiOrganizer.get(id);
    compareRow('apiOrganizer', id, expected, panel && organizer(panel), issue);
    if (projected) {
      const web = matchMvp(tournament, match, mvp);
      const api = matchMvp(views.apiTournament, projected, mvp);
      const fields = different(web, api);
      if (fields.length)
        issue('api', 'map_projection', 'Карты или расчёт MVP изменились при переходе через API.', {
          matchId: id,
          fields,
          web: web.maps.map((m) => m.state),
          actual: api.maps.map((m) => m.state),
        });
    }
  }
  if (views.captain && match.team1Id && match.team2Id) {
    const captain = views.captain.get(id);
    // Captain operations only distinguish open fixtures from official completion.
    compareRow(
      'captain',
      id,
      {
        status: fact.confirmed ? 'completed' : fact.status,
        team1Id: match.team1Id,
        team2Id: match.team2Id,
        channels,
        scheduledAt: fact.scheduledAt ? new Date(fact.scheduledAt).toISOString() : null,
      },
      captain && { ...captain, channels: links(captain) },
      issue,
    );
  }
}

export function matchViews(views, id) {
  const output = {};
  for (const key of ['web', 'miniApp', 'organizer', 'package', 'api', 'apiOrganizer', 'captain']) {
    const m = views[key]?.get(id);
    if (!m) continue;
    const fact =
      key === 'captain'
        ? { status: m.status }
        : key === 'organizer' || key === 'apiOrganizer'
          ? organizer(m)
          : sports(m, key === 'miniApp' ? m.result : undefined);
    output[key] = {
      status: fact.status,
      score: fact.score,
      confirmed: fact.confirmed,
      technical: fact.technical,
    };
  }
  return output;
}

// Inspect independent consumers even after an upstream failure. Do not select one
// of two conflicting declarations as the explanation for a match.
export async function audit(inputs, options = {}) {
  const { tournament, baseline, peer, results, mvp } = inputs;
  const findings = [];
  const issue = (layer, code, message, detail = {}, level = 'error') =>
    findings.push({ layer, code, message, ...detail, level });
  const repeated = duplicates(baseline);
  for (const [matchId, count] of repeated)
    issue('source', 'duplicate_match', 'ID матча повторяется в исходном турнире.', { matchId, count });
  const errors = validateDataIntegrity([baseline], registry, rosters, provenance);
  if (errors.length && !repeated.length)
    issue('source', 'invalid_source', 'Нарушена целостность исходных данных. Запустите npm run data:check.', {
      count: errors.length,
    });
  for (const [kind, input] of Object.entries({ results, mvp })) {
    if (input.origin === 'published' && input.state !== 'available')
      issue(
        kind,
        'snapshot_' + input.state,
        'Публичный снимок не использован.',
        {},
        input.state === 'invalid' ? 'error' : 'incomplete',
      );
  }
  const matches = flattenMatches([tournament]);
  const views = { web: index(matches), organizer: index(buildOrganizerTable([tournament]).rows) };
  const checks = {
    web: 'checked',
    organizer: 'checked',
    package: peer.state,
    miniApp: 'not_applicable',
    api: 'not_requested',
    captain: 'not_requested',
  };
  if (repeated.length) checks.web = checks.organizer = 'ambiguous';
  if (peer.data) {
    try {
      checkPackage(baseline, peer.data, issue);
      views.package = index(flattenMatches([peer.data]));
    } catch {
      checks.package = 'invalid';
    }
  }
  if (['invalid', 'missing'].includes(checks.package))
    issue('package', 'invalid_package', 'Файл турнира Tg-mcp повреждён или отсутствует в заявленном пакете.');
  if (peer.state === 'unavailable' && (options.command === 'compare' || options.api))
    issue('package', 'peer_unavailable', 'Для сверки нужен соседний клон Tg-mcp.', {}, 'incomplete');

  let mini;
  if (hasMiniAppTournament(tournament.id)) {
    try {
      mini = buildMiniAppModel(tournament, registry, projectContent);
      views.miniApp = index(mini.matches);
      checks.miniApp = 'checked';
    } catch {
      checks.miniApp = 'rejected';
      issue('miniApp', 'model_rejected', 'Mini App отклонил данные турнира.');
    }
  }
  const table = standings(tournament);
  checkSwiss(tournament, table, mini, issue);
  if (options.api) {
    try {
      const api = await projectApi(options.api, inputs);
      views.api = index(api.matches);
      views.apiTournament = api.tournament;
      views.apiOrganizer = index(api.organizer);
      checks.api = 'checked';
    } catch (error) {
      const unavailable = error.code === 'ERR_MODULE_NOT_FOUND';
      checks.api = unavailable ? 'unavailable' : 'rejected';
      issue(
        'api',
        unavailable ? 'missing_api' : 'api_rejected',
        unavailable
          ? 'Не найден модуль Tg-mcp. Проверьте путь и установку зависимостей.'
          : 'API отклонил входной каталог или снимок.',
        {},
        unavailable ? 'incomplete' : 'error',
      );
    }
    checks.captain = tournament.id === autumn ? 'unavailable' : 'not_applicable';
    if (tournament.id === autumn && peer.data) {
      try {
        views.captain = index(await captainCatalog(options.api, inputs));
        checks.captain = 'checked';
      } catch {
        checks.captain = 'rejected';
        issue('captain', 'captain_rejected', 'Сервис капитанов не собрал локальный каталог.');
      }
    }
  }
  if (!repeated.length) for (const match of matches) verifyViews(inputs, match, views, issue);
  return { checks, views, findings, table, matches };
}
