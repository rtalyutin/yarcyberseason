import { tankEvent as tanks } from '../data/tournaments/index.js';
import { InternalLink } from './CommunityLinks.jsx';
import { RegistrationActions, infoHref } from './SeasonHome.jsx';
import { eventDescription } from '../lib/home-season.js';
import './mir-tankov-home.css';

export { tanks };
export const tanksInfo = '/tournaments/mir-tankov-3x3-2026?section=info';
export const tanksConditions = 'Бесплатно · Техника X уровня · Пресс-аккаунты';

export function TanksRegistration({ className, children }) {
  if (tanks?.status !== 'registration_open' || !tanks.primaryAction?.target) return null;
  return (
    <a className={className} href={tanks.primaryAction.target} target="_blank" rel="noopener noreferrer">
      {children || tanks.primaryAction.label}
    </a>
  );
}

export function MirTankovCard({ tournament = tanks } = {}) {
  if (!tournament) return null;
  return (
    <article className="atlas-home-tournament atlas-home-panel mt-atlas-card">
      <div className="atlas-home-tournament-copy">
        <p className="atlas-home-kicker">{tournament.statusLabel}</p>
        <h3>{tournament.title}</h3>
        <p className="atlas-home-date">{tournament.dates.display || 'Даты уточняются'}</p>
        <p className="atlas-home-status">{eventDescription(tournament)}</p>
      </div>
      <div className="atlas-home-card-scene">
        <img src={tournament.coverImage} alt="" width="1950" height="1361" />
      </div>
      <div className="atlas-home-card-actions">
        <RegistrationActions t={tournament} className="atlas-home-button" />
        <InternalLink className="atlas-home-text-link" href={infoHref(tournament)}>
          О турнире
        </InternalLink>
      </div>
    </article>
  );
}
