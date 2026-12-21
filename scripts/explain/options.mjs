import { parseArgs } from 'node:util';
import { declaredMatches } from '../../src/lib/data-integrity.js';
import { buildCommunityModel } from '../../src/lib/community.js';
import { decidedMapCount } from '../../src/lib/match-center.js';
import registry from '../../src/data/teams.json' with { type: 'json' };

export const autumn = 'dota2-autumn-2026';

export const help = `ЯКС · объяснение результатов
npm run ycs:explain -- <команда> [параметры]

  match <id>        Источник, счёт, карты, Swiss, MVP и представления
  team <id>         Выступления команды, соперники, Бухгольц и посев
  mvp <id>          MVP матча или расчёт игрока по номеру аккаунта Dota
  tournament <id>   Все матчи и таблица турнира
  compare [id]      Сверка одного турнира или всего каталога с Tg-mcp
  impact <id>       Модель без результата матча Dota либо с новым счётом

  --tournament <id>  Уточнить турнир для команды, матча или игрока
  --score <1:0>      Счёт для impact в порядке сторон исходного матча
  --results <файл>   Публичный снимок результатов осенней Dota
  --mvp <файл>       Публичный снимок MVP выбранного турнира Dota
  --published        Два GET публичных снимков осенней Dota вместо файлов
  --api <папка>      Выполнить локальные расчёты доверенного клона Tg-mcp
  --json             JSON версии 1, без команды — обзор всего каталога
  --help             Эта справка

По умолчанию сеть отключена, соседний Tg-mcp читается только как данные.
Для разбора JSON используйте npm run --silent ycs:explain -- ... --json.`;

export class ExplainError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function requireInput(ok, code, message) {
  if (!ok) throw new ExplainError(code, message);
}

export function parseOptions(args) {
  const invalid = 'Некорректные параметры. Смотрите --help.';
  const string = { type: 'string' };
  const boolean = { type: 'boolean' };
  let parsed;
  try {
    parsed = parseArgs({
      args,
      allowPositionals: true,
      tokens: true,
      options: {
        help: boolean,
        json: boolean,
        published: boolean,
        tournament: string,
        score: string,
        results: string,
        mvp: string,
        api: string,
      },
    });
  } catch {
    throw new ExplainError('usage', invalid);
  }
  const { values, positionals, tokens } = parsed;
  if (values.help || !args.length) return { help: true };
  const flags = tokens.filter((t) => t.kind === 'option');
  requireInput(
    new Set(flags.map((t) => t.name)).size === flags.length && Object.values(values).every(Boolean),
    'usage',
    invalid,
  );
  let [command, id] = positionals;
  if (!command && values.json) command = 'catalog';
  const commands = ['catalog', 'match', 'team', 'mvp', 'tournament', 'compare', 'impact'];
  if (positionals.length === 1 && !commands.includes(command)) {
    id = command;
    command = 'match';
  }
  requireInput(
    commands.includes(command) &&
      positionals.length <= 2 &&
      (id || ['compare', 'catalog'].includes(command)) &&
      !(id && command === 'catalog') &&
      (!values.score || command === 'impact') &&
      !(values.tournament && id && ['tournament', 'compare'].includes(command)) &&
      !(values.published && (values.results || values.mvp)),
    'usage',
    invalid,
  );
  const player = command === 'mvp' && /^[1-9]\d*$/.test(id);
  const tournamentId = values.tournament || (['tournament', 'compare'].includes(command) ? id : null);
  return { ...values, command, id, player, tournamentId };
}

export function selectTournaments(options, catalog) {
  const { command, id, tournamentId, player } = options;
  let selected = catalog.filter((t) => !tournamentId || t.id === tournamentId);
  requireInput(selected.length, 'unknown_tournament', 'Турнир не найден в каталоге WEB.');
  let team;
  if (command === 'team') {
    const identity = buildCommunityModel([], registry).getTeam(id);
    requireInput(identity, 'unknown_team', 'Команда не найдена в реестре WEB.');
    team = { id: identity.id, name: identity.name, tournamentId };
    selected = selected.filter(
      (t) =>
        t.participants?.some((p) => p.teamId === team.id) ||
        registry.bindings.some((b) => b.tournamentId === t.id && b.teamId === team.id) ||
        declaredMatches(t).some((m) => m.published !== false && [m.team1Id, m.team2Id].includes(team.id)),
    );
  } else if (player) {
    selected = selected.filter((t) => t.id === (tournamentId || autumn));
  } else if (['match', 'impact', 'mvp'].includes(command)) {
    selected = selected.filter((t) => declaredMatches(t).some((m) => m.id === id && m.published !== false));
    requireInput(selected.length, 'unknown_match', 'Опубликованный матч не найден в каталоге WEB.');
    requireInput(selected.length === 1, 'ambiguous_match', 'ID не уникален. Укажите --tournament.');
    if (options.score) {
      const fixture = declaredMatches(selected[0]).find((m) => m.id === id);
      requireInput(
        /^\d:\d$/.test(options.score) &&
          decidedMapCount(fixture.bestOf, options.score.split(':').map(Number)),
        'invalid_score',
        'Счёт не соответствует формату матча.',
      );
    }
  }
  if (options.results || options.published) {
    requireInput(
      selected.length === 1 && selected[0].id === autumn,
      'wrong_source',
      'Для результатов или --published выберите турнир dota2-autumn-2026.',
    );
  }
  if (options.mvp || player) {
    requireInput(
      selected.length === 1 && selected[0].discipline === 'Dota 2',
      'wrong_source',
      'Выберите один турнир Dota 2 для расчёта MVP.',
    );
  }
  return { selected, team };
}
