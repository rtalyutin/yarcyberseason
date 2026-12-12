import { RelatedVideos } from './VideoLibrary.jsx';
import { RelatedStories } from './Stories.jsx';
import { ArrowUpRight } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { tournaments } from '../data/tournaments/index.js';
import { community } from '../data/community.js';
import { humanDate, seasonQuery, seasonName, matchesPeriod, teamOutcome } from '../lib/career.js';
import { matchKey, upcomingMatches } from '../lib/community.js';
import { usePublicResource } from '../api/ycs/public.js';
import { usePublicFilters } from '../lib/public-search.js';
import { personPath, publicLink, tournamentPath } from '../lib/community-routes.js';
import { InternalLink } from './CommunityLinks.jsx';
import { SeasonHeading, SeasonEmpty, CopyLink, SeasonLink } from './SeasonLayout.jsx';
import { EventLink, Feedback, PersonLink, SeasonFilters, ErrorReport, Face } from './PublicLibrary.jsx';
import { SubjectRank } from './Rankings.jsx';
import { SubjectAwards } from './Achievements.jsx';
import { PreparationLink } from './PreparationLink.jsx';

function Members({ people }) {
  return (
    <ul className="career-members">
      {people.map((p) => (
        <li key={p.id}>
          <PersonLink id={p.id} name={p.name} />
          <small>{p.role}</small>
        </li>
      ))}
    </ul>
  );
}
export function MatchPlayers({ match }) {
  const { data } = usePublicResource('players', { list: true, query: { tournamentId: match.tournamentId } });
  const entries = data?.items.flatMap((p) =>
    p.history
      .filter((h) => h.tournamentId === match.tournamentId && h.matchIds.includes(match.id))
      .map((h) => ({ ...h, id: p.id })),
  );
  if (!entries?.length) return null;
  return (
    <section className="career-section match-people">
      <h2>Подтверждённые участники</h2>
      {[...new Map(entries.map((r) => [r.teamId, r.teamName]))].map(([id, name]) => (
        <div key={id}>
          <h3>{name}</h3>
          <Members people={entries.filter((p) => p.teamId === id)} />
        </div>
      ))}
    </section>
  );
}

export function Players() {
  const [value, change, clear, shareQuery] = usePublicFilters(seasonQuery);
  const [search, find] = useState('');
  const resource = usePublicResource('players', { list: true, query: value });
  const items =
    resource.data?.items.filter((p) =>
      [p.name, ...p.aliases].some((n) =>
        n.toLocaleLowerCase('ru').includes(search.trim().toLocaleLowerCase('ru')),
      ),
    ) || [];
  return (
    <>
      <SeasonHeading eyebrow="Спортивная история" title="Игроки" tools={<CopyLink search={shareQuery} />}>
        Открытые профили участников с подтверждёнными выступлениями за команды сезона.
      </SeasonHeading>
      <SeasonFilters value={value} onChange={change}>
        <label>
          Ник игрока
          <input
            type="search"
            value={search}
            onChange={(e) => find(e.target.value)}
            placeholder="Найти игрока"
            autoComplete="off"
          />
        </label>
      </SeasonFilters>
      <Feedback resource={resource}>
        {items.length ? (
          <div className="players-grid">
            {items.map((p) => (
              <PersonLink className="player-row" key={p.id} id={p.id}>
                <Face name={p.name} url={p.avatar} />
                <span>
                  <b>{p.name}</b>
                  <small>{[...new Set(p.history.map((h) => h.discipline))].join(' · ')}</small>
                  <small>{p.history[0].teamName}</small>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </PersonLink>
            ))}
          </div>
        ) : (
          <SeasonEmpty
            title="Нет подтверждённых выступлений"
            actions={
              <>
                <button
                  className="season-button"
                  type="button"
                  onClick={() => {
                    find('');
                    clear();
                  }}
                >
                  Сбросить фильтры
                </button>
                <SeasonLink href="/results">Итоги турниров</SeasonLink>
              </>
            }
          >
            Здесь появляются только проверенные и разрешённые к показу профили.
          </SeasonEmpty>
        )}
      </Feedback>
    </>
  );
}
function Appearance({ h, item, team }) {
  const event = tournaments.find((t) => t.id === h.tournamentId);
  const published = h.place ? h.place + '-е место' : h.stage || 'Место не опубликовано';
  const games = team ? h.matches : h.matchIds;
  return (
    <article className="appearance">
      <div className="appearance-label">
        <small>
          {event?.discipline || h.discipline} · {seasonName(tournaments, h.seasonId)}
        </small>
        <h3>
          <InternalLink href={tournamentPath(h)}>{h.title}</InternalLink>
        </h3>
        <p>{event?.dates?.display || h.dates || ''}</p>
        <p>
          <EventLink id={h.tournamentId}>{published}</EventLink>
        </p>
      </div>
      <div className="appearance-details">
        {team ? (
          <>
            <b>{h.teamName}</b>
            {h.members?.length ? (
              <Members people={h.members} />
            ) : (
              <p>Состав на этот турнир не опубликован.</p>
            )}
          </>
        ) : (
          <>
            <b>
              {h.name} · {h.role}
            </b>
            <p>
              <PersonLink id={h.teamId} type="team" name={h.teamName} />
            </p>
          </>
        )}
        {!!games?.length && (
          <details>
            <summary>
              {team ? 'Матчи команды' : 'Подтверждённые матчи'} · {games.length}
            </summary>
            <ul>
              {games.map((id) => {
                const m = community.matches.get(matchKey(h.tournamentId, id));
                return (
                  <li key={id}>
                    <EventLink id={h.tournamentId} matchId={id} />{' '}
                    {m?.technical
                      ? '· технический исход'
                      : m?.result?.score
                        ? '· ' + m.result.score.join(' : ')
                        : ''}
                  </li>
                );
              })}
            </ul>
          </details>
        )}
        {!team &&
          (h.metrics?.length ? (
            <ul>
              {h.metrics.map((m, i) => (
                <li key={i}>
                  <EventLink id={h.tournamentId} matchId={m.matchId}>
                    {m.label} · {m.value} {m.unit}
                  </EventLink>
                </li>
              ))}
            </ul>
          ) : (
            <p>Статистика не опубликована</p>
          ))}
        <ErrorReport subject={item.name} event={h} id={item.id} type={team ? 'team' : 'player'} />
      </div>
    </article>
  );
}

function TeamStats({ history, team }) {
  const games = history
    .flatMap((h) =>
      h.matches.map((id) => ({
        match: community.matches.get(matchKey(h.tournamentId, id)),
        teamId: h.teamId,
      })),
    )
    .filter((g) => g.match);
  const records = games
    .map(({ match, teamId }) => ({
      match,
      opponent: match.team1Id === teamId ? match.team2Id : match.team1Id,
      result: teamOutcome(match, teamId),
    }))
    .filter((r) => r.result && r.result !== 'next');
  const next = upcomingMatches({ matches: games.map((g) => g.match) })[0];
  const opponents = [...new Set(records.map((r) => r.opponent).filter(Boolean))];
  return (
    <div className="career-section">
      <div className="career-subhead">
        <h2>{next ? 'Ближайшая встреча' : 'История встреч'}</h2>
        <InternalLink href={publicLink('/matches', { team: team.name })}>Календарь команды →</InternalLink>
      </div>
      {next && (
        <p>
          <EventLink id={next.tournamentId} matchId={next.id} /> · {humanDate(next.scheduledAt || next.date)}
        </p>
      )}
      {records.length ? (
        <>
          <dl className="career-totals">
            {[
              ['won', 'Победы'],
              ['lost', 'Поражения'],
              ['draw', 'Ничьи'],
              ['technical', 'Технические исходы'],
            ].map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{records.filter((r) => r.result === key).length}</dd>
              </div>
            ))}
          </dl>
          {opponents.length > 0 && (
            <details className="career-opponents">
              <summary>Противостояния · {opponents.length}</summary>
              {opponents.map((id) => {
                const all = records.filter((r) => r.opponent === id);
                return (
                  <div key={id}>
                    <PersonLink type="team" id={id} name={community.getTeam(id)?.name || id} />
                    <ul>
                      {all.map(({ match: m }) => (
                        <li key={m.key}>
                          <EventLink id={m.tournamentId} matchId={m.id}>
                            {m.tournamentTitle} · {m.roundTitle || m.stageTitle} ·{' '}
                            {m.technical ? 'технический исход' : m.result?.score?.join(' : ') || 'матч'}
                          </EventLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </details>
          )}
        </>
      ) : (
        <p className="season-hint">Общая статистика пока не опубликована.</p>
      )}
    </div>
  );
}

function History({ item, team, tools }) {
  const [value, change, clear, shareQuery] = usePublicFilters(seasonQuery);
  const shown = item.history.filter((h) => matchesPeriod(h, value));
  const events = tournaments.filter((e) => item.history.some((h) => h.tournamentId === e.id));
  const games = [...new Set(shown.map((h) => h.disciplineId))];
  const type = team ? 'team' : 'player';
  const logo = team ? community.getTeam(item.id)?.logo : item.avatar;
  const links = [...new Set(events.map((e) => e.discipline))];
  return (
    <>
      <div className={'career-head' + (item.name.length > 45 ? ' long-title' : '')}>
        <Face name={item.name} logo={team} url={logo} />
        <SeasonHeading
          title={item.name}
          eyebrow={(team ? 'Команда' : 'Игрок') + ' · ' + links.join(' / ')}
          tools={<CopyLink search={shareQuery} label="Ссылка с фильтрами" />}
        >
          {item.aliases.length
            ? (team ? 'Прежние названия — ' : 'Другие ники — ') + item.aliases.join(', ')
            : null}
        </SeasonHeading>
      </div>
      {tools}
      <SeasonFilters value={value} onChange={change} events={events} />
      {shown.length ? (
        <>
          {team && <TeamStats history={shown} team={item} />}
          <section className="career-section">
            <h2>{team ? 'Турниры и составы' : 'Выступления'}</h2>
            {shown.map((h) => (
              <Appearance key={h.tournamentId + '/' + h.teamId} h={h} team={team} item={item} />
            ))}
          </section>
          <section className="career-section">
            <h2>Рейтинг</h2>
            {games.map((id) => (
              <SubjectRank key={id} type={type} id={item.id} discipline={id} season={value.season} />
            ))}
          </section>
          <SubjectAwards type={type} id={item.id} value={value} />
          <RelatedStories query={{ ...value, [team ? 'teamId' : 'playerId']: item.id }} />
          <RelatedVideos query={{ ...value, [team ? 'teamId' : 'playerId']: item.id }} />
          <div className="season-actions">
            <PreparationLink
              program={team ? 'team-start' : 'individual'}
              source={personPath(type, item.id)}
              discipline={
                games.length === 1
                  ? tournaments.find((t) => t.disciplineId === games[0])?.discipline
                  : undefined
              }
            >
              {team ? 'Подготовить команду к турниру' : 'Тренировка с разбором игры'}
            </PreparationLink>
          </div>
        </>
      ) : (
        <SeasonEmpty
          title="Нет подтверждённых выступлений"
          actions={
            <button type="button" className="season-button" onClick={clear}>
              Сбросить фильтры
            </button>
          }
        />
      )}
    </>
  );
}
export function Player({ id }) {
  const resource = usePublicResource('playerProfile', { params: { id } });
  useEffect(() => {
    if (resource.data?.id && id !== resource.data.id) {
      window.history.replaceState(
        window.history.state,
        '',
        personPath('player', resource.data.id) + window.location.search + window.location.hash,
      );
      // After a merge, future reads belong to the canonical target in the address bar.
      window.dispatchEvent(new Event('popstate'));
    }
  }, [resource.data?.id, id]);
  return (
    <>
      {!resource.data && <SeasonHeading title="Профиль игрока" eyebrow="Спортивная история" />}
      <Feedback resource={resource} missing="Профиль недоступен">
        {resource.data && <History item={resource.data} />}
      </Feedback>
    </>
  );
}
export function TeamHistory({ team, tools, fallback }) {
  const resource = usePublicResource('teamHistory', { params: { id: team.id } });
  if (resource.error || (!resource.loading && !resource.data)) return fallback;
  return (
    <main className="season-page">
      <nav className="library-nav" aria-label="Навигация команды">
        <InternalLink href="/tournaments">Турниры</InternalLink>
        <InternalLink href="/rankings">Рейтинг команд</InternalLink>
        <InternalLink href="/players">Игроки</InternalLink>
      </nav>
      <Feedback resource={resource}>
        {resource.data && <History team item={resource.data} tools={tools} />}
      </Feedback>
    </main>
  );
}
