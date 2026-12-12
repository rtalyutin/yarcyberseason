import { ArrowRight, ArrowUpRight, Play, Radio, Clock, FilmStrip } from '@phosphor-icons/react';
import { RelatedHall } from './HallOfFame.jsx';
import { useEffect, useState } from 'react';
import { SeasonHeading, SeasonLink, CopyLink, FilterSelect, SeasonEmpty } from './SeasonLayout.jsx';
import { Feedback, PersonLink } from './PublicLibrary.jsx';
import { InternalLink } from './CommunityLinks.jsx';
import { usePublicResource } from '../api/ycs/public.js';
import { usePublicFilters } from '../lib/public-search.js';
import {
  videoQuery,
  videoKinds,
  videoPath,
  visibleVideos,
  facets,
  asTime,
  broadcasts,
} from '../lib/video-library.js';
import { sportPath } from '../lib/community-routes.js';
import { humanDate, seasonName } from '../lib/career.js';
import { casterSchoolPath } from '../lib/caster-school.js';
import { tournaments, catalogSnapshot } from '../data/tournaments/index.js';
import './video-library.css';

function BroadcastList({ items, live }) {
  return (
    <section className="video-air">
      <div className="video-subtitle">
        {live ? <Radio weight="duotone" aria-hidden="true" /> : <Clock aria-hidden="true" />}
        <h2>{live ? 'Сейчас' : 'Ближайшие эфиры'}</h2>
      </div>
      {items.length === 0 ? (
        <p className="season-hint">
          {live ? 'Прямых эфиров сейчас нет.' : 'Появятся после подтверждения времени и площадки.'}
        </p>
      ) : (
        items.map((m) => (
          <article key={m.tournamentId + '/' + m.matchId} className="video-broadcast">
            <small>
              {live ? (
                <strong>В эфире</strong>
              ) : (
                <time dateTime={m.scheduledAt}>
                  {new Date(m.scheduledAt).toLocaleString('ru-RU', {
                    timeZone: 'Europe/Moscow',
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  МСК
                </time>
              )}{' '}
              · {m.tournamentTitle}
            </small>
            <h3>
              {m.team1 || 'Команда уточняется'} — {m.team2 || 'Команда уточняется'}
            </h3>
            <p>{m.roundTitle || m.stageTitle}</p>
            <div className="season-actions">
              {m.broadcast.links.map((link) => (
                <a
                  key={link.platform}
                  className={'season-button' + (live ? ' is-primary' : '')}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
              <InternalLink href={sportPath({ slug: m.tournamentSlug }, m.matchId)}>О матче</InternalLink>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
export function VideoCard({ item: v, preview = false, share = true }) {
  const timed = v.startSeconds != null;
  const at = asTime(v.startSeconds);
  const stamp = at + (v.endSeconds != null ? ' — ' + asTime(v.endSeconds) : '');
  const auto = timed && v.href !== v.url;
  const name = v.platform.replace(/^www\./, '');
  const author = v.credit || '';
  const info = [v.tournament, v.stage, humanDate(v.date)].join(' · ');
  return (
    <article className="video-card" data-video={v.id}>
      <div className="video-meta">
        <span>
          <FilmStrip aria-hidden="true" />
          {videoKinds[v.kind]}
        </span>
        <span>{name}</span>
      </div>
      <div className="video-copy">
        <h3>{v.title}</h3>
        <p>
          {v.team1 || 'Участник уточняется'} — {v.team2 || 'Участник уточняется'}
        </p>
        <small>{info}</small>
        {author && <small>Канал или автор · {author}</small>}
        {v.casters.length > 0 && <small>Кастеры · {v.casters.map((c) => c.name).join(', ')}</small>}
        {timed && (
          <div className="video-time">
            <strong>{stamp}</strong>
            <small>
              {auto ? 'Переход к началу фрагмента.' : 'Откройте запись и перейдите к указанному времени.'}{' '}
              {v.endSeconds != null ? 'Конец указан для ориентира.' : ''}
            </small>
          </div>
        )}
        {!preview && !!(v.players.length + v.teams.length) && (
          <div className="video-tags">
            {v.teams.map((t) => (
              <PersonLink type="team" id={t.id} key={t.id} name={t.name} />
            ))}
            {v.players.map((t) => (
              <PersonLink id={t.id} key={t.id} name={t.name} />
            ))}
          </div>
        )}
      </div>
      <div className="video-foot">
        <a className="video-source" href={v.href} target="_blank" rel="noopener noreferrer">
          {v.href}
        </a>
        <div className="season-actions">
          <a className="season-button is-primary" href={v.href} target="_blank" rel="noopener noreferrer">
            <Play weight="fill" aria-hidden="true" /> {auto ? 'Смотреть с ' + at : 'Смотреть'}{' '}
            <ArrowUpRight aria-hidden="true" />
          </a>
          {timed && <CopyLink label="Копировать таймкод" getText={() => at} />}
          {!preview && <InternalLink href={sportPath(v, v.matchId)}>Результат матча</InternalLink>}
          {!preview && share && (
            <CopyLink
              label="Поделиться"
              getText={() => new URL(videoPath({ video: v.id }), window.location.origin).href}
            />
          )}
        </div>
      </div>
      {!preview && share === 'detail' && <RelatedHall query={{ mediaId: v.id }} />}
    </article>
  );
}
function VideoGrid({ items, share = true }) {
  const [limit, more] = useState(12);
  return (
    <>
      <div className="video-grid">
        {items.slice(0, limit).map((v) => (
          <VideoCard item={v} share={share} key={v.id} />
        ))}
      </div>
      {limit < items.length && (
        <button type="button" className="season-button" onClick={() => more(limit + 12)}>
          Ещё записи · осталось {items.length - limit}
        </button>
      )}
    </>
  );
}
const filters = {
  discipline: ['Дисциплина', 'Все игры'],
  tournamentId: ['Турнир', 'Все турниры'],
  teamId: ['Команда', 'Все команды'],
  playerId: ['Игрок', 'Все игроки'],
  caster: ['Кастер', 'Все кастеры'],
  kind: ['Вид записи', 'Все материалы'],
};
function Records({ data }) {
  const [query, change, clear, shareQuery] = usePublicFilters(videoQuery);
  const items = visibleVideos(data.items, query);
  const options = facets(data.items, query);
  useEffect(() => {
    if (location.hash === '#records') {
      const frame = requestAnimationFrame(() => document.getElementById('records')?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  const selected = query.video || query.matchId || query.season;
  return (
    <>
      {data.partial && (
        <p className="season-hint" role="status">
          Клипы карт пока недоступны. Остальные записи можно смотреть.
        </p>
      )}
      {selected && (
        <div className="season-actions video-context">
          <p>
            {query.video
              ? 'Выбранный материал'
              : query.matchId
                ? 'Записи одного матча'
                : 'Сезон · ' + seasonName(tournaments, query.season)}
          </p>
          <button className="season-button" onClick={clear} type="button">
            Все записи
          </button>
        </div>
      )}
      {!query.video && (
        <>
          <div className="season-filters video-filters" role="search" aria-label="Поиск по видеотеке">
            <label className="is-wide">
              <span>Поиск</span>
              <input
                type="search"
                value={query.search}
                maxLength={160}
                placeholder="Матч, имя, название или канал"
                onChange={(event) => change({ search: event.target.value }, true)}
              />
            </label>
            {Object.entries(filters).map(([id, [label, placeholder]]) => (
              <FilterSelect
                key={id}
                label={label}
                placeholder={placeholder}
                value={query[id]}
                options={options[id]}
                onChange={(value) =>
                  change({
                    [id]: value,
                    ...(id === 'discipline'
                      ? { season: '', tournamentId: '', matchId: '' }
                      : id === 'tournamentId'
                        ? { matchId: '' }
                        : {}),
                  })
                }
              />
            ))}
          </div>
          <div className="season-actions video-context">
            <span role="status">Материалов · {items.length}</span>
            {Object.values(query).some(Boolean) && (
              <button type="button" className="season-button" onClick={clear}>
                Сбросить фильтры
              </button>
            )}
            <CopyLink search={shareQuery} label="Ссылка на подборку" />
          </div>
        </>
      )}
      {items.length ? (
        <VideoGrid key={JSON.stringify(query)} items={items} share={query.video ? 'detail' : true} />
      ) : (
        <SeasonEmpty
          title={
            query.video
              ? 'Материал недоступен'
              : data.items.length
                ? 'По вашему запросу нет записей'
                : 'Записей пока нет'
          }
          actions={
            data.items.length ? (
              <button className="season-button" type="button" onClick={clear}>
                Показать все записи
              </button>
            ) : (
              <SeasonLink href="/results">Итоги турниров</SeasonLink>
            )
          }
        >
          {data.items.length
            ? 'Попробуйте другую подборку.'
            : 'После проверки записи и фрагменты появятся здесь.'}
        </SeasonEmpty>
      )}
    </>
  );
}
export default function VideoLibrary() {
  const res = usePublicResource('mediaLibrary', { list: true });
  const { live, next } = broadcasts(catalogSnapshot);
  return (
    <main className="season-page video-library">
      <SeasonHeading
        title="Трансляции"
        eyebrow="ЯрКиберСезон · эфир"
        tools={
          <>
            <a className="season-button is-primary" href="#records">
              Записи и моменты
            </a>
            <SeasonLink href={casterSchoolPath}>Школа кастеров</SeasonLink>
          </>
        }
      >
        Все турниры сезона. Время эфиров указано по Москве.
      </SeasonHeading>
      <div className="video-program">
        <BroadcastList items={live} live />
        <BroadcastList items={next} />
      </div>
      <section id="records">
        <div className="video-subtitle">
          <FilmStrip aria-hidden="true" />
          <h2>Записи и моменты</h2>
        </div>
        <Feedback resource={res}>{res.data && <Records data={res.data} />}</Feedback>
      </section>
    </main>
  );
}
export function RelatedVideos({ query, resource, selected }) {
  const local = usePublicResource('mediaLibrary', { list: true, query }, !resource);
  const result = resource || local;
  const items = (result.data?.items || []).filter((v) => !selected || !v.mapKey || v.mapKey === selected.key);
  if (!items.length && !query.matchId && !query.playerId && !query.teamId) return null;
  return (
    <section className="related-stories video-library">
      <div className="career-subhead">
        <h2>{selected ? 'Записи матча · карта ' + selected.number : 'Записи и моменты'}</h2>
        <InternalLink href={videoPath(items.length ? query : {})}>
          {items.length ? 'Вся подборка' : 'Другие записи'} <ArrowRight aria-hidden="true" />
        </InternalLink>
      </div>
      {items.length ? (
        <VideoGrid items={items.slice(0, 3)} share={false} />
      ) : (
        <p className="season-hint" role="status">
          {result.loading
            ? 'Проверяем видеотеку…'
            : !result.data || result.data.partial
              ? 'Часть записей сейчас недоступна.'
              : 'Здесь пока нет опубликованных записей.'}
        </p>
      )}
    </section>
  );
}
