// Generated from contracts/ycs/v1/openapi.json. Run npm run ycs:sync -- PATH_TO_V1.
export const routes = {
  "catalog": {
    "path": "/api/ycs/v1/events",
    "method": "GET",
    "schema": "Catalog"
  },
  "eventMatches": {
    "path": "/api/ycs/v1/events/{tournamentId}/matches",
    "method": "GET",
    "schema": "Matches"
  },
  "matches": {
    "path": "/api/ycs/v1/matches",
    "method": "GET",
    "schema": "Matches"
  },
  "match": {
    "path": "/api/ycs/v1/events/{tournamentId}/matches/{matchId}",
    "method": "GET",
    "schema": "Detail"
  },
  "organizerMatches": {
    "path": "/api/orgs/matches",
    "method": "GET",
    "schema": "OrganizerTable"
  },
  "applyForTeam": {
    "path": "/api/ycs/v1/requests",
    "method": "POST",
    "schema": "RequestReceipt"
  },
  "requestQueue": {
    "path": "/api/orgs/ycs/v1/requests",
    "method": "GET",
    "schema": "RequestQueue"
  },
  "requestDetail": {
    "path": "/api/orgs/ycs/v1/requests/{id}",
    "method": "GET",
    "schema": "RequestDetail"
  },
  "requestAction": {
    "path": "/api/orgs/ycs/v1/requests/{id}/actions",
    "method": "POST",
    "schema": "PairResult"
  },
  "identities": {
    "path": "/api/orgs/ycs/v1/identities",
    "method": "GET",
    "schema": "IdentityQueue"
  },
  "identityAction": {
    "path": "/api/orgs/ycs/v1/identities/actions",
    "method": "POST",
    "schema": "IdentityResult"
  },
  "players": {
    "path": "/api/ycs/v1/players",
    "method": "GET",
    "schema": "Players"
  },
  "playerProfile": {
    "path": "/api/ycs/v1/players/{id}",
    "method": "GET",
    "schema": "PlayerProfile"
  },
  "teamHistory": {
    "path": "/api/ycs/v1/teams/{id}",
    "method": "GET",
    "schema": "TeamHistory"
  },
  "rankings": {
    "path": "/api/ycs/v1/rankings",
    "method": "GET",
    "schema": "Rankings"
  },
  "rankingReview": {
    "path": "/api/orgs/ycs/v1/rankings",
    "method": "GET",
    "schema": "RankingReview"
  },
  "rankingSnapshot": {
    "path": "/api/orgs/ycs/v1/rankings/{id}",
    "method": "GET",
    "schema": "RankingSnapshot"
  },
  "rankingAction": {
    "path": "/api/orgs/ycs/v1/rankings/actions",
    "method": "POST",
    "schema": "RankingResult"
  },
  "achievements": {
    "path": "/api/ycs/v1/achievements",
    "method": "GET",
    "schema": "Achievements"
  },
  "achievement": {
    "path": "/api/ycs/v1/achievements/{id}",
    "method": "GET",
    "schema": "Achievement"
  },
  "achievementDesk": {
    "path": "/api/orgs/ycs/v1/achievements",
    "method": "GET",
    "schema": "AwardReview"
  },
  "awardAction": {
    "path": "/api/orgs/ycs/v1/achievements/actions",
    "method": "POST",
    "schema": "AwardResult"
  },
  "quote": {
    "path": "/api/ycs/v1/quote",
    "method": "POST",
    "schema": "Quote"
  },
  "capabilities": {
    "path": "/api/orgs/ycs/v1/capabilities",
    "method": "GET",
    "schema": "Capabilities"
  }
};
