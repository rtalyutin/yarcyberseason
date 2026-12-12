import { client, enabled, failure } from './transport.js';
/** @typedef {import('./types').components['schemas']['Snapshot']} Snapshot */
const mismatch = () => failure('source_changed', 409);
export const fixtureKey = (m) => m.tournamentId + '/' + m.matchId;

function checkedMeta(item, ref) {
  if (
    item?.schemaVersion !== 1 ||
    !Number.isSafeInteger(item.sequence) ||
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
/** @returns {Promise<Snapshot>} */
export function readSnapshot(path, signal, api = client) {
  return consistent(async () => {
    const cat = await pages(api, 'catalog', 'events', signal);
    const { matches } = await pages(api, 'matches', 'matches', signal, cat);
    const events = new Map(cat.events.map((e) => [e.tournamentId, e]));
    const all = new Map(matches.map((m) => [fixtureKey(m), m]));
    if (
      events.size !== cat.events.length ||
      all.size !== matches.length ||
      cat.events.some(
        (e) => e.matchCount !== matches.filter((m) => m.tournamentId === e.tournamentId).length,
      ) ||
      matches.some((m) => events.get(m.tournamentId)?.slug !== m.tournamentSlug)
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
