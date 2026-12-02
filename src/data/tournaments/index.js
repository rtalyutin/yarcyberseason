import tanks from "./mir-tankov-3x3-2026.json" with { type: "json" };
import registry from '../teams.json' with { type: 'json' };
import lce from "./cs2-lce-november-2026.json" with { type: "json" };
import currentCs2 from "./current-cs2-2026.json" with { type: "json" };
import { currentDotaTournament, setCurrentDotaTournament } from "../dota-tournament.js";
import dota2Main from "./dota2-main-2026.json" with { type: "json" };
import cs2February from "./cs2-february-2026.json" with { type: "json" };
import dota2Qual from "./dota2-qual-2026.json" with { type: "json" };
import { isArchive } from '../../lib/tournament.js';

export const tournaments = [currentCs2, currentDotaTournament, dota2Main, cs2February, dota2Qual, lce, tanks];

export const tournamentBySlug = Object.fromEntries(
  tournaments.map((tournament) => [tournament.slug, tournament]),
);

const newestFirst = (a, b) => (b.dates?.end || b.dates?.start || '').localeCompare(a.dates?.end || a.dates?.start || '');
export const archivedTournaments = [];
export let currentTournament;
export let nextTournament;

function refreshCatalog() {
  archivedTournaments.splice(0, archivedTournaments.length, ...tournaments.filter(isArchive).sort(newestFirst));
  const announced = tournaments.filter((tournament) => !isArchive(tournament) && !tournament.catalogOnly);
  currentTournament = announced.find((tournament) => tournament.id === currentDotaTournament.id)
    || announced[0] || archivedTournaments[0];
  nextTournament = announced.find((tournament) => ['upcoming', 'registration_open'].includes(tournament.status))
    || tournaments.find((tournament) => tournament.status === 'registration_open') || null;
}
refreshCatalog();

export function getTournament(slug) {
  return tournamentBySlug[slug];
}

export function updateDotaTournament(tournament) {
  if (tournament.id !== currentDotaTournament.id) throw new Error("Wrong tournament overlay");
  setCurrentDotaTournament(tournament);
  tournaments[tournaments.indexOf(tournamentBySlug[tournament.slug])] = tournament;
  tournamentBySlug[tournament.slug] = tournament;
  refreshCatalog();
}

export function updateLceTournament(tournament) {
 if (tournament.id !== lce.id) throw new Error("Wrong tournament");
 // Runtime snapshots own sporting results; the registry owns current identity.
 const names = new Map(tournament.participants.map(p => [p.displayName,
   registry.teams.find(team => team.id === p.teamId)?.name || p.displayName]));
 tournament = structuredClone(tournament);
 const normalize = value => {
   if (!value || typeof value !== 'object') return;
   for (const [key, child] of Object.entries(value)) {
     if (['displayName', 'team', 'team1', 'team2', 'winner'].includes(key) && names.has(child)) value[key] = names.get(child);
     else if (child && typeof child === 'object') normalize(child);
   }
 };
 normalize(tournament);
 tournament.teamLogos = { ...lce.teamLogos };
 const index = tournaments.findIndex(t => t.id === lce.id);
 tournaments[index] = tournament; tournamentBySlug[tournament.slug] = tournament; refreshCatalog();
}
