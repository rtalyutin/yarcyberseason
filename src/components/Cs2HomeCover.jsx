import { PreparationLink } from './PreparationLink.jsx';
import { ArrowUpRight } from '@phosphor-icons/react';
import { tournaments } from '../data/tournaments/index.js';
import { filterTournamentDirectory } from '../lib/site-navigation.js';
import { InternalLink } from './CommunityLinks.jsx';
import { infoHref,RegistrationActions } from './SeasonHome.jsx';
import {getMatchBroadcastLinks} from '../lib/broadcast-links.js';
import {eventDescription} from '../lib/home-season.js';

const monthFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function seasonDate(tournament) {
  const date = tournament.dates?.end || tournament.dates?.start;
  if (!date) return tournament.dates?.display || tournament.season;
  return monthFormat.formatToParts(new Date(date)).filter(part => ['month', 'year'].includes(part.type)).map(part => part.value).join(' ');
}

export function Cs2HomeCover({season}) {
  const lead=season.intro,live=season.liveGames[0];
  const recent = filterTournamentDirectory(tournaments).filter(t => !season.notices.some(item=>item.id===t.id)).slice(0, 2);
  return <>
    <section className="cs2-cover" aria-labelledby="home-title">
      <img className="cs2-cover-player" src="/assets/ycs-home-jersey.webp" width="928" height="755" alt="Игрок в форме ЯрКиберСезона перед турнирной сценой" fetchPriority="high" />
      <div className="cs2-cover-copy">
        <p>Киберспорт Ярославля</p>
        <h1 id="home-title" aria-label="ЯрКиберСезон"><span>ЯрКибер</span><span>Сезон</span></h1>
        <p>Твой город. Твоя лига.</p>
        <div className="cs2-cover-actions">
          {live?<>{getMatchBroadcastLinks(live.match).map(l=><a key={l.platform} href={l.href} rel="noopener noreferrer" target="_blank" className="cs2-cover-action">В эфире · {l.label} <ArrowUpRight aria-hidden="true"/></a>)}
            <InternalLink className="cs2-cover-live" href={'/tournaments/'+live.t.slug+'/matches/'+live.match.id}>{live.match.team1||'Уточняется'} — {live.match.team2||'Уточняется'}</InternalLink></>:<>
          <InternalLink href={lead?infoHref(lead):'/tournaments'} className="cs2-cover-action">{lead?lead.eventCover==='mir-tankov'?'Турнир «Мир танков» 3×3':lead.title:'Выбрать турнир'} <ArrowUpRight aria-hidden="true" /></InternalLink>
          <PreparationLink source="/">Подготовка к турнирам</PreparationLink></>}
        </div>
      </div>
    </section>
    <section className="cs2-index" aria-labelledby="atlas-tournaments-title">
      <header><h2 id="atlas-tournaments-title"><InternalLink href="/tournaments">Турниры</InternalLink></h2><InternalLink href="/results">Весь архив ↗</InternalLink></header>
      <ul>
        {season.notices.map(t=><li key={t.id} className="mt-index-row">
          <span className="cs2-index-date mt-index-date">{t.dates.display||'Даты уточняются'}<small>{t.statusLabel}</small></span>
          <div className="mt-index-title"><strong><InternalLink href={infoHref(t)}>{t.title}</InternalLink></strong><small>{eventDescription(t)}</small></div>
          <div className="season-home-actions"><RegistrationActions t={t} className="mt-index-register" info/></div>
        </li>)}
        {recent.map(t => <li key={t.id}><InternalLink href={`/tournaments/${t.slug}`}>
        <span className="cs2-index-date">{seasonDate(t)}</span>
        <strong>{t.title.replace(/^CS2 · /, '').replace(/^(CS2|Dota 2) \/ YCS$/, 'ЯрКиберСезон')}</strong>
        <span className="cs2-index-game">{t.discipline === 'Counter-Strike 2' ? 'CS2' : t.discipline} <ArrowUpRight aria-hidden="true" /></span>
      </InternalLink></li>)}</ul>
    </section>
  </>;
}
