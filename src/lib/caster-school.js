import { getTournament } from '../data/tournaments/index.js';
import { getTournamentOutcome } from './tournament.js';

export const casterSchoolPath = '/caster-school';
export const casterSchoolCover = '/assets/caster-school/microphone.webp';

// Only the choice of archive is editorial. Read published results on each render.
const examples = [
  { game: 'CS2', slug: 'cs2-august-2026' },
  { game: 'Dota 2', slug: 'dota2-autumn-2026' },
];

export function getCasterFinals() {
  return examples.flatMap(({ game, slug }) => {
    const tournament = getTournament(slug);
    const final = tournament && getTournamentOutcome(tournament)?.final;
    if (!final?.team1 || !final.team2) return [];
    return [{ game, tournament, final }];
  });
}
