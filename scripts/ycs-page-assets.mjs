import { communityRoute } from '../src/lib/community-routes.js';

// Pass only generated asset paths from Vite to the static renderer. The build
// manifest and source paths never become addressable public files.
export function pageAssets(output) {
  const sources = new Map(output.map((chunk) => [chunk.fileName, chunk]));
  const global = output.find((asset) => asset.type === 'asset' && asset.name === 'styles.css');
  if (!global) throw Error('Global stylesheet missing');
  const pages = {};
  const include = new Set([
    'App',
    'PartnersPage',
    'TournamentOrder',
    'CalendarPage',
    'OrganizerPage',
    'WebMcpPage',
    'CasterSchoolPage',
    'DotaMatchPage',
    'MatchCenterPage',
    'CommunitySection',
  ]);
  for (const chunk of output) {
    if (chunk.type !== 'chunk' || !include.has(chunk.name)) continue;
    const visited = new Set(),
      styles = new Set(),
      scripts = new Set();
    function visit(file) {
      const current = sources.get(file);
      if (!current || current.type !== 'chunk' || current.isEntry || visited.has(file)) return;
      visited.add(file);
      for (const path of current.imports) visit(path);
      for (const path of current.viteMetadata.importedCss) styles.add(path);
      scripts.add(file);
    }
    visit(chunk.fileName);
    if (chunk.name === 'App') styles.add(global.fileName);
    pages[chunk.name] = { scripts: [...scripts], styles: [...styles] };
  }
  if (!pages.App?.styles.length) throw Error('Public stylesheet missing');
  return pages;
}
const entries = new Map([
  ['/org', 'OrganizerPage'],
  ['/orgs', 'OrganizerPage'],
  ['/webmcp', 'WebMcpPage'],
  ['/corporate', 'TournamentOrder'],
  ['/caster-school', 'CasterSchoolPage'],
  ['/matches', 'CalendarPage'],
  ['/partners', 'PartnersPage'],
]);
export function pageHead(pages, pathname, getTournament) {
  const match = pathname.match(/^\/tournaments\/([a-z0-9-]+)\/matches\/[a-z0-9-]+$/);
  let page = entries.get(pathname);
  if (match) {
    const discipline = getTournament(match[1])?.discipline;
    if (discipline === 'Dota 2') page = 'DotaMatchPage';
    if (discipline === 'Counter-Strike 2') page = 'MatchCenterPage';
  }
  if (communityRoute(pathname)) page = 'CommunitySection';
  const paths = (key) => [...new Set([...(pages.App?.[key] || []), ...(pages[page]?.[key] || [])])];
  const link = (rel, file) => {
    if (!/^assets\/[A-Za-z0-9_.-]+\.(?:css|js)$/.test(file)) throw Error('Unexpected public asset');
    return '<link rel="' + rel + '" crossorigin href="/' + file + '">';
  };
  return [
    ...paths('styles').map((file) => link('stylesheet', file)),
    ...paths('scripts').map((file) => link('modulepreload', file)),
  ].join('\n    ');
}
