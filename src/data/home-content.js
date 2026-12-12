import { currentTournament, archivedTournaments } from './tournaments/index.js';
import { projectContent } from './project-content.js';
import { buildHomeContent } from '../lib/home-content.js';

// Read on each render so an accepted results overlay reaches both homes.
export function loadHomeContent(now = new Date(),featured=currentTournament) {
  const seasonTournament = archivedTournaments.find((tournament) => tournament.id !== featured.id)
    || featured;
  return buildHomeContent({ featuredTournament: featured, seasonTournament,
    archives: archivedTournaments, project: projectContent, now });
}
