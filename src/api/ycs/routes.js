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
