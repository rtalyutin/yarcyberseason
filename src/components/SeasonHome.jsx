import { ArrowUpRight } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { eventDescription, registrationLink, timeRemaining } from '../lib/home-season.js';
import { InternalLink } from './CommunityLinks.jsx';
import { getTournamentModel } from '../lib/tournament.js';
import { matchDateLabel } from '../lib/community.js';
import { getMatchBroadcastLinks } from '../lib/broadcast-links.js';
import './season-home.css';

export const infoHref = (t) => '/tournaments/' + t.slug + '?section=info';
export function LfgLink({ t, className }) {
  if (!t?.capabilities?.lfg) return null;
  return (
    <InternalLink className={className} href={infoHref(t) + '&lfg=player#team-request'}>
      Ищу команду
    </InternalLink>
  );
}
export function RegistrationActions({ t, className, info = false }) {
  const [now, setNow] = useState(null);
  const until = t.registration?.closesAt;
  const remaining = timeRemaining(until, now);
  const href = registrationLink(t);
  useEffect(() => {
    if (!until) return;
    const sync = () => setNow(Date.now());
    sync();
    const timer = setInterval(sync, 30000);
    window.addEventListener('focus', sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', sync);
    };
  }, [until]);
  const open = href && (!until || (now && remaining));
  return (
    <>
      {open && (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
          Зарегистрировать команду
        </a>
      )}
      {open && remaining && <small>До закрытия регистрации · {remaining}</small>}
      {open && <LfgLink t={t} className={className} />}
      {info && <InternalLink href={infoHref(t)}>О турнире</InternalLink>}
    </>
  );
}
export function SeasonNotice({ t, liveGames = [] }) {
  return (
    <div className="operator-announcements mt-announcement">
      <div>
        <h2>
          <InternalLink className="mt-announcement-title" href={infoHref(t)}>
            {t.title}
          </InternalLink>
        </h2>
        <p>
          {t.dates.display || 'Даты уточняются'} · {t.statusLabel}
        </p>
        <p>{eventDescription(t)}</p>
      </div>
      <div className="mt-announcement-actions">
        <RegistrationActions t={t} className="mt-announcement-register" />
        {liveGames
          .filter((v) => v.t.id === t.id)
          .map(({ match: m }) => (
            <div key={m.id} className="season-actions">
              <span>
                {m.team1 || 'Уточняется'} — {m.team2 || 'Уточняется'}
              </span>
              {getMatchBroadcastLinks(m).map((l) => (
                <a
                  key={l.platform}
                  className="season-button is-primary"
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  В эфире · {l.label} <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
              <InternalLink href={'/tournaments/' + t.slug + '/matches/' + m.id}>К матчу</InternalLink>
            </div>
          ))}
        <InternalLink href={'/tournaments/' + t.slug + (t.matchCount ? '?section=matches' : '?section=info')}>
          {t.matchCount ? 'Программа матчей' : 'О турнире'} <ArrowUpRight aria-hidden="true" />
        </InternalLink>
      </div>
    </div>
  );
}
export function PlayingNow({ season, now }) {
  if (!season.playing.length) return null;
  return (
    <section className="season-air" aria-label="Идут турниры">
      {season.liveGames.map(({ t, match: m }) => (
        <article key={t.id + '/' + m.id} className="season-channel">
          <p className="atlas-home-kicker">
            В эфире · {t.title} · {m.bestOf || 'Формат уточняется'}
          </p>
          <h3>
            {m.team1 || 'Участник уточняется'} — {m.team2 || 'Участник уточняется'}
          </h3>
          {m.casters?.length > 0 && <p>Комментируют {m.casters.map((p) => p.name).join(', ')}</p>}
          <div className="season-actions">
            {getMatchBroadcastLinks(m).map((l) => (
              <a
                key={l.platform}
                className="season-button is-primary"
                href={l.href}
                rel="noreferrer noopener"
                target="_blank"
              >
                Смотреть · {l.label} <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
            <InternalLink className="season-button" href={'/tournaments/' + t.slug + '/matches/' + m.id}>
              К матчу
            </InternalLink>
          </div>
        </article>
      ))}
      {season.playing.map((t) => {
        const root = '/tournaments/' + t.slug,
          model = getTournamentModel(t);
        const eventMatch = model.matches
          .filter(
            (m) =>
              !m.broadcast?.live &&
              (m.status === 'live' ||
                (m.status === 'scheduled' && (!m.scheduledAt || Date.parse(m.scheduledAt) >= Number(now)))),
          )
          .slice(0, 2);
        const last = model.matches.find((m) => m.resultConfirmed);
        const stage = model.sections.find((s) =>
          ['round_robin', 'swiss', 'single_elimination', 'double_elimination'].includes(s.stage?.type),
        );
        return (
          <article key={t.id} className="season-channel">
            <p className="atlas-home-kicker">{t.discipline} · Турнир идёт</p>
            <h3>{t.title}</h3>
            {eventMatch.map((m) => (
              <p key={m.id}>
                <InternalLink href={root + '/matches/' + m.id}>
                  {m.team1} — {m.team2} · {matchDateLabel(m)} · К матчу
                </InternalLink>
              </p>
            ))}
            {last && (
              <p>
                Последний результат ·{' '}
                <InternalLink href={root + '/matches/' + last.id}>
                  {last.team1} {last.score?.join(' : ') || '—'} {last.team2}
                </InternalLink>
              </p>
            )}
            <div className="season-actions">
              <InternalLink href={root + '?section=matches'}>Все матчи</InternalLink>
              {stage && <InternalLink href={root + '?section=' + stage.id}>{stage.title}</InternalLink>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
