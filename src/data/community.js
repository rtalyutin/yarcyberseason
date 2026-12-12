import {enabled} from '../api/ycs/transport.js';
import {withParticipants} from '../api/ycs/registry.js';
import { tournaments } from './tournaments/index.js';
import registry from './teams.json';
import rosters from './rosters.js';
import { buildCommunityModel } from '../lib/community.js';

export let community = buildCommunityModel(tournaments, enabled ? withParticipants(registry,tournaments) : registry, rosters);

export function rebuildCommunity() {
  community = buildCommunityModel(tournaments, enabled ? withParticipants(registry,tournaments) : registry, rosters);
}
