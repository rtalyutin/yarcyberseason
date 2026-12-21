import { matchStates } from '../../src/lib/community.js';
import { ORGANIZER_TIME_ZONE } from '../../src/lib/organizer-table.js';

const clock = new Intl.DateTimeFormat('ru-RU', {
  timeZone: ORGANIZER_TIME_ZONE,
  dateStyle: 'short',
  timeStyle: 'medium',
});
const label = {
  ambiguous: 'неоднозначно',
  projected: 'прогноз',
  advanced: 'переход',
  unknown: 'неизвестно',
  checked: 'проверено',
  available: 'загружено',
  not_requested: 'не запрашивалось',
  not_applicable: 'не применяется',
  missing: 'нет данных',
  unavailable: 'недоступно',
  invalid: 'некорректно',
  rejected: 'отклонено',
  web: 'WEB',
  organizer: 'Организатор',
  miniApp: 'Mini App',
  package: 'Пакет Tg-mcp',
  api: 'API v1',
  apiOrganizer: 'Организатор API v1',
  captain: 'Каталог капитанов',
  organizerSource: 'организатор',
  opendota: 'OpenDota',
  snapshot: 'снимок результатов',
  bundled: 'встроенный',
  file: 'файл',
  published: 'публичный',
  'not-played': 'не игралась',
  'awaiting-data': 'нет данных',
  scheduled: 'по расписанию',
  inactive_team: 'команда уже завершила Swiss',
  different_losses: 'разное число поражений',
  wrong_format: 'не подходит формат',
  ok: 'Расхождений в проверенных показателях нет',
  difference: 'Найдены расхождения',
  incomplete: 'Часть запрошенных проверок недоступна',
};
const score = (pair) => pair?.join(':') || '—';
const record = (row) => row.won + '–' + row.lost;
const playerName = (p) => 'Игрок №' + p.number;
const line = (match) =>
  [
    match.id,
    match.team1 || '?',
    score(match.score),
    match.team2 || '?',
    matchStates[match.status] || match.status,
  ].join('  ');
const teamLine = (r) =>
  r.position +
  '. ' +
  r.team +
  '  ' +
  record(r) +
  '  Бухгольц ' +
  r.buchholz +
  '  Жребий ' +
  (r.initialSeed ?? '—') +
  '  Посев ' +
  (r.seed ?? '—');

function playerLines(player) {
  const lines = [
    playerName(player) +
      '  ·  место ' +
      (player.rank ?? '—') +
      '  ·  баллы ' +
      (player.total?.display ?? '—'),
  ];
  for (const record of player.records || []) {
    const parts = record.estimate
      ? 'оценка, среднее ' + record.estimate.mean.display + ' × ' + record.estimate.factor.display
      : Object.entries(record.contributions)
          .map(([k, v]) => k + ' ' + v.display)
          .join(' · ');
    lines.push('  Карта ' + record.mapId + '  ' + record.points.display + '  ' + parts);
  }
  if (player.correctionPending) lines.push('Статистика перепроверяется.');
  return lines;
}

function matchLines(match) {
  const { result, mvp } = match;
  const source = result.source === 'organizer' ? label.organizerSource : label[result.source] || 'не указан';
  const lines = [
    '',
    (match.team1 || '?') + '  ' + score(result.score) + '  ' + (match.team2 || '?'),
    match.stage + ' · ' + match.round + ' · ' + (match.bestOf ?? 'формат не указан') + ' · ' + match.id,
    (matchStates[result.status] || result.status) +
      ' · ' +
      (result.confirmed ? 'подтверждено' : 'без подтверждения'),
    'Источник результата — ' +
      source +
      (result.confirmedAt ? ' · ' + clock.format(new Date(result.confirmedAt)) + ' МСК' : ''),
  ];
  if (result.incoming)
    lines.push(
      'WEB ' +
        score(result.local.score) +
        ' → снимок ' +
        score(result.incoming.score) +
        ' → итог ' +
        score(result.score) +
        (result.decision === 'retained' ? ' · сохранено решение организатора' : ''),
    );
  if (result.decision === 'not_in_snapshot')
    lines.push('Матча нет в снимке. Используются исходные данные WEB.');
  if (result.maps && result.maps.incoming.join() !== result.maps.effective.join())
    lines.push('Состав карт из снимка отклонён. Сохранены карты WEB.');
  if (match.playoff) {
    for (const slot of match.playoff.slots)
      lines.push(
        '  ' +
          (slot.team || '?') +
          ' · ' +
          (slot.source === 'published' ? 'участник опубликован' : label[slot.source]) +
          (slot.seed ? ' · посев ' + slot.seed : ''),
      );
    for (const [title, target] of [
      ['Победитель', match.playoff.winnerTo],
      ['Проигравший', match.playoff.loserTo],
    ])
      if (target) lines.push('  ' + title + ' → ' + target.matchId + ' / ' + target.slot);
  }
  if (match.swiss.length) {
    lines.push('', 'Swiss · до тура → после тура → по всем данным');
    for (const row of match.swiss)
      lines.push(
        '  ' +
          row.team.padEnd(22) +
          [row.before, row.after, row.current].map(record).join('  →  ') +
          (row.seed ? ' · посев ' + row.seed : ''),
      );
  }
  lines.push('', 'Карты и MVP');
  for (const map of mvp.maps)
    lines.push(
      '  ' +
        map.number +
        '. ' +
        (map.technical ? 'Техническое решение · ' : '') +
        (map.state === 'available' ? 'результат опубликован' : label[map.state] || map.state) +
        (map.mapId ? ' · ' + map.mapId : '') +
        (map.kills ? ' · убийства ' + score(map.kills) : '') +
        (map.score ? ' · раунды ' + score(map.score) : '') +
        (map.reason ? ' · ' + map.reason : '') +
        (map.leaders?.length ? ' · лидеры № ' + map.leaders.join(', ') : ''),
    );
  if (mvp.status === 'not-played') lines.push('MVP не начисляется · ' + mvp.reason);
  else if (mvp.status === 'per-map') lines.push('CS2 · учитываются только опубликованные MVP карт.');
  else {
    if (mvp.maps.some((m) => m.reason === 'snapshot-missing'))
      lines.push('Нет снимка MVP. Для расчёта укажите --mvp с проверяемым файлом.');
    lines.push(
      'Серия · ' +
        (mvp.final ? 'итоговый расчёт' : 'нет окончательного расчёта') +
        ' · ' +
        (mvp.reason || mvp.status) +
        ' · сыграно карт ' +
        mvp.playedMapCount,
    );
    for (const player of mvp.leaders) lines.push(...playerLines(player));
    if (mvp.ranking?.length)
      lines.push(
        'Рейтинг серии · ' + mvp.ranking.map((p) => '№' + p.number + ' ' + p.total.display).join(' · '),
      );
    if (mvp.correctionPendingMatchIds.length) lines.push('Статистика перепроверяется.');
  }
  lines.push('', 'Представления');
  for (const [name, view] of Object.entries(match.views))
    lines.push(
      '  ' +
        label[name].padEnd(23) +
        view.status +
        (view.score ? '  ' + score(view.score) : '') +
        (name === 'captain' && result.confirmed ? ' · официальное завершение' : ''),
    );
  return lines;
}

function impactLines(impact) {
  const lines = [
    '',
    'МОДЕЛИРОВАНИЕ · ' + (impact.score ? 'счёт ' + score(impact.score) : 'без результата'),
    'Остальные пары и их результаты зафиксированы. Публикации нет.',
  ];
  if (impact.stage === 'playoffs') {
    lines.push('Ближайшие переходы · опубликованный участник → расчётный');
    for (const d of impact.destinations)
      lines.push(
        '  ' + d.matchId + ' / ' + d.slot + '  ' + (d.published ?? '—') + ' → ' + (d.projected ?? '—'),
      );
    if (!impact.destinations.length) lines.push('Дальнейших переходов по сетке нет.');
    return lines;
  }
  lines.push('Команда · баланс · Бухгольц · место · посев');
  for (const { team, before, after } of impact.changes)
    lines.push(
      '  ' +
        team.padEnd(22) +
        record(before) +
        ' → ' +
        record(after) +
        '  ·  ' +
        ['buchholz', 'position', 'seed']
          .map((k) => (before[k] ?? '—') + ' → ' + (after[k] ?? '—'))
          .join('  ·  '),
    );
  if (!impact.changes.length) lines.push('Показатели не изменились.');
  if (!impact.complete || impact.conflicts.length)
    lines.push('Посев условный. Для продолжения турнира нужен пересмотр пар.');
  for (const conflict of impact.conflicts)
    lines.push('  ! ' + conflict.matchId + ' · ' + conflict.team + ' · ' + label[conflict.reason]);
  return lines;
}

export function formatReport(report) {
  const lines = [
    'ЯКС · ' +
      (report.published ? 'локальный расчёт с запросом публичных снимков' : 'локальный расчёт без сети'),
  ];
  if (report.team && !report.tournaments.length) {
    const { id, name, tournamentId } = report.team;
    lines.push('', name + ' · ' + id, 'Записей об участии нет' + (tournamentId ? ' · ' + tournamentId : ''));
  }
  for (const t of report.tournaments) {
    lines.push(
      '',
      t.title + ' · ' + t.id + ' · подтверждено ' + t.confirmedCount + ' из ' + t.matchCount,
      t.sources.web.file,
      Object.entries(t.checks)
        .map(([k, v]) => label[k] + ' — ' + label[v])
        .join(' · '),
    );
    for (const [key, title] of [
      ['results', 'Результаты'],
      ['mvp', 'MVP'],
    ]) {
      const input = t.sources[key];
      if (input.origin)
        lines.push(
          title +
            ' · ' +
            label[input.origin] +
            ' · ' +
            label[input.state] +
            (input.revision ? ' · ревизия ' + input.revision + ' · ' + input.updatedAt : '') +
            (input.http ? ' · HTTP ' + input.http : ''),
        );
    }
    const team = t.team;
    if (team) {
      const s = team.totals;
      lines.push(
        '',
        team.team + ' · ' + team.teamId,
        'Профиль · победы ' +
          s.wins +
          ' · поражения ' +
          s.losses +
          ' · ничьи ' +
          s.draws +
          ' · технические отдельно ' +
          s.technical,
      );
      if (team.placement)
        lines.push('Призовое место ' + team.placement + (team.division ? ' · ' + team.division : ''));
      if (team.swiss) {
        lines.push(
          'Swiss · ' + teamLine(team.swiss),
          'Бухгольц · сумма разностей побед и поражений соперников',
          ...team.swiss.opponents.map((r) => '  ' + r.team + '  ' + record(r)),
        );
        if (team.swiss.tied.length > 1)
          lines.push(
            'При равном балансе сравниваются Бухгольц, затем жребий первого тура.',
            ...team.swiss.tied.map(
              (r) => '  ' + r.position + '. ' + r.team + '  ' + r.buchholz + '  ·  жребий ' + r.initialSeed,
            ),
          );
      }
    }
    if (t.swiss)
      lines.push(
        'Swiss · ' + (t.swiss.complete ? 'этап завершён' : 'предварительный посев'),
        ...t.swiss.rows.map(teamLine),
      );
    for (const m of t.matches || team?.matches || []) lines.push('  ' + line(m));
  }
  if (report.match) lines.push(...matchLines(report.match));
  if (report.impact) lines.push(...impactLines(report.impact));
  if (report.player) lines.push('', ...playerLines(report.player));
  if (report.firstDifference)
    lines.push(
      '',
      'Первое расхождение · ' + report.firstDifference.layer + ' / ' + report.firstDifference.code,
    );
  if (report.findings.length) lines.push('', 'Наблюдения в порядке проверки');
  for (const f of report.findings)
    lines.push(
      (f.level === 'info' ? '· ' : '! ') +
        f.layer +
        ' / ' +
        f.code +
        '  ' +
        (f.matchId || f.teamId || f.tournamentId) +
        '  ' +
        f.message +
        (f.fields ? '  ' + f.fields.join(', ') : '') +
        (f.web ? '  ' + JSON.stringify(f.web) + ' → ' + JSON.stringify(f.actual) : ''),
    );
  lines.push('', label[report.status], '', 'Правила и тесты');
  for (const { file, rule, test } of Object.values(report.references))
    lines.push('  ' + file + ' · ' + rule + '() · ' + test);
  return lines.join('\n');
}
