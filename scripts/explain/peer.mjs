import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { catalogInput } from '../ycs-catalog.mjs';
import { projectSnapshot } from '../../src/api/ycs/projection.js';
import { withParticipants } from '../../src/api/ycs/registry.js';
import { buildCommunityModel } from '../../src/lib/community.js';
import { validTechnicalMapNumbers } from '../../src/lib/match-center.js';
import registry from '../../src/data/teams.json' with { type: 'json' };

// Load peer code only after an explicit --api. The caller must trust that checkout.
const load = (root, path) => import(pathToFileURL(resolve(root, path)).href);

export async function projectApi(root, { baseline, results }) {
  const api = await load(root, 'src/ycs/normalize.ts');
  const input = api.catalogInput.parse(catalogInput(1, [baseline]));
  const sources = results.data
    ? {
        [baseline.id]: {
          revision: results.revision,
          checksum: results.sha256,
          payload: results.data,
        },
      }
    : {};
  const view = api.project(input, sources);
  if (!view.matches.every(validTechnicalMapNumbers)) throw new Error('invalid_technical_decision');
  const projected = projectSnapshot(view, [baseline]);
  const community = buildCommunityModel(projected, withParticipants(registry, projected));
  return {
    tournament: projected[0],
    matches: [...community.matches.values()],
    organizer: api.legacyTable(view.events, view.matches, {}).rows,
  };
}

export async function captainCatalog(root, { peer, results }) {
  const { createCaptainService, createCaptainTournamentSource } = await load(
    root,
    'ycs-dota/backend/captain-service.mjs',
  );
  const { emptyCaptainState } = await load(root, 'ycs-dota/backend/captain-store.mjs');
  const now = () => 0;
  const getTournament = createCaptainTournamentSource({
    env: {},
    now,
    load: async () => peer.data,
    readSnapshot: async () => results.data ?? null,
  });
  // Even organizer reads close completed chats. Isolate that behavior in an empty
  // in-process store; never give this service an S3 client or a real assignment.
  let value = emptyCaptainState();
  const service = createCaptainService({
    env: {},
    now,
    getTournament,
    verify: () => {
      throw new Error('no_session');
    },
    store: {
      read: async () => ({ value }),
      compareAndSet: async (before, next) => {
        if (before.value !== value) throw new Error('unexpected_write');
        value = next;
        return { value };
      },
    },
  });
  const catalog = await service.organizer();
  if (!service.readinessStatus().resultsAvailable) throw new Error('rejected_snapshot');
  return catalog.matches.map(({ match }) => ({
    id: match.id,
    status: match.status,
    team1Id: match.team1.id,
    team2Id: match.team2.id,
    scheduledAt: match.scheduledAt,
    broadcastLinks: match.broadcastLinks,
  }));
}
