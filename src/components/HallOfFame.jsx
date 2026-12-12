import { ArrowRight, Trophy, ArrowUpRight, Quotes, Medal } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { Feedback, PersonLink, SeasonFilters } from './PublicLibrary.jsx';
import { CopyLink, FilterSelect, SeasonEmpty, SeasonHeading, SeasonLink } from './SeasonLayout.jsx';
import { InternalLink } from './CommunityLinks.jsx';
import { usePublicResource } from '../api/ycs/public.js';
import { usePublicFilters } from '../lib/public-search.js';
import { hallQuery, hallKinds, hallPath, showcase } from '../lib/hall.js';
import { asTime, videoPath } from '../lib/video-library.js';
import { humanDate, formatNumber } from '../lib/career.js';
import { sportPath, detailHref } from '../lib/community-routes.js';
import './hall.css';

function Laurel({ kind }) {
  const Icon = kind === 'quote' ? Quotes : kind === 'champion' ? Trophy : Medal;
  return (
    <div className="hall-medal" aria-hidden="true">
      <svg viewBox="0 0 220 220" focusable="false">
        <g fill="none" stroke="currentColor">
          <circle cx="110" cy="110" r="68" strokeWidth="1.5" />
          <circle cx="110" cy="110" r="60" strokeDasharray="1 4" />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? 'translate(220 0) scale(-1 1)' : ''}>
              <path d="M118 207C32 191 -6 106 54 34" strokeWidth="2" />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <g key={i} transform={'rotate(' + (i * 18 - 56) + ' 110 110)'}>
                  <path
                    d="M24 128Q4 123 6 96Q20 105 24 128ZM24 121Q39 111 38 92Q24 103 24 121Z"
                    fill="currentColor"
                    stroke="none"
                  />
                </g>
              ))}
            </g>
          ))}
        </g>
        <path d="M110 3L117 16L110 29L103 16Z" fill="currentColor" />
      </svg>
      <Icon weight="duotone" />
    </div>
  );
}
function Cover({ item }) {
  const [failed, hide] = useState(false);
  const { cover, kind } = item;
  return cover && !failed ? (
    <figure className="hall-cover">
      <img src={cover.image} width="900" height="650" alt={cover.alt} onError={() => hide(true)} />
      <figcaption>{cover.alt}</figcaption>
    </figure>
  ) : (
    <Laurel kind={kind} />
  );
}
export function Exhibit({ item, preview = false }) {
  const { game, voice, record } = item;
  return (
    <article className="hall-exhibit">
      <div className="hall-stage">
        <Cover key={item.cover?.image || item.id} item={item} />
        <div className="hall-title">
          <div className="hall-meta">
            <span>{hallKinds[item.kind]}</span>
            <time dateTime={item.date}>{humanDate(item.date)}</time>
          </div>
          <h2>{item.title}</h2>
          <p>
            {item.discipline} · {item.tournament} · {item.season}
          </p>
          {game && (
            <div className="hall-score">
              <strong>{game.team1}</strong>
              <b>{game.score.join(' : ')}</b>
              <strong>{game.team2}</strong>
              <small>
                {game.stage} ·{' '}
                {game.unit === 'series'
                  ? 'Счёт серии'
                  : game.unit === 'rounds'
                    ? 'Раунды'
                    : 'Счёт по протоколу'}
              </small>
            </div>
          )}
          {!preview && (
            <div className="season-actions">
              {game && (
                <SeasonLink primary href={sportPath(item, game.id)}>
                  Открыть матч
                </SeasonLink>
              )}
              {item.media.map((v) => (
                <SeasonLink key={v.id} href={videoPath({ video: v.id })}>
                  {v.name}
                </SeasonLink>
              ))}
              <CopyLink
                label="Ссылка на историю"
                getText={() => new URL(hallPath(item.id), location.origin).href}
              />
            </div>
          )}
        </div>
      </div>
      <div className="hall-notes">
        <div>
          {voice && (
            <blockquote className="hall-quote">
              <p>«{voice.words}»</p>
              <footer>
                {voice.name} ·{' '}
                <a target="_blank" rel="noopener noreferrer" href={item.voiceHref}>
                  Перейти к записи · {asTime(voice.time)} <ArrowUpRight aria-hidden="true" />
                </a>
              </footer>
            </blockquote>
          )}
          <p className="hall-narrative">{item.story}</p>
          {record && (
            <div className="hall-record">
              <h3>{record.achievement}</h3>
              <strong>
                {formatNumber(record.value)} {record.unit}
              </strong>
              <p>
                {humanDate(record.from)} — {humanDate(record.through)}
              </p>
              <p>{record.method}</p>
              {item.partial && <p>Результат среди учтённых матчей.</p>}
            </div>
          )}
          {!!game?.progression?.length && (
            <>
              <h3>Ход серии</h3>
              <ol className="hall-progress">
                {game.progression.map((s) => (
                  <li key={s.number}>
                    <small>Карта {s.number}</small>
                    <b>{s.score.join(' : ')}</b>
                    <span>{s.winner}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
        <div className="hall-sources" role="group" aria-label="Участники и источники">
          {!!item.teams.length && (
            <div className="hall-links">
              {item.teams.map((t) =>
                preview ? (
                  <strong key={t.id}>{t.name}</strong>
                ) : (
                  <PersonLink key={t.id} type="team" id={t.id} name={t.name} />
                ),
              )}
            </div>
          )}
          {!!item.players.length && (
            <>
              <h3>{item.kind === 'champion' ? 'Состав того сезона' : 'Игроки'}</h3>
              <ul>
                {item.players.map((p) => (
                  <li key={p.id}>
                    {preview ? p.name : <PersonLink id={p.id} name={p.name} />} · {p.role}
                  </li>
                ))}
              </ul>
            </>
          )}
          {!preview &&
            item.publications.map((s) => (
              <InternalLink key={s.id} href={detailHref('stories', s.slug)}>
                {s.name} <ArrowRight aria-hidden="true" />
              </InternalLink>
            ))}
          {item.facts.map((f) => (
            <small key={f.id}>{f.name}</small>
          ))}
          <a target="_blank" rel="noopener noreferrer" href={item.source}>
            Первоисточник <ArrowUpRight aria-hidden="true" />
          </a>
          <small>{item.author}</small>
        </div>
      </div>
    </article>
  );
}
function Selection({ items, value, set, clear }) {
  const top = useRef();
  const { options, featured, timeline } = showcase(items, value);
  const update = (patch) => set({ ...patch, story: '' });
  if (!items.length)
    return (
      <SeasonEmpty title="Зал пока пуст" actions={<SeasonLink href="/results">Итоги турниров</SeasonLink>}>
        Подборка появится после проверки и выпуска первых историй.
      </SeasonEmpty>
    );
  return (
    <>
      <div ref={top} tabIndex={-1} className="hall-selected">
        {featured ? (
          <Exhibit key={featured.id} item={featured} />
        ) : (
          <SeasonEmpty
            title={value.story ? 'История недоступна' : 'В этой подборке нет историй'}
            actions={
              <button className="season-button" onClick={clear} type="button">
                Открыть все истории
              </button>
            }
          >
            Выберите другой сезон или раздел.
          </SeasonEmpty>
        )}
      </div>
      <div className="career-subhead">
        <h2>Хронология</h2>
        {Object.values(value).some(Boolean) && (
          <button className="season-button" type="button" onClick={clear}>
            Сбросить фильтры
          </button>
        )}
      </div>
      <SeasonFilters value={value} onChange={update} events={items}>
        <FilterSelect
          label="Раздел"
          placeholder="Все разделы"
          options={options}
          value={value.section}
          onChange={(section) => update({ section })}
        />
      </SeasonFilters>
      <ol className="hall-timeline">
        {timeline.map((v) => (
          <li key={v.id}>
            <time dateTime={v.date}>{humanDate(v.date)}</time>
            <a
              href={hallPath(v.id, value)}
              aria-current={featured?.id === v.id ? 'true' : undefined}
              onClick={(e) => {
                if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                set({ story: v.id });
                top.current?.focus({ preventScroll: true });
                top.current?.scrollIntoView({ block: 'start' });
              }}
            >
              <span>
                <small>
                  {hallKinds[v.kind]} · {v.discipline} · {v.tournament}
                </small>
                <strong>{v.title}</strong>
              </span>
              <ArrowRight aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
export default function HallOfFame() {
  const [value, set, clear, shareQuery] = usePublicFilters(hallQuery);
  const resource = usePublicResource('hall', { list: true });
  return (
    <section className="hall">
      <SeasonHeading
        title="Зал славы"
        eyebrow="ЯрКиберСезон · выбор редакции"
        tools={<CopyLink search={shareQuery} label="Поделиться подборкой" />}
      />
      <Feedback resource={resource}>
        {resource.data && <Selection items={resource.data.items} value={value} set={set} clear={clear} />}
      </Feedback>
    </section>
  );
}
export function RelatedHall({ query }) {
  const res = usePublicResource('hall', { list: true, query });
  if (!res.data?.items?.length) return null;
  return (
    <section className="related-stories hall">
      <div className="career-subhead">
        <h2>В Зале славы</h2>
        <InternalLink href="/hall-of-fame">
          Все истории <ArrowRight aria-hidden="true" />
        </InternalLink>
      </div>
      <div className="hall-related">
        {res.data.items.map((v) => (
          <InternalLink key={v.id} href={hallPath(v.id)}>
            <Medal weight="duotone" aria-hidden="true" />
            <span>
              <small>
                {hallKinds[v.kind]} · {humanDate(v.date)}
              </small>
              <strong>{v.title}</strong>
            </span>
          </InternalLink>
        ))}
      </div>
    </section>
  );
}
