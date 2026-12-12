import { useEffect, useRef, useState } from 'react';
import { Trophy, ArrowUpRight, DownloadSimple, ShareNetwork } from '@phosphor-icons/react';
import { achievementText, humanDate, seasonQuery, awardKinds } from '../lib/career.js';
import { detailHref, sportPath, publicLink } from '../lib/community-routes.js';
import { safeHttps } from '../lib/community.js';
import { usePublicFilters } from '../lib/public-search.js';
import { client } from '../api/ycs/transport.js';
import { usePublicResource } from '../api/ycs/public.js';
import { InternalLink } from './CommunityLinks.jsx';
import { SeasonFilters, PersonLink, Feedback } from './PublicLibrary.jsx';
import { SeasonHeading, SeasonEmpty, FilterSelect, SeasonLink, CopyLink } from './SeasonLayout.jsx';
import { renderAchievementCard, savePng } from '../lib/result-card.js';

const defaults = { ...seasonQuery, kind: '' };
export function AwardGrid({ items }) {
  return (
    <div className="badge-grid">
      {items.map((a) => (
        <InternalLink className="career-badge" key={a.id} href={detailHref('achievements', a.id)}>
          <div>
            <Trophy weight="duotone" aria-hidden="true" />
            <time dateTime={a.date}>{humanDate(a.date)}</time>
          </div>
          <span>{a.title}</span>
          <strong>{a.name}</strong>
          <p>
            {a.discipline} · {a.tournament}
          </p>
          <small>
            {a.condition}
            {a.partial ? ' · среди учтённых матчей' : ''}
          </small>
        </InternalLink>
      ))}
    </div>
  );
}
export function SubjectAwards({ type, id, value }) {
  const resource = usePublicResource('achievements', {
    list: true,
    query: { subjectType: type, subjectId: id, discipline: value.discipline, season: value.season },
  });
  if (!resource.data?.items?.length) return null;
  return (
    <section className="career-section">
      <h2>Достижения</h2>
      <AwardGrid items={resource.data.items} />
    </section>
  );
}
function ShareAward({ item, refresh }) {
  const [busy, setBusy] = useState(false),
    [note, setNote] = useState('');
  const [fallback, setFallback] = useState('');
  const active = useRef(null);
  useEffect(() => () => active.current?.abort(), [item.revision]);
  const url = new URL(detailHref('achievements', item.id), window.location.origin).href;
  const text = achievementText(item, url);
  async function share(kind) {
    if (busy) return;
    setBusy(true);
    setNote('Проверяем основание…');
    setFallback('');
    const control = (active.current = new AbortController());
    const signal = AbortSignal.any([control.signal, AbortSignal.timeout(25000)]);
    const verify = async () => {
      const current = await client.public('achievement', { params: { id: item.id }, signal });
      signal.throwIfAborted();
      if (current.revision !== item.revision) throw new Error('changed');
    };
    try {
      await verify();
      if (kind === 'png') {
        setNote('Готовим PNG…');
        const png = await renderAchievementCard(item);
        await verify();
        savePng(png, 'YCS-' + item.kind + '-' + item.id + '.png');
        setNote('Карточка готова.');
      } else {
        try {
          if (kind === 'send') await navigator.share({ title: item.title, text });
          else await navigator.clipboard.writeText(kind === 'text' ? text : url);
          setNote(kind === 'send' ? '' : 'Скопировано');
        } catch (error) {
          if (error.name === 'AbortError') {
            setNote('');
            return;
          }
          setNote('Скопируйте содержимое поля вручную.');
          setFallback(kind === 'link' ? url : text);
        }
      }
    } catch (error) {
      if (control.signal.aborted) return;
      if (error.message === 'PNG unavailable' || error.message === 'Card too large')
        setNote('Не удалось создать изображение. Скопируйте текст и ссылку.');
      else refresh();
    } finally {
      if (!control.signal.aborted) setBusy(false);
    }
  }
  return (
    <div className="award-share">
      <div className="season-actions">
        <button
          className="season-button is-primary"
          type="button"
          onClick={() => share('png')}
          disabled={busy}
        >
          <DownloadSimple aria-hidden="true" />
          Скачать PNG
        </button>
        <button className="season-button" type="button" onClick={() => share('text')} disabled={busy}>
          Текст для Telegram и VK
        </button>
        <button className="season-button" type="button" onClick={() => share('link')} disabled={busy}>
          Скопировать ссылку
        </button>
        {navigator.share && (
          <button className="season-button" type="button" onClick={() => share('send')} disabled={busy}>
            <ShareNetwork aria-hidden="true" />
            Поделиться
          </button>
        )}
      </div>
      <p className="season-hint" role="status">
        {note}
      </p>
      {fallback && (
        <label className="season-field">
          Для копирования
          <textarea readOnly rows="6" onFocus={(e) => e.target.select()} value={fallback} />
        </label>
      )}
      <p className="season-hint">
        Публикуете вы сами. При снятии достижения ранее скачанные файлы останутся на вашем устройстве.
      </p>
    </div>
  );
}
export function AwardDetail({ id }) {
  const resource = usePublicResource('achievement', { params: { id } });
  const item = resource.data;
  const source = safeHttps(item?.source);
  return (
    <>
      <SeasonHeading
        eyebrow="Достижения ЯКС"
        title={item?.title || 'Достижение'}
        tools={<SeasonLink href="/achievements">Все достижения</SeasonLink>}
      />
      <Feedback resource={resource} missing="Достижение недоступно">
        {item && (
          <>
            <article className="career-badge badge-focus">
              <div>
                <Trophy weight="duotone" aria-hidden="true" />
                <time dateTime={item.date}>{humanDate(item.date)}</time>
              </div>
              <span>{item.discipline}</span>
              <h2>
                <PersonLink id={item.subjectId} type={item.subjectType} name={item.name} />
              </h2>
              <p>
                {item.condition}
                {item.partial ? ' · среди учтённых матчей' : ''}
              </p>
              <InternalLink href={sportPath(item, item.matchId)}>
                {item.tournament}
                {item.matchId ? ' · матч' : ' · итоги'}
              </InternalLink>
              {source && (
                <a href={source} rel="noreferrer" target="_blank">
                  Первоисточник · {new URL(source).hostname} <ArrowUpRight aria-hidden="true" />
                </a>
              )}
              {item.hallId && (
                <InternalLink href={publicLink('/hall-of-fame', { story: item.hallId })}>
                  История в Зале славы
                </InternalLink>
              )}
            </article>
            <ShareAward key={item.revision} item={item} refresh={resource.refresh} />
          </>
        )}
      </Feedback>
    </>
  );
}
export function Achievements() {
  const [value, change, clear, shareQuery] = usePublicFilters(defaults);
  const resource = usePublicResource('achievements', { list: true, query: value });
  return (
    <>
      <SeasonHeading title="Достижения" eyebrow="Награды ЯКС" tools={<CopyLink search={shareQuery} />}>
        Чемпионы, призёры и отмеченные организаторами результаты. У каждой карточки есть основание.
      </SeasonHeading>
      <SeasonFilters value={value} onChange={change}>
        <FilterSelect
          label="Достижение"
          options={Object.entries(awardKinds)}
          placeholder="Все достижения"
          value={value.kind}
          onChange={(kind) => change({ kind })}
        />
      </SeasonFilters>
      <Feedback resource={resource}>
        {resource.data?.items.length ? (
          <AwardGrid items={resource.data.items} />
        ) : (
          <SeasonEmpty
            title="Достижений пока нет"
            actions={
              <>
                <button className="season-button" type="button" onClick={clear}>
                  Сбросить фильтры
                </button>
                <SeasonLink href="/results">Итоги турниров</SeasonLink>
              </>
            }
          />
        )}
      </Feedback>
    </>
  );
}
