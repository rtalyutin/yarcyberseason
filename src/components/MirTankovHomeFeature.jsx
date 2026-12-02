import { getTournament } from '../data/tournaments/index.js';
import { InternalLink } from './CommunityLinks.jsx';
import './mir-tankov-home.css';

export const tanks = getTournament('mir-tankov-3x3-2026');
export const tanksInfo = `/tournaments/${tanks.slug}?section=info`;
export const tanksConditions = 'Бесплатно · Техника X уровня · Пресс-аккаунты · 2 тура в игровой день группы';

export function TanksRegistration({ className, children }) {
  if (tanks.status !== 'registration_open') return null;
  return <a className={className} href={tanks.primaryAction.target} target="_blank" rel="noopener noreferrer">
    {children || tanks.primaryAction.label}
  </a>;
}

export function MirTankovCard() {
  return <article className="atlas-home-tournament atlas-home-panel mt-atlas-card">
    <div className="atlas-home-tournament-copy">
      <p className="atlas-home-kicker">{tanks.statusLabel}</p>
      <h3>{tanks.title}</h3>
      <p className="atlas-home-date">{tanks.dates.display}</p>
      <p className="atlas-home-status">{tanksConditions}</p>
    </div>
    <div className="atlas-home-card-scene">
      <img src={tanks.coverImage} alt="" width="1950" height="1361" />
    </div>
    <div className="atlas-home-card-actions">
      <TanksRegistration className="atlas-home-button" />
      <InternalLink className="atlas-home-text-link" href={tanksInfo}>О турнире</InternalLink>
    </div>
  </article>;
}
