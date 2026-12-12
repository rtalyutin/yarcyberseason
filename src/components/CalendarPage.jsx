import { useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, CalendarBlank } from '@phosphor-icons/react';
import { community } from '../data/community.js';
import { catalogSnapshot, tournaments } from '../data/tournaments/index.js';
import { calendarFilters, calendarModel, disciplineId, outcomeText } from '../lib/season-calendar.js';
import { matchPath, matchStates } from '../lib/community.js';
import { usePublicFilters } from '../lib/public-search.js';
import { formatMatchday } from '../lib/matchday.js';
import { getMatchBroadcastLinks } from '../lib/broadcast-links.js';
import { InternalLink } from './CommunityLinks.jsx';
import { timeOf } from './Matchday.jsx';
import { CopyLink, FilterSelect, SeasonEmpty, SeasonHeading, SeasonLink } from './SeasonLayout.jsx';
import { TeamLogo } from './TeamLogo.jsx';
import './calendar-page.css';

const teamLogo = (item, side) =>
  item.t.teamLogos?.[item.match['team' + side]] ||
  community.teams.get(item.match['team' + side + 'Id'])?.logo;
export function CalendarFixture({ item }) {
  const { match: m, status, t, date, stale } = item;
  const start = timeOf(m);
  const score =
    m.result?.confirmed && !['cancelled', 'postponed', 'bye'].includes(status) ? m.result.score : null;
  const links = getMatchBroadcastLinks(m);
  const event = '/tournaments/' + t.slug;
  const info = outcomeText({ ...m, status });
  const phase = [...new Set([m.stageTitle, m.roundTitle, m.bestOf].filter(Boolean))].join(' · ');
  return (
    <article className="calendar-game" data-match={item.key}>
      <div className="calendar-date">
        <span>{date ? formatMatchday(date, true) : m.dateDisplay || 'Дата уточняется'}</span>
        <time dateTime={start.dateTime || undefined}>
          {start.label === '—' ? 'Время уточняется' : start.label + ' · ' + start.zone}
        </time>
        <span className={'calendar-state is-' + status}>{stale ? 'Итоги пока недоступны' : info}</span>
      </div>
      <div className="calendar-series">
        <p className="calendar-source">
          <InternalLink href={event}>{t.title}</InternalLink>
          <span>{phase}</span>
        </p>
        <h3>
          <InternalLink className="calendar-teams" href={matchPath(m)}>
            {[1, 2].map((n) => (
              <span key={n}>
                <TeamLogo logo={teamLogo(item, n)} />
                <span>{m['team' + n] || 'Участник уточняется'}</span>
                {score && (
                  <strong className={m.result.winnerSide === n ? 'is-winner' : ''}>{score[n - 1]}</strong>
                )}
              </span>
            ))}
          </InternalLink>
        </h3>
        {score && (
          <small>
            {m.result.technical
              ? 'Технический счёт'
              : m.displayRoundScore && m.scoreKind === 'rounds'
                ? 'Счёт по раундам'
                : 'Счёт серии'}
          </small>
        )}
      </div>
      <div className="calendar-links">
        <InternalLink href={matchPath(m)}>
          К матчу <ArrowRight aria-hidden="true" />
        </InternalLink>
        {links.map((l) => (
          <a key={l.platform} href={l.href} rel="noreferrer noopener" target="_blank">
            {m.broadcast?.live ? 'Смотреть · ' : ''}
            {l.label} <ArrowUpRight aria-hidden="true" />
          </a>
        ))}
        {m.result?.confirmed && m.replayUrl && (
          <a href={m.replayUrl} rel="noopener noreferrer" target="_blank">
            Запись <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
function GameGroup({ group }) {
  const [limit, setLimit] = useState(12);
  return (
    <section className="season-section" aria-labelledby={'cal-' + group.id}>
      <h2 id={'cal-' + group.id}>
        {group.title}
        <small>{group.rows.length}</small>
      </h2>
      <div className="calendar-program">
        {group.rows.slice(0, limit).map((item) => (
          <CalendarFixture key={item.key} item={item} />
        ))}
      </div>
      {limit < group.rows.length && (
        <button type="button" className="season-button" onClick={() => setLimit((n) => n + 24)}>
          Показать ещё {Math.min(24, group.rows.length - limit)}
        </button>
      )}
    </section>
  );
}
export function CalendarPage() {
  const [filters, change, reset, shareQuery] = usePublicFilters(calendarFilters);
  const [now, setNow] = useState(
    () =>
      Date.parse(
        catalogSnapshot?.generatedAt ||
          (typeof __YCS_BUILD_GENERATED_AT__ === 'undefined' ? '' : __YCS_BUILD_GENERATED_AT__),
      ) || Date.now(),
  );
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    window.addEventListener('focus', refresh);
    const timer = setInterval(refresh, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const matches = [...community.matches.values()];
  const view = calendarModel(tournaments, matches, filters, now);
  const games = [...new Map(tournaments.map((t) => [disciplineId(t), t.discipline]))];
  const visible = tournaments.filter((t) => !filters.game || filters.game === disciplineId(t));
  const options = visible.map((t) => [
    t.id,
    [t.title, t.season || t.dates?.display].filter(Boolean).join(' · '),
  ]);
  const hasFilter = Object.values(filters).some(Boolean);
  return (
    <main className="season-page calendar-page">
      <SeasonHeading
        eyebrow="Все турниры · Время по Москве"
        title="Календарь матчей"
        tools={<CopyLink search={shareQuery} />}
      >
        Выберите день или найдите матчи своей команды. Время с неизвестным часовым поясом указано отдельно.
      </SeasonHeading>
      <section className="season-filters calendar-filters" aria-label="Фильтры календаря">
        <label>
          <span>Дата МСК</span>
          <span className="calendar-date-control">
            <input
              type="date"
              lang="ru"
              aria-label="Дата МСК"
              value={filters.date}
              onChange={(e) => change({ date: e.target.value })}
            />
            <span className="calendar-date-display" aria-hidden="true">
              {filters.date ? filters.date.split('-').reverse().join('.') : 'Все даты'}
              <CalendarBlank aria-hidden="true" />
            </span>
          </span>
        </label>
        <FilterSelect
          label="Дисциплина"
          value={filters.game}
          placeholder="Все игры"
          options={games}
          onChange={(game) => change({ game, tournament: '' })}
        />
        <FilterSelect
          label="Турнир"
          value={filters.tournament}
          placeholder="Все турниры"
          options={options}
          onChange={(tournament) => change({ tournament })}
        />
        <FilterSelect
          label="Статус"
          value={filters.status}
          placeholder="Любой статус"
          options={Object.entries(matchStates)}
          onChange={(status) => change({ status })}
        />
        <label>
          <span>Команда</span>
          <input
            type="search"
            value={filters.team}
            maxLength={160}
            placeholder="Часть названия"
            onChange={(e) => change({ team: e.target.value }, true)}
          />
        </label>
      </section>
      <div className="season-summary">
        <span aria-live="polite">Найдено матчей · {view.total}</span>
        <button type="button" onClick={() => change({ date: view.today })}>
          <CalendarBlank aria-hidden="true" /> Сегодня
        </button>
        {hasFilter && (
          <button type="button" onClick={reset}>
            Сбросить фильтры
          </button>
        )}
      </div>
      {!view.hasDate && view.future && (
        <div className="calendar-next">
          <span>{filters.date ? 'В этот день игр нет.' : 'Сегодня игр нет.'}</span>
          <button type="button" className="season-text-button" onClick={() => change({ date: view.future })}>
            Ближайшие матчи · {formatMatchday(view.future, true)}
          </button>
        </div>
      )}
      {!view.future &&
        !view.rows.some((g) => ['next', 'live'].includes(g.id)) &&
        view.waiting.length > 0 &&
        !filters.team &&
        !filters.status && (
          <div className="calendar-next">
            <span>Расписание появится после жеребьёвки</span>
            {view.waiting.map((t) => (
              <InternalLink key={t.id} href={'/tournaments/' + t.slug + '?section=info'}>
                {t.title} <ArrowRight aria-hidden="true" />
              </InternalLink>
            ))}
          </div>
        )}
      {!view.total && (
        <SeasonEmpty
          title="Матчи не найдены"
          actions={
            <>
              <button className="season-button is-primary" onClick={reset}>
                Показать все матчи
              </button>
              <SeasonLink href="/tournaments">Каталог турниров</SeasonLink>
            </>
          }
        >
          Проверьте название команды или измените фильтры.
        </SeasonEmpty>
      )}
      {view.rows.map((g) => (
        <GameGroup key={g.id + JSON.stringify(filters)} group={g} />
      ))}
    </main>
  );
}
