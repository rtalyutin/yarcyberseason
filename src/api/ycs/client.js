import { client, enabled, failure } from './transport.js';
/** @typedef {import('./types').components['schemas']['Snapshot']} Snapshot */
const mismatch = () => failure('source_changed', 409);
export const fixtureKey = (m) => m.tournamentId + '/' + m.matchId;

function checkedMeta(item, ref) {
  if (
    item?.schemaVersion !== 1 ||
    !Number.isSafeInteger(item.sequence) ||
    !Number.isSafeInteger(item.catalogRevision) ||
    !['current', 'unavailable', 'archive'].includes(item.freshness) ||
    !/^[a-f0-9]{64}$/.test(item.revision) ||
    !Number.isFinite(Date.parse(item.generatedAt))
  )
    throw failure('invalid_response');
  if (
    ref &&
    (ref.revision !== item.revision ||
      ref.sequence !== item.sequence ||
      ref.catalogRevision !== item.catalogRevision)
  )
    throw mismatch();
}
async function pages(api, operation, field, signal, base) {
  let first, cursor;
  const seen = new Set(),
    items = [];
  do {
    const page = await api.public(operation, {
      signal,
      query: { cursor, revision: (first || base)?.revision },
    });
    checkedMeta(page, first || base);
    first ||= page;
    if (!Array.isArray(page[field]) || seen.has(page.nextCursor)) throw failure('invalid_page');
    seen.add(page.nextCursor);
    items.push(...page[field]);
    cursor = page.nextCursor;
    signal?.throwIfAborted();
  } while (cursor);
  const { nextCursor, ...rest } = first;
  return { ...rest, [field]: items };
}
async function consistent(read, signal) {
  try {
    return await read();
  } catch (error) {
    if (error.status !== 409 || signal?.aborted) throw error;
    return read();
  }
}
const id = (value) => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,127}$/.test(value);
function checkCatalog(cat) {
  const events = new Set(),
    slugs = new Set();
  for (const item of cat.events) {
    if (
      !id(item?.tournamentId) ||
      !id(item.slug) ||
      !Array.isArray(item.aliases) ||
      !Array.isArray(item.stages) ||
      !Array.isArray(item.logos) ||
      !item.dates ||
      !item.registration ||
      !item.capabilities ||
      typeof item.title !== 'string' ||
      !Number.isSafeInteger(item.matchCount) ||
      item.matchCount < 0
    )
      throw failure('invalid_response');
    events.add(item.tournamentId);
    for (const slug of [item.slug, ...item.aliases]) {
      if (!id(slug) || slugs.has(slug)) throw mismatch();
      slugs.add(slug);
    }
  }
  for (const key of ['registration', 'upcoming', 'playing', 'recent', 'completed']) {
    const ids = cat.selection?.[key];
    if (!Array.isArray(ids) || ids.some((value) => !events.has(value)) || new Set(ids).size !== ids.length)
      throw failure('invalid_response');
  }
  if (
    !Array.isArray(cat.selection.live) ||
    cat.selection.live.some((m) => !id(m?.matchId) || !events.has(m.tournamentId))
  )
    throw failure('invalid_response');
}
function checkMatch(m, event) {
  if (
    !id(m?.matchId) ||
    !event ||
    !event.stages.some((s) => s.id === m.stageId) ||
    m.disciplineId !== event.disciplineId ||
    m.seasonId !== event.seasonId ||
    !/^[a-f0-9]{64}$/.test(m.revision) ||
    !Array.isArray(m.broadcast?.links) ||
    !Array.isArray(m.casters) ||
    !Array.isArray(m.maps) ||
    !Array.isArray(m.mapLinks)
  )
    throw failure('invalid_response');
  const links = m.broadcast.links;
  if (
    new Set(links.map((l) => l.platform)).size !== links.length ||
    links.some((l) => !['twitch', 'vk'].includes(l.platform) || typeof l.href !== 'string') ||
    (m.broadcast.live &&
      (!links.length ||
        m.status !== 'live' ||
        m.resultConfirmed ||
        m.technical ||
        event.freshness !== 'current')) ||
    (m.resultConfirmed && ['scheduled', 'live', 'cancelled', 'postponed'].includes(m.status))
  )
    throw failure('invalid_response');
}
/** @returns {Promise<Snapshot>} */
export function readSnapshot(path, signal, api = client, previous = null) {
  let first = true;
  return consistent(async () => {
    const cat = await pages(api, 'catalog', 'events', signal);
    checkCatalog(cat);
    // Reuse only the last *current* in-memory projection. The server's revision
    // includes rights, expirations and all fixtures. Never reuse after a conflict.
    const reuse =
      first &&
      previous?.freshness === 'current' &&
      cat.freshness === 'current' &&
      previous.revision === cat.revision &&
      previous.sequence === cat.sequence &&
      previous.catalogRevision === cat.catalogRevision &&
      previous.generatedAt === cat.generatedAt &&
      JSON.stringify(previous.events) === JSON.stringify(cat.events) &&
      JSON.stringify(previous.selection) === JSON.stringify(cat.selection);
    first = false;
    const { matches } = reuse ? previous : await pages(api, 'matches', 'matches', signal, cat);
    const events = new Map(cat.events.map((e) => [e.tournamentId, e]));
    for (const match of matches) checkMatch(match, events.get(match?.tournamentId));
    const all = new Map(matches.map((m) => [fixtureKey(m), m]));
    if (
      events.size !== cat.events.length ||
      all.size !== matches.length ||
      cat.events.some(
        (e) => e.matchCount !== matches.filter((m) => m.tournamentId === e.tournamentId).length,
      ) ||
      matches.some((m) => events.get(m.tournamentId)?.slug !== m.tournamentSlug) ||
      cat.selection.live.some((ref) => !all.get(fixtureKey(ref))?.broadcast.live) ||
      matches.some(
        (m) => m.broadcast.live && !cat.selection.live.some((ref) => fixtureKey(ref) === fixtureKey(m)),
      )
    )
      throw mismatch();
    const route = path.match(/^\/tournaments\/([a-z0-9-]+)\/matches\/([a-z0-9-]+)\/?$/);
    const event = route && cat.events.find((e) => e.slug === route[1] || e.aliases.includes(route[1]));
    if (event) {
      const params = { tournamentId: event.tournamentId, matchId: route[2] };
      const expected = all.get(fixtureKey(params));
      if (expected) {
        const detail = await api.public('match', { params, signal, query: { revision: cat.revision } });
        checkedMeta(detail, cat);
        if (
          fixtureKey(detail.match) !== fixtureKey(params) ||
          detail.match.revision !== expected.revision ||
          JSON.stringify(detail.match) !== JSON.stringify(expected)
        )
          throw mismatch();
        all.set(fixtureKey(params), detail.match);
      }
    }
    signal?.throwIfAborted();
    return { ...cat, matches: [...all.values()] };
  }, signal);
}
export function readOrganizer(options, api = client, migrated = enabled) {
  return consistent(async () => {
    const table = await api.legacy('matches', options);
    // Previous server has no revision or CAT. Its legacy read-only table remains usable.
    if (!migrated || !table.revision) return table;
    const cat = await pages(api, 'catalog', 'events', options.signal, table);
    return {
      ...table,
      tournaments: cat.events.map((e) => ({
        id: e.tournamentId,
        title: e.title,
        season: e.season || '',
        discipline: e.discipline,
        disciplineId: e.disciplineId,
        seasonId: e.seasonId,
        participants: e.participants || [],
        results: e.results,
        dates: e.dates,
        empty: e.matchCount === 0,
        reason: e.capabilities.reason,
        lfg: e.capabilities.lfg,
        registrationUrl: e.registration.url,
        slug: e.slug,
      })),
    };
  }, options.signal);
}
// Remove time-limited rights on any failed refresh. Never revive an older copy after a withdrawal.
export function archiveOf(snapshot) {
  if (!snapshot) return null;
  const view = structuredClone(snapshot);
  view.freshness = 'archive';
  Object.assign(view.selection, {
    live: [],
    registration: [],
    playing: [],
    recent: [],
    upcoming: [],
    nextChange: null,
  });
  for (const e of view.events) {
    e.freshness = 'archive';
    e.capabilities.lfg = null;
    if (e.registration.status === 'open') {
      e.statusLabel = 'Условия на дату снимка';
      e.status = 'unknown';
      e.registration.status = 'unknown';
    }
    e.registration.url = null;
  }
  for (const m of view.matches) {
    m.broadcast = { links: [], live: false };
    m.replayUrl = null;
    if (m.status === 'live') m.status = 'unknown';
  }
  return view;
}
