import { RelatedHall } from './HallOfFame.jsx';
import { ArrowUpRight, ArrowRight } from '@phosphor-icons/react';
import { InternalLink } from './CommunityLinks.jsx';
import { Feedback, PersonLink } from './PublicLibrary.jsx';
import { CopyLink, SeasonLink, SeasonHeading, FilterSelect, SeasonEmpty } from './SeasonLayout.jsx';
import { usePublicResource } from '../api/ycs/public.js';
import { usePublicFilters } from '../lib/public-search.js';
import { detailHref, sportPath, tournamentPath, publicLink } from '../lib/community-routes.js';
import { factKinds, sourceMatches, sourceUnits } from '../lib/editorial.js';
import { gamesOf, humanDate } from '../lib/career.js';
import { tournaments } from '../data/tournaments/index.js';
import './stories.css';

export function StoryList({ items }) {
  return (
    <div className="story-grid">
      {items.map((s) => (
        <article key={s.id} className="story-item">
          <div className="story-meta">
            <span>{factKinds[s.facts[0].kind]}</span>
            <time dateTime={s.publishedAt}>{humanDate(s.publishedAt)}</time>
          </div>
          <h3>
            <InternalLink href={detailHref('stories', s.slug)}>
              {s.title} <ArrowUpRight aria-hidden="true" />
            </InternalLink>
          </h3>
          <p>{s.lead}</p>
          <small>
            {s.tournament} · {s.discipline}
          </small>
        </article>
      ))}
    </div>
  );
}
export function RelatedStories({ query = {}, home = false }) {
  return (
    <>
      <StoryLinks query={query} home={home} />
      {!home && <RelatedHall query={query} />}
    </>
  );
}
function StoryLinks({ query, home }) {
  const { data } = usePublicResource('stories', { list: true, query });
  if (!data?.items.length) return null;
  return (
    <section className="related-stories">
      <div className="career-subhead">
        <h2>{home ? 'Истории сезона' : 'Истории'}</h2>
        <InternalLink
          href={publicLink('/stories', { discipline: query.discipline, tournamentId: query.tournamentId })}
        >
          Все истории <ArrowRight aria-hidden="true" />
        </InternalLink>
      </div>
      <StoryList items={home ? data.items.slice(0, 3) : data.items} />
    </section>
  );
}
export function SourceBoard({ facts, privateView = false }) {
  const games = sourceMatches(facts);
  return (
    <div className="story-sources">
      {games.map((m) => {
        const content = (
          <>
            <span>
              {humanDate(m.date)} · {m.stage}
            </span>
            <div className="story-match">
              <strong>{m.team1}</strong>
              <b>{m.score ? m.score.join(' : ') : '—'}</b>
              <strong>{m.team2}</strong>
            </div>
            {m.score && <small>Счёт · {sourceUnits[m.unit]}</small>}
            {m.maps.map((map) => (
              <small key={map.number}>
                Карта {map.number} · {map.rounds.join(' : ')} по раундам
              </small>
            ))}
            <span>
              Протокол матча <ArrowUpRight aria-hidden="true" />
            </span>
          </>
        );
        const href = sportPath(m, m.matchId),
          key = m.tournamentId + '/' + m.matchId;
        return privateView ? (
          <a key={key} href={href} target="_blank" rel="noreferrer">
            {content}
          </a>
        ) : (
          <InternalLink key={key} href={href}>
            {content}
          </InternalLink>
        );
      })}
      {facts.map((f) => (
        <div key={f.id}>
          <p>{f.coverage}</p>
          {f.measurements.map((m, i) => (
            <p key={i}>
              {m.name} · {m.value} {m.unit}
            </p>
          ))}
          {f.kind === 'mvp' &&
            f.proof.map((p) => (
              <InternalLink key={p.id} href={detailHref('achievements', p.id)}>
                Основание награды
              </InternalLink>
            ))}
          {privateView && <small>Версия · {f.revision.slice(0, 12)}</small>}
        </div>
      ))}
    </div>
  );
}
export function StoryBody({ item, preview = false }) {
  return (
    <article className={'story-page' + (preview ? ' is-preview' : '')}>
      <header>
        <div className="story-meta">
          <span>
            {item.discipline} · {item.tournament}
          </span>
          {item.publishedAt ? (
            <time dateTime={item.publishedAt}>{humanDate(item.publishedAt)}</time>
          ) : (
            <span>Предпросмотр</span>
          )}
        </div>
        {preview ? <h2>{item.title}</h2> : <h1>{item.title}</h1>}
        <p className="story-lead">{item.lead}</p>
        <p className="story-byline">{item.author}</p>
      </header>
      <div className="story-columns">
        <div>
          <div className="story-text">
            {item.body.split(/\n+/).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          {!preview && (
            <>
              <div className="story-links">
                <InternalLink href={tournamentPath(item.facts[0])}>{item.tournament}</InternalLink>
                {item.teams.map((t) => (
                  <PersonLink type="team" id={t.id} key={t.id} name={t.name} />
                ))}
                {item.players.map((t) => (
                  <PersonLink id={t.id} key={t.id} name={t.name} />
                ))}
                {item.media.map((t) => (
                  <InternalLink href={publicLink('/broadcasts', { video: t.id }) + '#records'} key={t.id}>
                    {t.name}
                  </InternalLink>
                ))}
              </div>
              <div className="season-actions">
                <CopyLink />
                <SeasonLink href={publicLink('/stories', { tournamentId: item.tournamentId })}>
                  Истории турнира
                </SeasonLink>
              </div>
            </>
          )}
        </div>
        <div className="stories-sources" role="group" aria-label="Источники">
          <h2>Источники</h2>
          <SourceBoard facts={item.facts} privateView={preview} />
        </div>
      </div>
    </article>
  );
}
export function StoryDetail({ id }) {
  const resource = usePublicResource('story', { params: { id } });
  return (
    <Feedback resource={resource} missing="История недоступна">
      {resource.data && (
        <>
          <StoryBody item={resource.data} />
          <RelatedHall query={{ storyId: resource.data.id }} />
        </>
      )}
    </Feedback>
  );
}
const filters = { discipline: '', tournamentId: '' };
export function Stories() {
  const [query, update, clear, shareQuery] = usePublicFilters(filters);
  const resource = usePublicResource('stories', { list: true, query });
  const games = gamesOf(tournaments),
    events = tournaments.filter((e) => !query.discipline || query.discipline === e.disciplineId);
  return (
    <>
      <SeasonHeading eyebrow="Редакция ЯКС" title="Истории" tools={<CopyLink search={shareQuery} />}>
        Матчи, встречи соперников и итоги турниров со ссылками на протоколы.
      </SeasonHeading>
      <div className="season-filters">
        <FilterSelect
          label="Дисциплина"
          options={games}
          value={query.discipline}
          placeholder="Все дисциплины"
          onChange={(discipline) => update({ discipline, tournamentId: '' })}
        />
        <FilterSelect
          label="Событие"
          options={events.map((e) => [e.id, e.title])}
          value={query.tournamentId}
          placeholder="Все события"
          onChange={(tournamentId) => update({ tournamentId })}
        />
      </div>
      <Feedback resource={resource}>
        {resource.data?.items?.length ? (
          <StoryList items={resource.data.items} />
        ) : (
          <SeasonEmpty
            title="Здесь пока нет историй"
            actions={
              <>
                <button className="season-button" type="button" onClick={clear}>
                  Сбросить фильтры
                </button>
                <SeasonLink href="/results">Архив результатов</SeasonLink>
              </>
            }
          />
        )}
      </Feedback>
    </>
  );
}
