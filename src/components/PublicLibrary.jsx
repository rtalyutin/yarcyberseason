import { useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { InternalLink } from './CommunityLinks.jsx';
import { FilterSelect, SeasonEmpty, SeasonLink } from './SeasonLayout.jsx';
import { gamesOf, seasonsOf, initials, seasonName } from '../lib/career.js';
import { tournaments } from '../data/tournaments/index.js';
import { community } from '../data/community.js';
import { matchKey } from '../lib/community.js';
import { sections, personPath, sportPath } from '../lib/community-routes.js';
import { projectContent } from '../data/project-content.js';
import './career.css';

export function SectionLinks({ path }) {
  return (
    <nav className="library-nav" aria-label="Архив и сообщество">
      <InternalLink href="/results">Результаты</InternalLink>
      {sections.map((s) => (
        <InternalLink href={s.path} key={s.path} aria-current={path === s.path ? 'page' : undefined}>
          {s.label}
        </InternalLink>
      ))}
    </nav>
  );
}
export function Feedback({ resource, missing = 'Страница недоступна', children, inline = false }) {
  if (resource.data) return children;
  if (inline) return null;
  if (resource.loading)
    return (
      <p className="season-hint" role="status">
        Загружаем данные…
      </p>
    );
  if (resource.error?.status === 404 || resource.error?.code === 'invalid_identifier')
    return (
      <SeasonEmpty title={missing} actions={<SeasonLink href="/results">Перейти в архив</SeasonLink>}>
        Проверьте адрес или выберите другое событие.
      </SeasonEmpty>
    );
  return (
    <SeasonEmpty
      alert
      title="Сейчас нет связи с архивом"
      actions={
        <>
          <button type="button" className="season-button" onClick={resource.refresh}>
            Повторить
          </button>
          <SeasonLink href="/tournaments">Турниры</SeasonLink>
        </>
      }
    >
      Не удалось проверить актуальность данных. Попробуйте ещё раз.
    </SeasonEmpty>
  );
}
export function SeasonFilters({
  value,
  onChange,
  events = tournaments,
  requiredGame = false,
  seasons,
  children,
}) {
  const options = gamesOf(events);
  const current = events.filter((e) => !value.discipline || e.disciplineId === value.discipline);
  const all = seasons ? seasons.map((id) => [id, seasonName(events, id)]) : seasonsOf(current);
  return (
    <div className="season-filters">
      {requiredGame ? (
        <label>
          <span>Дисциплина</span>
          <select
            value={value.discipline}
            onChange={(e) => onChange({ discipline: e.target.value, season: '' })}
          >
            {options.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <FilterSelect
          label="Дисциплина"
          value={value.discipline}
          options={options}
          placeholder="Все дисциплины"
          onChange={(discipline) => onChange({ discipline, season: '' })}
        />
      )}
      <FilterSelect
        label="Сезон"
        value={value.season}
        options={all}
        placeholder="Все сезоны"
        onChange={(season) => onChange({ season })}
      />
      {children}
    </div>
  );
}
export function Face({ name, url, logo = false }) {
  const [failed, fail] = useState(null);
  return (
    <span aria-hidden="true" className={'career-face' + (logo ? ' is-team' : '')}>
      {url && url !== failed ? (
        <img src={url} alt="" onError={() => fail(url)} loading="lazy" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
export function PersonLink({ type = 'player', id, name, children, ...props }) {
  if (!id) return <span {...props}>{children || name}</span>;
  return (
    <InternalLink href={personPath(type, id)} {...props}>
      {children || name}
    </InternalLink>
  );
}
export function EventLink({ id, matchId, children }) {
  const event = tournaments.find((t) => t.id === id);
  const m = matchId && community.matches.get(matchKey(id, matchId));
  if (!event || (matchId && !m)) return <span>{children || 'Источник уточняется'}</span>;
  return (
    <InternalLink href={sportPath(event, matchId)}>
      {children || (m ? m.team1 + ' — ' + m.team2 : event.title)}
    </InternalLink>
  );
}
export function ErrorReport({ event, subject, type = 'player', id }) {
  const link =
    typeof window === 'undefined' ? '' : new URL(personPath(type, id), window.location.origin).href;
  const body = [
    'Проверьте, пожалуйста, результат участника «' + subject + '».',
    event.title,
    link,
    'Исправление и источник подтверждения',
    '',
  ].join('\n');
  return (
    <a
      className="career-report"
      href={
        'mailto:' +
        projectContent.contactEmail +
        '?subject=' +
        encodeURIComponent('Исправление результата · ' + event.title) +
        '&body=' +
        encodeURIComponent(body)
      }
    >
      Сообщить об ошибке <ArrowUpRight aria-hidden="true" />
    </a>
  );
}
