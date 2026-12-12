import { datedFallback } from '../../lib/legacy-season.js';
import { enabled, initialArchive } from '../../api/ycs/transport.js';
import { projectSnapshot, selectionOf } from '../../api/ycs/projection.js';
import tanks from "./mir-tankov-3x3-2026.json" with { type: "json" };
import registry from '../teams.json' with { type: 'json' };
import lce from "./cs2-lce-november-2026.json" with { type: "json" };
import currentCs2 from "./current-cs2-2026.json" with { type: "json" };
import { currentDotaTournament, setCurrentDotaTournament } from "../dota-tournament.js";
import dota2Main from "./dota2-main-2026.json" with { type: "json" };
import cs2February from "./cs2-february-2026.json" with { type: "json" };
import dota2Qual from "./dota2-qual-2026.json" with { type: "json" };
import { isArchive } from '../../lib/tournament.js';

const templates = [currentCs2, currentDotaTournament, dota2Main, cs2February, dota2Qual, lce, tanks];
const builtAt=typeof __YCS_BUILD_GENERATED_AT__==='undefined'?null:__YCS_BUILD_GENERATED_AT__;
export const tournaments = enabled ? [] : templates.map(t=>datedFallback(t,builtAt));
export let catalogSnapshot=null;
export let seasonSelection=null;
export let tankEvent=enabled?null:tournaments.find(t=>t.id===tanks.id);

export const tournamentBySlug = Object.fromEntries(
  tournaments.map((tournament) => [tournament.slug, tournament]),
);

const newestFirst = (a, b) => (b.dates?.end || b.dates?.start || '').localeCompare(a.dates?.end || a.dates?.start || '');
export const archivedTournaments = [];
export let currentTournament;
export let nextTournament;

function refreshCatalog() {
  archivedTournaments.splice(0, archivedTournaments.length, ...tournaments.filter(isArchive).sort(newestFirst));
  tankEvent=tournaments.find(t=>t.id===tanks.id);
  const announced = tournaments.filter((tournament) => !isArchive(tournament) && !tournament.catalogOnly);
  currentTournament = announced.find((tournament) => tournament.id === currentDotaTournament.id)
    || announced[0] || archivedTournaments[0];
  nextTournament = announced.find((tournament) => ['upcoming', 'registration_open'].includes(tournament.status))
    || tournaments.find((tournament) => tournament.status === 'registration_open') || null;
}
export function applySnapshot(snapshot) {
  const items=snapshot ? projectSnapshot(snapshot,templates) : [];
  const selected=snapshot ? selectionOf(items,snapshot.selection) : null;
  tournaments.splice(0,tournaments.length,...items);
  for(const slug of Object.keys(tournamentBySlug)) delete tournamentBySlug[slug];
  for(const t of items) for(const slug of [t.slug,...t.aliases]) tournamentBySlug[slug]=t;
  archivedTournaments.splice(0,archivedTournaments.length,...items.filter(isArchive).sort(newestFirst));
  currentTournament=selected?.current || null;
  nextTournament=selected?.next || null;
  tankEvent=tournamentBySlug[tanks.slug]||null;
  const dota=items.find(t=>t.id===templates[1].id);
  if(dota) setCurrentDotaTournament(dota);
  seasonSelection=selected;
  catalogSnapshot=snapshot;
}
if(enabled)applySnapshot(initialArchive);
else refreshCatalog();

export function getTournament(slug) {
  return Object.hasOwn(tournamentBySlug,slug)?tournamentBySlug[slug]:undefined;
}

export function expireLegacyEvents(now=new Date()){
  if(enabled)return false;
  let changed=false;
  for(const [i,t] of tournaments.entries()){
    const item=datedFallback(t,now);
    if(item!==t){changed=true;tournaments[i]=item;tournamentBySlug[item.slug]=item;}
  }
  if(changed)refreshCatalog();
  return changed;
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
 tournament=datedFallback(tournament,builtAt?new Date():null);
 const index = tournaments.findIndex(t => t.id === lce.id);
 tournaments[index] = tournament; tournamentBySlug[tournament.slug] = tournament; refreshCatalog();
}
