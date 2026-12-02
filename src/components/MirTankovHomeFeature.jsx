import { ArrowRight } from '@phosphor-icons/react';
import { getTournament } from '../data/tournaments/index.js';
import { InternalLink } from './CommunityLinks.jsx';
import './mir-tankov-home.css';

export function MirTankovHomeFeature() {
  const tournament = getTournament('mir-tankov-3x3-2026');
  return <section className="mt-home-feature" aria-label={tournament.title}>
    <img className="mt-home-art" src={tournament.coverImage} alt="" width="1950" height="1361" fetchPriority="high" />
    <div className="mt-home-content">
      <div className="mt-home-brand">
        <img src={tournament.disciplineLogo} alt={tournament.discipline} width="1164" height="243" />
        <span>{tournament.statusLabel}</span>
      </div>
      <h2>Онлайн-турнир <em>3×3</em></h2>
      <p className="mt-home-date">{tournament.dates.display}</p>
      <p className="mt-home-terms">Техника X уровня · Пресс-аккаунты · Бесплатно</p>
      <div className="mt-home-actions">
        {tournament.status === 'registration_open' && <a className="mt-home-register" href={tournament.primaryAction.target}
          target="_blank" rel="noopener noreferrer">{tournament.primaryAction.label}</a>}
        <InternalLink className="mt-home-details" href={`/tournaments/${tournament.slug}?section=info`}>О турнире <ArrowRight aria-hidden="true" /></InternalLink>
      </div>
    </div>
  </section>;
}
