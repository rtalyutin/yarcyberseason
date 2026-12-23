import { LazySection } from './LazySection.jsx';
import { initialOrder, orderHref } from '../lib/tournament-order.js';
import { PreparationLink } from './PreparationLink.jsx';
import { lazy, useRef } from 'react';
import { ArrowUpRight, X } from '@phosphor-icons/react';
import { projectContent } from '../data/project-content.js';
import { getTournament } from '../data/tournaments/index.js';
import { getTournamentModel, getTournamentOutcome, participantCount } from '../lib/tournament.js';
import { InternalLink } from './CommunityLinks.jsx';
import { SeasonNotice, infoHref } from './SeasonHome.jsx';
import {
  seasonSelection,
  tournaments,
  currentTournament,
  nextTournament,
} from '../data/tournaments/index.js';
import { homeSeason, publicResult } from '../lib/home-season.js';

// Editorial selection. Dates, participants, fixtures and outcomes stay with the tournament.
const TournamentOrder = lazy(() =>
  import('./TournamentOrder.jsx').then((module) => ({ default: module.TournamentOrder })),
);
const cases = [
  { slug: 'cs2-lce-november-2026', title: 'Лига цифровой экономики' },
  { slug: 'dota2-autumn-2026', title: 'ЯрКиберСезон · Осень' },
];
const pluralRules = new Intl.PluralRules('ru');
const teamForms = { one: 'команда', few: 'команды', many: 'команд' };
const matchForms = { one: 'матч', few: 'матча', many: 'матчей' };

function quantity(value, forms) {
  return `${value} ${forms[pluralRules.select(value)]}`;
}

function TournamentCase({ tournament, title }) {
  if (!tournament) return null;
  const root = `/tournaments/${tournament.slug}`;
  const matches = getTournamentModel(tournament).matches;
  const outcome = getTournamentOutcome(tournament);
  const titleMatch = matches.find((m) => m.id === 'lce-final');
  const final = outcome?.final;
  const result = publicResult(final, tournament.discipline);
  const fixture = final || titleMatch;
  const section = outcome
    ? 'results'
    : tournament.stages.some((stage) => stage.id === 'table')
      ? 'table'
      : 'matches';
  const count = participantCount(tournament);
  const game =
    tournament.discipline === 'Dota 2'
      ? 'dota2-5'
      : tournament.eventCover === 'mir-tankov'
        ? 'tanks-3'
        : 'cs2-5';
  const similar = orderHref({
    ...initialOrder,
    game,
    count: count ? String(count) : '',
    example: tournament.id,
  });
  return (
    <li className="operator-case">
      <InternalLink className="operator-case-link" href={root}>
        <span className="operator-date">{tournament.dates.display}</span>
        <strong>{title}</strong>
        <span className="operator-game">
          {tournament.discipline === 'Counter-Strike 2' ? 'CS2' : tournament.discipline}
        </span>
        <span className="operator-count">
          {quantity(participantCount(tournament), teamForms)} · {quantity(matches.length, matchForms)}
        </span>
        <ArrowUpRight aria-hidden="true" />
      </InternalLink>
      <div className="operator-example">
        <InternalLink href={root + '?section=' + section}>
          {outcome ? 'Итоги турнира' : section === 'table' ? 'Таблица и результаты' : 'Все матчи'}
        </InternalLink>
        {fixture && (
          <InternalLink href={root + '/matches/' + fixture.id}>Финал {fixture.bestOf}</InternalLink>
        )}
        <InternalLink href={similar}>
          Провести похожий <ArrowUpRight aria-hidden="true" />
        </InternalLink>
      </div>
      {final && (
        <details className="operator-case-detail">
          <summary>Результат финала</summary>
          <InternalLink href={`${root}/matches/${final.id}`}>
            {final.team1}{' '}
            <b>
              <output
                aria-live="off"
                aria-label={result?.score ? result.label + ' ' + result.score.join(':') : result?.label}
              >
                {result?.score?.join(':') || '—'}
              </output>
            </b>{' '}
            {final.team2} · {result?.label} · Страница матча
          </InternalLink>
        </details>
      )}
    </li>
  );
}

export function CorporateHome({ children }) {
  const dialog = useRef(null);
  const season = homeSeason(tournaments, seasonSelection, nextTournament, currentTournament);
  const lead = season.intro;
  const examples = [
    ...new Map(
      [...cases.map((c) => getTournament(c.slug)).filter(Boolean), ...(seasonSelection?.completed || [])].map(
        (item) => [item.id, item],
      ),
    ).values(),
  ].slice(0, 3);
  function openContact(event) {
    if (!dialog.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    dialog.current.showModal();
  }

  return (
    <main className="operator-home">
      <section className="operator-hero" aria-labelledby="home-title">
        <div className="operator-copy">
          <p className="operator-kicker">Турнирный оператор · Ярославль</p>
          <h1 id="home-title">
            Проводим
            <br />
            турниры<span>.</span>
          </h1>
          <p className="operator-intro">
            Организуем турниры для компаний и сообщества. Подберём формат, арендуем технику, наймём персонал и
            проведём трансляции.
          </p>
          <div className="operator-actions">
            <InternalLink className="operator-primary" href="/corporate#order">
              Подобрать формат
            </InternalLink>
            <a
              className="operator-link"
              href={projectContent.contactTelegramUrl}
              onClick={openContact}
              aria-haspopup="dialog"
            >
              Обсудить свой турнир
            </a>
            {lead && (
              <InternalLink className="operator-link" href={infoHref(lead)}>
                {lead.title}
              </InternalLink>
            )}
            <PreparationLink program="first-tournament" source="/corporate">
              Провести пробную игру для сотрудников
            </PreparationLink>
          </div>
        </div>
        <img
          className="operator-stage"
          src="/assets/corporate-tournament-stage.webp"
          width="931"
          height="576"
          alt="Турнир в разрезе. Команды за игровыми столами, комментаторы у микрофонов и режиссёр за пультом трансляции."
          fetchPriority="high"
        />
      </section>
      {season.notices.map((t) => (
        <SeasonNotice key={t.id} t={t} liveGames={season.liveGames} />
      ))}
      <LazySection
        loading="Загружаем варианты заказа…"
        fallback={
          <a id="order" href={projectContent.contactTelegramUrl} rel="noreferrer" target="_blank">
            Написать организатору
          </a>
        }
      >
        <TournamentOrder examples={examples} />
      </LazySection>
      {examples.length > 0 && (
        <section className="operator-cases" aria-labelledby="operator-cases-title">
          <header>
            <h2 id="operator-cases-title">Проведённые турниры</h2>
            <InternalLink className="operator-link" href="/results">
              Весь архив
            </InternalLink>
          </header>
          <ul>
            {examples.map((t) => (
              <TournamentCase key={t.id} title={t.title} tournament={t} />
            ))}
          </ul>
          <InternalLink className="operator-link" href="/tournaments">
            Каталог турниров и условия участия <ArrowUpRight aria-hidden="true" />
          </InternalLink>
        </section>
      )}
      <div className="atlas-home operator-partners">{children}</div>
      <dialog className="operator-contact" ref={dialog} aria-labelledby="operator-contact-title">
        <form method="dialog">
          <button aria-label="Закрыть" type="submit">
            <X size={22} aria-hidden="true" />
          </button>
        </form>
        <p className="operator-kicker">ЯрКиберСезон</p>
        <h2 id="operator-contact-title">Обсудить свой турнир</h2>
        <p>
          Роман Талютин, организатор ЯКС. Расскажите, для кого вы хотите провести турнир, какую игру и платформу выбрали
          и сколько человек будут участвовать.
        </p>
        <div className="operator-actions">
          <a
            className="operator-primary"
            href={projectContent.contactTelegramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Написать в Telegram
          </a>
          <a className="operator-link" href={`mailto:${projectContent.contactEmail}`}>
            {projectContent.contactEmail}
          </a>
        </div>
        <p className="operator-sponsors">
          Для спонсоров — <InternalLink href="/partners">партнёрство с ЯКС</InternalLink>.
        </p>
      </dialog>
    </main>
  );
}
