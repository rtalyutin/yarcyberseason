import { enabled } from '../api/ycs/transport.js';
import { sections } from './community-routes.js';
import { preparationPath } from './preparation.js';
import { casterSchoolPath } from './caster-school.js';
import { community } from '../data/community.js';
import { currentTournament, nextTournament, tournaments } from '../data/tournaments/index.js';
import { PUBLIC_ORIGIN } from './public-origin.js';

export { PUBLIC_ORIGIN };

const route = (pathname, includeInSitemap = true) => ({ pathname, includeInSitemap });

export function listPublicRoutes() {
  const routes = [
    route('/'),
    route('/corporate'),
    route('/tournaments'),
    route('/matches'),
    ...(enabled?sections.map(s=>route(s.path)):[]),
    route('/results'),
    route('/broadcasts'),
    route(casterSchoolPath),
    route('/partners'),
    route(preparationPath),
    route('/about'),
    route('/webmcp'),
    route('/player/profile', false),
    ...tournaments.filter((tournament) => tournament.matchday?.route).map((tournament) => route(tournament.matchday.route)),
    route('/tournaments/next', false),
    ...tournaments.flatMap((t) => (t.aliases || []).flatMap((slug) => {
      const root = '/tournaments/' + encodeURIComponent(slug);
      return [
        route(root, false),
        ...[...community.matches.values()].filter((m) => m.tournamentId === t.id)
          .map((m) => route(root + '/matches/' + encodeURIComponent(m.id), false)),
      ];
    })),
    ...(enabled ? [...community.teamAliases.keys()].map((id) => route('/teams/' + encodeURIComponent(id), false)) : []),
    ...tournaments.map((tournament) => route(`/tournaments/${encodeURIComponent(tournament.slug)}`)),
    ...[...community.teams.values()].map((team) => route(`/teams/${encodeURIComponent(team.id)}`)),
    ...[...community.matches.values()].map((match) => route(`/tournaments/${encodeURIComponent(match.tournamentSlug)}/matches/${encodeURIComponent(match.id)}`)),
  ];
  return [...new Map(routes.map((item) => [item.pathname, item])).values()];
}

export function normalizePublicPath(pathname) {
  const normalized = pathname.replace(/\/+$/, '');
  return normalized || '/';
}
