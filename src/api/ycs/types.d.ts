// Generated from contracts/ycs/v1/openapi.json. Run npm run ycs:sync -- PATH_TO_V1.
export interface paths {
    "/api/ycs/v1/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description CAT. Published events by immutable ID, including events with no fixtures. The selection refers to this revision. */
        get: operations["catalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/events/{tournamentId}/matches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description MATCHES. Empty list for an event before the draw. Ordered by Moscow start then key, unknown last. */
        get: operations["eventMatches"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/matches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Calendar. Combine filters, team is a case-insensitive substring. Keys include the event. */
        get: operations["matches"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/events/{tournamentId}/matches/{matchId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description MATCH. Explicitly published HTTPS channels, Twitch then VK. Status does not imply a live broadcast. */
        get: operations["match"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/matches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description ORG-MATCHES. Legacy unpaginated table. First available channel in broadcast.url. Assignments are session-only. */
        get: operations["organizerMatches"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description LFG. One submission. No public lookup. New entries require the current terms and a separate consent. The opaque receipt is safe to retry. */
        post: operations["applyForTeam"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description QUEUE. Newest first with ID tie-break. No contact field. Search by name in memory only. */
        get: operations["requestQueue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/requests/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description QUEUE. Session-only contact and prior pair outcomes. Removed requests contain no private fields. */
        get: operations["requestDetail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/requests/{id}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description PAIR. A stable organizer-verified participant code is required before confirmation. Mutations check every affected request and never register a roster. */
        post: operations["requestAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/identities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description IDENTITY. Approved sports sources only. All candidates, separate checks of identity, appearance and display rights. A shared version guards merges and splits. */
        get: operations["identities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/identities/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description IDENTITY. Never deduce identity from a name. Review source evidence and consent independently. Revocation and separation affect all derived views. */
        post: operations["identityAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/players": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description PEOPLE. Only published players with verified, allowed appearances. Filter by discipline, team, event or season. */
        get: operations["players"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/players/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description PEOPLE. Resolves published old links to the current primary record. No private source keys. */
        get: operations["playerProfile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/teams/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description PEOPLE. Verified history by stable team ID. Rosters contain only published appearances. */
        get: operations["teamHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/rankings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description RANK. One discipline per query. Team values carry from prior seasons. Players count only distinct verified appearances with official placements. Removed profiles stay private. */
        get: operations["rankings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/rankings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description REBUILD. Deterministic preview of the current inputs, exclusion report, change set and immutable releases, latest first. */
        get: operations["rankingReview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/rankings/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description REBUILD. Stored input version and full calculation history for a particular release. No change to public state. */
        get: operations["rankingSnapshot"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/rankings/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description REBUILD. Prepare, publish or roll back the entire image. Revalidate input version and organizer session on publication. */
        post: operations["rankingAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Current published awards by event, season, discipline or subject. Recheck individual item before sharing. */
        get: operations["achievements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/achievements/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Current award and evidence only. Revoked or invalid evidence yields 404. */
        get: operations["achievement"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description DESK. Automatic awards and editorial decisions. A changed basis requires review. */
        get: operations["achievementDesk"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/achievements/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description DESK. Confirm an official MVP or a sourced record, withdraw any card or confirm a reviewed restoration. */
        post: operations["awardAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/facts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description DESK. Reproducible facts from confirmed games. Source scores keep their original side order and units. Dates are Moscow calendar days. */
        get: operations["facts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/stories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description DESK. Private draft, published pointer, history and checks. A corrected or unavailable fact blocks the affected edition. */
        get: operations["storyDesk"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/stories/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description DESK. Saving does not publish. Explicit reviewed release verifies facts, entity permissions, sources, text and both preview sizes. Withdraw even if the source is unavailable. */
        post: operations["storyAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/stories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Publications with current evidence, newest first. Drafts are excluded. */
        get: operations["stories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/stories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Resolve permanent slug or opaque ID, no fallback to obsolete text. */
        get: operations["story"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/drafts/budget": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description BUDGET. No invocation. Integer billing units. Outstanding reservations reduce the available period balance. */
        get: operations["draftBudget"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/drafts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description DRAFT. Reserve a provable upper bound before a single server-side request. Same ID and input never call again. No publication or changes to an article. */
        post: operations["generateDraft"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/drafts/{requestId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description DRAFT. Status and cost, never initiates generation. Unknown charges remain reserved. Text requires current source revisions and draft. */
        get: operations["draftStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description DESK. One source inventory, checked map keys, conflicts and pending withdrawals. Drafts never extend the old map-clip response. */
        get: operations["mediaDesk"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/media/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description DESK. Add a recording, timed excerpt or clip, tag an existing map clip, publish or withdraw with reason. Seconds are integers. Legacy removal requires original revision, CAS and verification. */
        post: operations["mediaAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Published clips and recordings for all events. Combined entity filters. A fragment requires an active recording. End is advisory. */
        get: operations["mediaLibrary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/media/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. One currently available item, public participants and full source URL. */
        get: operations["video"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/hall": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description DESK. All curator records in durable display order. Reviews include drafts, historical lineups and source warnings. */
        get: operations["hallDesk"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/hall/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description DESK. Explicit saves, publication after source and rights review, withdrawal and atomic zero-based placement with order precondition. */
        post: operations["hallAction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/hall": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Curated Hall of Fame, published exhibits only. First matching item leads the selection. No automatic additions. */
        get: operations["hall"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/hall/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description FEED. Available exhibit with current evidence, frozen tournament names, published links, score and verified progression. */
        get: operations["exhibit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ycs/v1/quote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description PRICE. Stateless estimate in decimal RUB. The game code includes the platform. No personal data, free text, expenses or negotiation parameters accepted. Choices outside the tariff set return individual, even without a loaded price model. */
        post: operations["quote"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orgs/ycs/v1/capabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Active tools and missing approval codes. No secret values. */
        get: operations["capabilities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Event: {
            tournamentId: string;
            slug: string;
            aliases: string[];
            disciplineId: string;
            discipline: string;
            seasonId: string;
            season: string | null;
            title: string;
            summary: string | null;
            catalogOnly: boolean;
            /** @enum {string} */
            status: "upcoming" | "registration_open" | "registration_closed" | "active" | "completed" | "archive" | "cancelled" | "unknown";
            statusLabel: string;
            dates: {
                start: string | null;
                end: string | null;
                display: string | null;
            };
            format: string | null;
            prize: string | null;
            participation: string | null;
            registration: {
                /** @enum {string} */
                status: "open" | "closed" | "unknown";
                url: string | null;
                closesAt: string | null;
            };
            capabilities: {
                matches: boolean;
                media: boolean;
                lfg: {
                    revision: string;
                    capacity: number;
                    until: string | null;
                    consent: string;
                    /** Format: uri */
                    policyUrl: string;
                    contacts: ("telegram" | "email")[];
                    age: string | null;
                } | null;
                reason: string | null;
            };
            participants: {
                teamId: string;
                displayName: string;
                status: string | null;
                logo: string | null;
            }[] | null;
            stages: {
                id: string;
                title: string;
                type: string;
                notice: string | null;
                rounds: {
                    id: string;
                    label: string;
                }[] | null;
                groups: {
                    id: string;
                    title: string;
                    rows: {
                        team: string;
                        teamId: string | null;
                        position?: number;
                        seed?: number;
                        placeLocked?: boolean;
                        played?: number;
                        won?: number;
                        lost?: number;
                        points?: number;
                        roundsFor?: number;
                        roundsAgainst?: number;
                        roundDifference?: number;
                        mapRecord?: string;
                        finalLabel?: string | null;
                    }[];
                }[] | null;
            }[];
            results: ({
                placements: {
                    position: number;
                    team: string;
                    teamId: string | null;
                }[];
                finalMatchId: string | null;
            } | {
                divisions: {
                    placements: {
                        position: number;
                        team: string;
                        teamId: string | null;
                    }[];
                    finalMatchId: string | null;
                    id: string;
                    title: string;
                }[];
            }) | null;
            logos: {
                name: string;
                logo: string;
            }[];
            matchCount: number;
            sourceRevision: number | null;
            /** @enum {string} */
            freshness: "current" | "archive" | "unavailable";
        };
        Match: {
            tournamentId: string;
            matchId: string;
            revision: string;
            disciplineId: string;
            seasonId: string;
            tournamentSlug: string;
            tournamentTitle: string;
            stageId: string;
            stageTitle: string;
            roundId: string | null;
            roundTitle: string;
            index: number;
            team1: string | null;
            team2: string | null;
            team1Id: string | null;
            team2Id: string | null;
            /** @enum {string} */
            status: "scheduled" | "live" | "completed" | "walkover" | "bye" | "postponed" | "cancelled" | "unknown";
            bestOf: string | null;
            date: string | null;
            dateDisplay: string | null;
            time: string | null;
            scheduledAt: string | null;
            resultConfirmed: boolean;
            score: [
                number,
                number
            ] | null;
            sourceScore: [
                number,
                number
            ] | null;
            series: [
                number,
                number
            ] | null;
            winnerSide: (1 | 2) | null;
            /** @enum {string} */
            scoreKind: "rounds" | "series" | "technical" | "unknown";
            displayRoundScore: boolean;
            winnerTeamId: string | null;
            technical: boolean;
            /** @enum {string} */
            outcome: "played" | "draw" | "series_forfeit" | "double_no_show" | "bye" | "walkover" | "unknown";
            maps: {
                id?: string;
                matchId?: string;
                number?: number;
                name?: string;
                score1?: number;
                score2?: number;
                winnerTeamId?: string;
                kills1?: number;
                kills2?: number;
                durationSeconds?: number;
                /** Format: uri */
                url?: string;
                technical?: boolean;
                status?: string;
                resultConfirmed?: boolean;
            }[];
            mapLinks: {
                id?: string;
                matchId?: string;
                number?: number;
                name?: string;
                score1?: number;
                score2?: number;
                winnerTeamId?: string;
                kills1?: number;
                kills2?: number;
                durationSeconds?: number;
                /** Format: uri */
                url?: string;
                technical?: boolean;
                status?: string;
                resultConfirmed?: boolean;
            }[];
            map: string | null;
            mapId: string | null;
            technicalMapNumbers: number[];
            faceitUrl: string | null;
            replayUrl: string | null;
            broadcast: {
                links: {
                    /** @enum {string} */
                    platform: "twitch" | "vk";
                    /** @enum {string} */
                    label: "Twitch" | "VK";
                    /** Format: uri */
                    href: string;
                }[];
                live: boolean;
            };
            casters: {
                name: string;
                role: string | null;
                url: string | null;
            }[];
        };
        Snapshot: {
            /** @constant */
            schemaVersion: 1;
            catalogRevision: number;
            revision: string;
            sequence: number;
            /** Format: date-time */
            generatedAt: string;
            /** @enum {string} */
            freshness: "current" | "archive" | "unavailable";
            events: {
                tournamentId: string;
                slug: string;
                aliases: string[];
                disciplineId: string;
                discipline: string;
                seasonId: string;
                season: string | null;
                title: string;
                summary: string | null;
                catalogOnly: boolean;
                /** @enum {string} */
                status: "upcoming" | "registration_open" | "registration_closed" | "active" | "completed" | "archive" | "cancelled" | "unknown";
                statusLabel: string;
                dates: {
                    start: string | null;
                    end: string | null;
                    display: string | null;
                };
                format: string | null;
                prize: string | null;
                participation: string | null;
                registration: {
                    /** @enum {string} */
                    status: "open" | "closed" | "unknown";
                    url: string | null;
                    closesAt: string | null;
                };
                capabilities: {
                    matches: boolean;
                    media: boolean;
                    lfg: {
                        revision: string;
                        capacity: number;
                        until: string | null;
                        consent: string;
                        /** Format: uri */
                        policyUrl: string;
                        contacts: ("telegram" | "email")[];
                        age: string | null;
                    } | null;
                    reason: string | null;
                };
                participants: {
                    teamId: string;
                    displayName: string;
                    status: string | null;
                    logo: string | null;
                }[] | null;
                stages: {
                    id: string;
                    title: string;
                    type: string;
                    notice: string | null;
                    rounds: {
                        id: string;
                        label: string;
                    }[] | null;
                    groups: {
                        id: string;
                        title: string;
                        rows: {
                            team: string;
                            teamId: string | null;
                            position?: number;
                            seed?: number;
                            placeLocked?: boolean;
                            played?: number;
                            won?: number;
                            lost?: number;
                            points?: number;
                            roundsFor?: number;
                            roundsAgainst?: number;
                            roundDifference?: number;
                            mapRecord?: string;
                            finalLabel?: string | null;
                        }[];
                    }[] | null;
                }[];
                results: ({
                    placements: {
                        position: number;
                        team: string;
                        teamId: string | null;
                    }[];
                    finalMatchId: string | null;
                } | {
                    divisions: {
                        placements: {
                            position: number;
                            team: string;
                            teamId: string | null;
                        }[];
                        finalMatchId: string | null;
                        id: string;
                        title: string;
                    }[];
                }) | null;
                logos: {
                    name: string;
                    logo: string;
                }[];
                matchCount: number;
                sourceRevision: number | null;
                /** @enum {string} */
                freshness: "current" | "archive" | "unavailable";
            }[];
            matches: {
                tournamentId: string;
                matchId: string;
                revision: string;
                disciplineId: string;
                seasonId: string;
                tournamentSlug: string;
                tournamentTitle: string;
                stageId: string;
                stageTitle: string;
                roundId: string | null;
                roundTitle: string;
                index: number;
                team1: string | null;
                team2: string | null;
                team1Id: string | null;
                team2Id: string | null;
                /** @enum {string} */
                status: "scheduled" | "live" | "completed" | "walkover" | "bye" | "postponed" | "cancelled" | "unknown";
                bestOf: string | null;
                date: string | null;
                dateDisplay: string | null;
                time: string | null;
                scheduledAt: string | null;
                resultConfirmed: boolean;
                score: [
                    number,
                    number
                ] | null;
                sourceScore: [
                    number,
                    number
                ] | null;
                series: [
                    number,
                    number
                ] | null;
                winnerSide: (1 | 2) | null;
                /** @enum {string} */
                scoreKind: "rounds" | "series" | "technical" | "unknown";
                displayRoundScore: boolean;
                winnerTeamId: string | null;
                technical: boolean;
                /** @enum {string} */
                outcome: "played" | "draw" | "series_forfeit" | "double_no_show" | "bye" | "walkover" | "unknown";
                maps: {
                    id?: string;
                    matchId?: string;
                    number?: number;
                    name?: string;
                    score1?: number;
                    score2?: number;
                    winnerTeamId?: string;
                    kills1?: number;
                    kills2?: number;
                    durationSeconds?: number;
                    /** Format: uri */
                    url?: string;
                    technical?: boolean;
                    status?: string;
                    resultConfirmed?: boolean;
                }[];
                mapLinks: {
                    id?: string;
                    matchId?: string;
                    number?: number;
                    name?: string;
                    score1?: number;
                    score2?: number;
                    winnerTeamId?: string;
                    kills1?: number;
                    kills2?: number;
                    durationSeconds?: number;
                    /** Format: uri */
                    url?: string;
                    technical?: boolean;
                    status?: string;
                    resultConfirmed?: boolean;
                }[];
                map: string | null;
                mapId: string | null;
                technicalMapNumbers: number[];
                faceitUrl: string | null;
                replayUrl: string | null;
                broadcast: {
                    links: {
                        /** @enum {string} */
                        platform: "twitch" | "vk";
                        /** @enum {string} */
                        label: "Twitch" | "VK";
                        /** Format: uri */
                        href: string;
                    }[];
                    live: boolean;
                };
                casters: {
                    name: string;
                    role: string | null;
                    url: string | null;
                }[];
            }[];
            selection: {
                registration: string[];
                playing: string[];
                upcoming: string[];
                completed: string[];
                recent: string[];
                refreshMs: number | null;
                automatic: boolean;
                live: {
                    tournamentId: string;
                    matchId: string;
                }[];
                nextChange: string | null;
            };
        };
        Error: {
            error: string;
            operationId: string;
            currentRevision?: number;
        };
        Catalog: {
            /** @constant */
            schemaVersion: 1;
            catalogRevision: number;
            revision: string;
            sequence: number;
            /** Format: date-time */
            generatedAt: string;
            /** @enum {string} */
            freshness: "current" | "archive" | "unavailable";
            events: {
                tournamentId: string;
                slug: string;
                aliases: string[];
                disciplineId: string;
                discipline: string;
                seasonId: string;
                season: string | null;
                title: string;
                summary: string | null;
                catalogOnly: boolean;
                /** @enum {string} */
                status: "upcoming" | "registration_open" | "registration_closed" | "active" | "completed" | "archive" | "cancelled" | "unknown";
                statusLabel: string;
                dates: {
                    start: string | null;
                    end: string | null;
                    display: string | null;
                };
                format: string | null;
                prize: string | null;
                participation: string | null;
                registration: {
                    /** @enum {string} */
                    status: "open" | "closed" | "unknown";
                    url: string | null;
                    closesAt: string | null;
                };
                capabilities: {
                    matches: boolean;
                    media: boolean;
                    lfg: {
                        revision: string;
                        capacity: number;
                        until: string | null;
                        consent: string;
                        /** Format: uri */
                        policyUrl: string;
                        contacts: ("telegram" | "email")[];
                        age: string | null;
                    } | null;
                    reason: string | null;
                };
                participants: {
                    teamId: string;
                    displayName: string;
                    status: string | null;
                    logo: string | null;
                }[] | null;
                stages: {
                    id: string;
                    title: string;
                    type: string;
                    notice: string | null;
                    rounds: {
                        id: string;
                        label: string;
                    }[] | null;
                    groups: {
                        id: string;
                        title: string;
                        rows: {
                            team: string;
                            teamId: string | null;
                            position?: number;
                            seed?: number;
                            placeLocked?: boolean;
                            played?: number;
                            won?: number;
                            lost?: number;
                            points?: number;
                            roundsFor?: number;
                            roundsAgainst?: number;
                            roundDifference?: number;
                            mapRecord?: string;
                            finalLabel?: string | null;
                        }[];
                    }[] | null;
                }[];
                results: ({
                    placements: {
                        position: number;
                        team: string;
                        teamId: string | null;
                    }[];
                    finalMatchId: string | null;
                } | {
                    divisions: {
                        placements: {
                            position: number;
                            team: string;
                            teamId: string | null;
                        }[];
                        finalMatchId: string | null;
                        id: string;
                        title: string;
                    }[];
                }) | null;
                logos: {
                    name: string;
                    logo: string;
                }[];
                matchCount: number;
                sourceRevision: number | null;
                /** @enum {string} */
                freshness: "current" | "archive" | "unavailable";
            }[];
            selection: {
                registration: string[];
                playing: string[];
                upcoming: string[];
                completed: string[];
                recent: string[];
                refreshMs: number | null;
                automatic: boolean;
                live: {
                    tournamentId: string;
                    matchId: string;
                }[];
                nextChange: string | null;
            };
            nextCursor: string | null;
        };
        Matches: {
            /** @constant */
            schemaVersion: 1;
            catalogRevision: number;
            revision: string;
            sequence: number;
            /** Format: date-time */
            generatedAt: string;
            /** @enum {string} */
            freshness: "current" | "archive" | "unavailable";
            matches: {
                tournamentId: string;
                matchId: string;
                revision: string;
                disciplineId: string;
                seasonId: string;
                tournamentSlug: string;
                tournamentTitle: string;
                stageId: string;
                stageTitle: string;
                roundId: string | null;
                roundTitle: string;
                index: number;
                team1: string | null;
                team2: string | null;
                team1Id: string | null;
                team2Id: string | null;
                /** @enum {string} */
                status: "scheduled" | "live" | "completed" | "walkover" | "bye" | "postponed" | "cancelled" | "unknown";
                bestOf: string | null;
                date: string | null;
                dateDisplay: string | null;
                time: string | null;
                scheduledAt: string | null;
                resultConfirmed: boolean;
                score: [
                    number,
                    number
                ] | null;
                sourceScore: [
                    number,
                    number
                ] | null;
                series: [
                    number,
                    number
                ] | null;
                winnerSide: (1 | 2) | null;
                /** @enum {string} */
                scoreKind: "rounds" | "series" | "technical" | "unknown";
                displayRoundScore: boolean;
                winnerTeamId: string | null;
                technical: boolean;
                /** @enum {string} */
                outcome: "played" | "draw" | "series_forfeit" | "double_no_show" | "bye" | "walkover" | "unknown";
                maps: {
                    id?: string;
                    matchId?: string;
                    number?: number;
                    name?: string;
                    score1?: number;
                    score2?: number;
                    winnerTeamId?: string;
                    kills1?: number;
                    kills2?: number;
                    durationSeconds?: number;
                    /** Format: uri */
                    url?: string;
                    technical?: boolean;
                    status?: string;
                    resultConfirmed?: boolean;
                }[];
                mapLinks: {
                    id?: string;
                    matchId?: string;
                    number?: number;
                    name?: string;
                    score1?: number;
                    score2?: number;
                    winnerTeamId?: string;
                    kills1?: number;
                    kills2?: number;
                    durationSeconds?: number;
                    /** Format: uri */
                    url?: string;
                    technical?: boolean;
                    status?: string;
                    resultConfirmed?: boolean;
                }[];
                map: string | null;
                mapId: string | null;
                technicalMapNumbers: number[];
                faceitUrl: string | null;
                replayUrl: string | null;
                broadcast: {
                    links: {
                        /** @enum {string} */
                        platform: "twitch" | "vk";
                        /** @enum {string} */
                        label: "Twitch" | "VK";
                        /** Format: uri */
                        href: string;
                    }[];
                    live: boolean;
                };
                casters: {
                    name: string;
                    role: string | null;
                    url: string | null;
                }[];
            }[];
            nextCursor: string | null;
        };
        Detail: {
            /** @constant */
            schemaVersion: 1;
            catalogRevision: number;
            revision: string;
            sequence: number;
            /** Format: date-time */
            generatedAt: string;
            /** @enum {string} */
            freshness: "current" | "archive" | "unavailable";
            match: {
                tournamentId: string;
                matchId: string;
                revision: string;
                disciplineId: string;
                seasonId: string;
                tournamentSlug: string;
                tournamentTitle: string;
                stageId: string;
                stageTitle: string;
                roundId: string | null;
                roundTitle: string;
                index: number;
                team1: string | null;
                team2: string | null;
                team1Id: string | null;
                team2Id: string | null;
                /** @enum {string} */
                status: "scheduled" | "live" | "completed" | "walkover" | "bye" | "postponed" | "cancelled" | "unknown";
                bestOf: string | null;
                date: string | null;
                dateDisplay: string | null;
                time: string | null;
                scheduledAt: string | null;
                resultConfirmed: boolean;
                score: [
                    number,
                    number
                ] | null;
                sourceScore: [
                    number,
                    number
                ] | null;
                series: [
                    number,
                    number
                ] | null;
                winnerSide: (1 | 2) | null;
                /** @enum {string} */
                scoreKind: "rounds" | "series" | "technical" | "unknown";
                displayRoundScore: boolean;
                winnerTeamId: string | null;
                technical: boolean;
                /** @enum {string} */
                outcome: "played" | "draw" | "series_forfeit" | "double_no_show" | "bye" | "walkover" | "unknown";
                maps: {
                    id?: string;
                    matchId?: string;
                    number?: number;
                    name?: string;
                    score1?: number;
                    score2?: number;
                    winnerTeamId?: string;
                    kills1?: number;
                    kills2?: number;
                    durationSeconds?: number;
                    /** Format: uri */
                    url?: string;
                    technical?: boolean;
                    status?: string;
                    resultConfirmed?: boolean;
                }[];
                mapLinks: {
                    id?: string;
                    matchId?: string;
                    number?: number;
                    name?: string;
                    score1?: number;
                    score2?: number;
                    winnerTeamId?: string;
                    kills1?: number;
                    kills2?: number;
                    durationSeconds?: number;
                    /** Format: uri */
                    url?: string;
                    technical?: boolean;
                    status?: string;
                    resultConfirmed?: boolean;
                }[];
                map: string | null;
                mapId: string | null;
                technicalMapNumbers: number[];
                faceitUrl: string | null;
                replayUrl: string | null;
                broadcast: {
                    links: {
                        /** @enum {string} */
                        platform: "twitch" | "vk";
                        /** @enum {string} */
                        label: "Twitch" | "VK";
                        /** Format: uri */
                        href: string;
                    }[];
                    live: boolean;
                };
                casters: {
                    name: string;
                    role: string | null;
                    url: string | null;
                }[];
            };
        };
        OrganizerTable: {
            /** @constant */
            schemaVersion: 1;
            /** @constant */
            timeZone: "Europe/Moscow";
            /** Format: date-time */
            generatedAt: string;
            revision?: string;
            sequence?: number;
            catalogRevision?: number;
            tournaments: {
                id: string;
                title: string;
                season: string;
                discipline: string;
            }[];
            rows: {
                key: string;
                id: string;
                tournamentId: string;
                tournamentSlug: string;
                tournamentTitle: string;
                season: string;
                discipline: string;
                stageId: string;
                stageTitle: string;
                roundId: string;
                roundTitle: string;
                team1: string | null;
                team2: string | null;
                bestOf: string | null;
                status: string;
                resultConfirmed: boolean;
                score: [
                    number,
                    number
                ] | null;
                technical: boolean;
                scheduledAt: string | null;
                date: string | null;
                dateDisplay: string | null;
                time: string | null;
                timeZone: string | null;
                broadcast: {
                    url: string | null;
                    links: {
                        /** @enum {string} */
                        platform?: "twitch" | "vk";
                        label: string;
                        /** Format: uri */
                        href: string;
                    }[];
                    planned: boolean;
                };
                replayUrl: string | null;
                casters: {
                    name: string;
                    role: string | null;
                    url: string | null;
                }[];
                partners: {
                    name: string;
                    role: string | null;
                    url: string | null;
                }[];
                tournamentPartners: {
                    name: string;
                    role: string | null;
                    url: string | null;
                }[];
                note: string | null;
            }[];
            lceResults: {
                availability: string;
                revision: number;
            };
            results: {
                availability: string;
                revision: number;
            };
        };
        RequestReceipt: {
            receipt: string;
        };
        RequestReceiptInput: {
            /** @constant */
            kind: "player";
            nick: string;
            role: string;
            availability: string;
            contact: {
                /** @constant */
                type: "telegram";
                value: string;
            } | {
                /** @constant */
                type: "email";
                /** Format: email */
                value: string;
            };
            requestId: string;
            tournamentId: string;
            termsRevision: string;
            /** @constant */
            termsAccepted: true;
            /** @constant */
            consent: true;
        } | {
            /** @constant */
            kind: "captain";
            nick: string;
            role: string;
            availability: string;
            contact: {
                /** @constant */
                type: "telegram";
                value: string;
            } | {
                /** @constant */
                type: "email";
                /** Format: email */
                value: string;
            };
            team: string;
            places: number;
            requestId: string;
            tournamentId: string;
            termsRevision: string;
            /** @constant */
            termsAccepted: true;
            /** @constant */
            consent: true;
        };
        RequestQueue: {
            items: {
                id: string;
                tournamentId: string;
                /** Format: date-time */
                createdAt: string;
                /** @enum {string} */
                kind: "player" | "captain";
                nick: string | null;
                team: string | null;
                availability: string | null;
                role: string | null;
                places: number | null;
                remaining: number | null;
                /** @enum {string} */
                status: "waiting" | "proposed" | "matched" | "full" | "withdrawn";
                revision: number;
            }[];
            revision: string;
            nextCursor: string | null;
        };
        RequestDetail: {
            id: string;
            tournamentId: string;
            /** Format: date-time */
            createdAt: string;
            /** @enum {string} */
            kind: "player" | "captain";
            nick: string | null;
            team: string | null;
            availability: string | null;
            role: string | null;
            places: number | null;
            remaining: number | null;
            /** @enum {string} */
            status: "waiting" | "proposed" | "matched" | "full" | "withdrawn";
            revision: number;
            termsRevision: string;
            contact: ({
                /** @constant */
                type: "telegram";
                value: string;
            } | {
                /** @constant */
                type: "email";
                /** Format: email */
                value: string;
            }) | null;
            pairs: {
                id: string;
                /** @enum {string} */
                status: "pending" | "confirmed" | "declined" | "cancelled";
                reason: ("changed_plans" | "mistake" | "other_team" | "withdrawal" | "expired" | "no_consent") | null;
                other: {
                    id: string;
                    tournamentId: string;
                    /** Format: date-time */
                    createdAt: string;
                    /** @enum {string} */
                    kind: "player" | "captain";
                    nick: string | null;
                    team: string | null;
                    availability: string | null;
                    role: string | null;
                    places: number | null;
                    remaining: number | null;
                    /** @enum {string} */
                    status: "waiting" | "proposed" | "matched" | "full" | "withdrawn";
                    revision: number;
                };
                /** Format: date-time */
                updatedAt: string;
            }[];
            canMatch: boolean;
        };
        PairResult: {
            id: string;
            revision: number;
            remaining: number | null;
            changed: {
                id: string;
                revision: number;
            }[];
        };
        PairResultInput: {
            /** @constant */
            action: "propose";
            requestId: string;
            expectedRevision: number;
            playerId: string;
            expectedPlayerRevision: number;
        } | {
            /** @constant */
            action: "confirm";
            requestId: string;
            expectedRevision: number;
            playerId: string;
            expectedPlayerRevision: number;
            participant: string;
            /** @constant */
            verified: true;
        } | {
            /** @constant */
            action: "decline";
            requestId: string;
            expectedRevision: number;
            playerId: string;
            expectedPlayerRevision: number;
        } | {
            /** @constant */
            action: "cancel";
            requestId: string;
            expectedRevision: number;
            playerId: string;
            expectedPlayerRevision: number;
            /** @enum {string} */
            reason: "changed_plans" | "mistake" | "other_team" | "no_consent";
        } | {
            /** @constant */
            action: "correct";
            requestId: string;
            expectedRevision: number;
            /** @constant */
            verified: true;
            fields: {
                /** @constant */
                kind: "player";
                nick: string;
                role: string;
                availability: string;
                contact: {
                    /** @constant */
                    type: "telegram";
                    value: string;
                } | {
                    /** @constant */
                    type: "email";
                    /** Format: email */
                    value: string;
                };
            } | {
                /** @constant */
                kind: "captain";
                nick: string;
                role: string;
                availability: string;
                contact: {
                    /** @constant */
                    type: "telegram";
                    value: string;
                } | {
                    /** @constant */
                    type: "email";
                    /** Format: email */
                    value: string;
                };
                team: string;
                places: number;
            };
        } | {
            /** @constant */
            action: "withdraw";
            requestId: string;
            expectedRevision: number;
            /** @constant */
            verified: true;
            related: {
                id: string;
                revision: number;
            }[];
        };
        IdentityQueue: {
            revision: string;
            version: number;
            catalog: string;
            items: {
                source: string;
                displayName: string;
                role: string;
                /** @enum {string} */
                evidence: "listed" | "organizer" | "match";
                matchIds: string[];
                metrics: {
                    type: string;
                    label: string;
                    value: number;
                    unit: string;
                    matchId: string;
                }[];
                verified: boolean;
                played: boolean;
                policy: string;
                reference?: string;
                id: string;
                tournamentId: string;
                teamId: string;
                personId: string | null;
                visible: boolean;
                revision: number;
                /** @enum {string} */
                status: "pending" | "accepted" | "rejected";
            }[];
            people: {
                name: string;
                avatar: string | null;
                photoApproved: boolean;
                policy: string;
                id: string;
                mergedInto: string | null;
                visible: boolean;
                revision: number;
            }[];
            teams: {
                disciplineId: string;
                originalId: string;
                primaryId: string;
                revision: number;
            }[];
            sources: string[];
            appearanceSources: string[];
            metricKinds: string[];
            avatars: boolean;
            nextCursor: string | null;
        };
        IdentityResult: {
            id: string;
            revision: number;
            personId: string | null;
        };
        IdentityResultInput: {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "nominate";
            entry: {
                source: string;
                sourceKey: string;
                tournamentId: string;
                teamId: string;
                displayName: string;
                role: string;
                /** @enum {string} */
                evidence: "listed" | "organizer" | "match";
                matchIds: string[];
                metrics?: {
                    type: string;
                    label: string;
                    value: number;
                    unit: string;
                    matchId: string;
                }[];
            };
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "review";
            id: string;
            personId: string | null;
            displayName: string;
            role: string;
            teamId: string;
            matchIds: string[];
            /** @enum {string} */
            evidence: "listed" | "organizer" | "match";
            metrics: {
                type: string;
                label: string;
                value: number;
                unit: string;
                matchId: string;
            }[];
            verified: boolean;
            played: boolean;
            visible: boolean;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "reject";
            id: string;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "publish";
            id: string;
            name: string;
            avatar: string | null;
            photoApproved: boolean;
            /** @constant */
            permission: true;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "revoke";
            id: string;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "merge";
            id: string;
            primaryId: string;
            /** @constant */
            verified: true;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "separate";
            id: string;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "joinTeams";
            id: string;
            primaryId: string;
            disciplineId: string;
            /** @constant */
            verified: true;
        } | {
            requestId: string;
            expectedRevision: number;
            catalog: string;
            /** @constant */
            action: "separateTeams";
            id: string;
            disciplineId: string;
        };
        Players: {
            revision: string;
            items: {
                id: string;
                name: string;
                avatar: string | null;
                aliases: string[];
                history: {
                    tournamentId: string;
                    slug: string;
                    title: string;
                    seasonId: string;
                    disciplineId: string;
                    discipline: string;
                    dates: string | null;
                    teamId: string;
                    teamName: string;
                    name: string;
                    role: string;
                    place: number | null;
                    divisionId: string | null;
                    stage: string | null;
                    matchIds: string[];
                    /** @enum {string} */
                    evidence: "organizer" | "match";
                    metrics: {
                        type: string;
                        label: string;
                        value: number;
                        unit: string;
                        matchId: string;
                    }[];
                }[];
                revision: string;
            }[];
            nextCursor: string | null;
        };
        PlayerProfile: {
            id: string;
            name: string;
            avatar: string | null;
            aliases: string[];
            history: {
                tournamentId: string;
                slug: string;
                title: string;
                seasonId: string;
                disciplineId: string;
                discipline: string;
                dates: string | null;
                teamId: string;
                teamName: string;
                name: string;
                role: string;
                place: number | null;
                divisionId: string | null;
                stage: string | null;
                matchIds: string[];
                /** @enum {string} */
                evidence: "organizer" | "match";
                metrics: {
                    type: string;
                    label: string;
                    value: number;
                    unit: string;
                    matchId: string;
                }[];
            }[];
            revision: string;
        };
        TeamHistory: {
            id: string;
            name: string;
            aliases: string[];
            revision: string;
            history: {
                tournamentId: string;
                title: string;
                slug: string;
                disciplineId: string;
                seasonId: string;
                teamName: string;
                teamId: string;
                place: number | null;
                members: {
                    id: string;
                    name: string;
                    role: string;
                }[];
                matches: string[];
            }[];
        };
        Rankings: {
            items: {
                id: string;
                rank: number;
                count: number;
                value: number;
                change: number;
                wins: number;
                podium: number | null;
                history: {
                    tournamentId: string;
                    seasonId: string;
                    matchId: string | null;
                    place: number | null;
                    opponentId: string | null;
                    before: number;
                    after: number;
                    change: number;
                    /** @enum {string} */
                    outcome: "win" | "loss" | "draw" | "placement";
                    expected: number | null;
                }[];
                name: string;
            }[];
            revision: string;
            nextCursor: string | null;
            /** @enum {string} */
            status: "available" | "stale" | "unavailable";
            disciplineId: string;
            /** @enum {string} */
            type: "team" | "player";
            seasonId: string | null;
            snapshot: {
                id: string;
                inputRevision: string;
                /** Format: date-time */
                createdAt: string;
                publishedAt: string | null;
                disciplineId: string;
                eloVersion: string;
                pointsVersion: string | null;
            } | null;
            coverage: {
                count: number;
                included: number;
                partial: boolean;
                reasons: {
                    [key: string]: number;
                };
            } | null;
            seasons: string[];
            rules: {
                k: number;
                d: number;
                minimum: number;
                initial: number;
                precision: number;
                rounding: string;
                draws: boolean;
                points: {
                    [key: string]: number;
                } | null;
                prizePlaces: number[];
            } | null;
        };
        RankingReview: {
            disciplineId: string;
            version: number;
            inputRevision: string;
            activeId: string | null;
            inputsChanged: boolean;
            draftId: string | null;
            preview: {
                disciplineId: string;
                eloVersion: string;
                pointsVersion: string | null;
                inputRevision: string;
                tables: {
                    /** @enum {string} */
                    type: "team" | "player";
                    seasonId: string | null;
                    rows: {
                        id: string;
                        rank: number;
                        count: number;
                        value: number;
                        change: number;
                        wins: number;
                        podium: number | null;
                        history: {
                            tournamentId: string;
                            seasonId: string;
                            matchId: string | null;
                            place: number | null;
                            opponentId: string | null;
                            before: number;
                            after: number;
                            change: number;
                            /** @enum {string} */
                            outcome: "win" | "loss" | "draw" | "placement";
                            expected: number | null;
                        }[];
                    }[];
                }[];
                excluded: {
                    teamId: string | null;
                    tournamentId: string;
                    matchId: string | null;
                    reason: string;
                    /** @enum {string} */
                    type: "team" | "player";
                }[];
                coverage: {
                    team: {
                        count: number;
                        included: number;
                        partial: boolean;
                        reasons: {
                            [key: string]: number;
                        };
                    };
                    player: {
                        count: number;
                        included: number;
                        partial: boolean;
                        reasons: {
                            [key: string]: number;
                        };
                    };
                };
            };
            differences: {
                id: string;
                name: string;
                /** @enum {string} */
                type: "team" | "player";
                previous: number | null;
                current: number | null;
            }[];
            items: {
                id: string;
                inputRevision: string;
                /** Format: date-time */
                createdAt: string;
                publishedAt: string | null;
                disciplineId: string;
                eloVersion: string;
                pointsVersion: string | null;
            }[];
            revision: string;
            nextCursor: string | null;
        };
        RankingSnapshot: {
            id: string;
            inputRevision: string;
            /** Format: date-time */
            createdAt: string;
            publishedAt: string | null;
            disciplineId: string;
            eloVersion: string;
            pointsVersion: string | null;
            image: {
                disciplineId: string;
                eloVersion: string;
                pointsVersion: string | null;
                inputRevision: string;
                tables: {
                    /** @enum {string} */
                    type: "team" | "player";
                    seasonId: string | null;
                    rows: {
                        id: string;
                        rank: number;
                        count: number;
                        value: number;
                        change: number;
                        wins: number;
                        podium: number | null;
                        history: {
                            tournamentId: string;
                            seasonId: string;
                            matchId: string | null;
                            place: number | null;
                            opponentId: string | null;
                            before: number;
                            after: number;
                            change: number;
                            /** @enum {string} */
                            outcome: "win" | "loss" | "draw" | "placement";
                            expected: number | null;
                        }[];
                    }[];
                }[];
                excluded: {
                    teamId: string | null;
                    tournamentId: string;
                    matchId: string | null;
                    reason: string;
                    /** @enum {string} */
                    type: "team" | "player";
                }[];
                coverage: {
                    team: {
                        count: number;
                        included: number;
                        partial: boolean;
                        reasons: {
                            [key: string]: number;
                        };
                    };
                    player: {
                        count: number;
                        included: number;
                        partial: boolean;
                        reasons: {
                            [key: string]: number;
                        };
                    };
                };
            };
        };
        RankingResult: {
            id: string;
            revision: number;
        };
        RankingResultInput: {
            requestId: string;
            disciplineId: string;
            inputRevision: string;
            expectedRevision: number;
            /** @constant */
            action: "prepare";
        } | {
            requestId: string;
            disciplineId: string;
            inputRevision: string;
            expectedRevision: number;
            /** @constant */
            action: "publish";
            id: string;
            /** @constant */
            reviewed: true;
        } | {
            requestId: string;
            disciplineId: string;
            inputRevision: string;
            expectedRevision: number;
            /** @constant */
            action: "rollback";
            id: string;
            /** @constant */
            reviewed: true;
        };
        Achievements: {
            revision: string;
            nextCursor: string | null;
            items: {
                tournamentId: string;
                /** @enum {string} */
                subjectType: "team" | "player";
                subjectId: string;
                matchId: string | null;
                id: string;
                /** @enum {string} */
                kind: "champion" | "podium" | "mvp" | "record" | "hall";
                name: string;
                title: string;
                disciplineId: string;
                discipline: string;
                seasonId: string;
                tournament: string;
                slug: string;
                condition: string;
                source: string | null;
                /** Format: date */
                date: string;
                hallId: string | null;
                partial: boolean;
                revision: string;
            }[];
        };
        Achievement: {
            tournamentId: string;
            /** @enum {string} */
            subjectType: "team" | "player";
            subjectId: string;
            matchId: string | null;
            id: string;
            /** @enum {string} */
            kind: "champion" | "podium" | "mvp" | "record" | "hall";
            name: string;
            title: string;
            disciplineId: string;
            discipline: string;
            seasonId: string;
            tournament: string;
            slug: string;
            condition: string;
            source: string | null;
            /** Format: date */
            date: string;
            hallId: string | null;
            partial: boolean;
            revision: string;
        };
        AwardReview: {
            revision: string;
            inputRevision: string;
            kinds: ("champion" | "podium" | "mvp" | "record" | "hall")[];
            events: string[];
            hosts: string[];
            minimumSample: number;
            items: {
                id: string;
                revision: number;
                manual: {
                    tournamentId: string;
                    /** @enum {string} */
                    subjectType: "team" | "player";
                    subjectId: string;
                    matchId: string | null;
                    /** @enum {string} */
                    kind: "mvp" | "record";
                    condition: string;
                    /** Format: date */
                    date: string;
                    /** Format: uri */
                    source: string;
                    recordCode: string | null;
                } | null;
                preview: {
                    tournamentId: string;
                    /** @enum {string} */
                    subjectType: "team" | "player";
                    subjectId: string;
                    matchId: string | null;
                    id: string;
                    /** @enum {string} */
                    kind: "champion" | "podium" | "mvp" | "record" | "hall";
                    name: string;
                    title: string;
                    disciplineId: string;
                    discipline: string;
                    seasonId: string;
                    tournament: string;
                    slug: string;
                    condition: string;
                    source: string | null;
                    /** Format: date */
                    date: string;
                    hallId: string | null;
                    partial: boolean;
                    revision: string;
                } | null;
                /** @enum {string} */
                status: "visible" | "changed" | "hidden";
            }[];
            nextCursor: string | null;
        };
        AwardResult: {
            id: string;
            revision: number;
        };
        AwardResultInput: {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "publish";
            inputRevision: string;
            data: {
                tournamentId: string;
                /** @enum {string} */
                subjectType: "team" | "player";
                subjectId: string;
                matchId: string | null;
                /** @enum {string} */
                kind: "mvp" | "record";
                condition: string;
                /** Format: date */
                date: string;
                /** Format: uri */
                source: string;
                recordCode: string | null;
            };
            /** @constant */
            verified: true;
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "withdraw";
            id: string;
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "restore";
            id: string;
            inputRevision: string;
            /** @constant */
            verified: true;
        };
        FactQueue: {
            nextCursor: string | null;
            revision: string;
            items: {
                id: string;
                revision: string;
                /** @enum {string} */
                kind: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
                tournamentId: string;
                slug: string;
                tournament: string;
                disciplineId: string;
                discipline: string;
                seasonId: string;
                /** Format: date */
                date: string;
                /** Format: date */
                from: string;
                /** Format: date */
                through: string;
                headline: string;
                summary: string;
                condition: string;
                coverage: string;
                /** @enum {string} */
                status: "verified" | "partial" | "ongoing";
                teamIds: string[];
                playerIds: string[];
                mediaIds: string[];
                sources: {
                    tournamentId: string;
                    slug: string;
                    matchId: string;
                    stage: string;
                    team1: string;
                    team2: string;
                    team1Id: string;
                    team2Id: string;
                    winnerTeamId: string | null;
                    /** Format: date */
                    date: string;
                    revision: string;
                    score: [
                        number,
                        number
                    ] | null;
                    /** @enum {string} */
                    unit: "rounds" | "series" | "unknown";
                    maps: {
                        number: number;
                        rounds: [
                            number,
                            number
                        ];
                        winnerTeamId: string | null;
                    }[];
                }[];
                proof: {
                    id: string;
                    revision: string;
                }[];
                measurements: {
                    name: string;
                    value: number;
                    unit: string;
                }[];
                storyId: string | null;
                publication: ("draft" | "published" | "changed" | "withdrawn") | null;
            }[];
        };
        StoryQueue: {
            nextCursor: string | null;
            revision: string;
            items: {
                id: string;
                slug: string;
                revision: number;
                draft: number;
                released: number | null;
                publishedAt: string | null;
                /** @enum {string} */
                status: "draft" | "published" | "changed" | "withdrawn";
                needsReview: boolean;
                draftChanged: boolean;
                /** Format: date-time */
                updatedAt: string;
                content: {
                    title: string;
                    lead: string;
                    body: string;
                    facts: {
                        id: string;
                        revision: string;
                    }[];
                    teamIds: string[];
                    playerIds: string[];
                    mediaIds: string[];
                };
                issues: string[];
                history: {
                    revision: number;
                    /** Format: date-time */
                    createdAt: string;
                    content: {
                        title: string;
                        lead: string;
                        body: string;
                        facts: {
                            id: string;
                            revision: string;
                        }[];
                        teamIds: string[];
                        playerIds: string[];
                        mediaIds: string[];
                    };
                }[];
            }[];
            canPublish: boolean;
            author: string | null;
            approval: string | null;
        };
        StoryResult: {
            id: string;
            revision: number;
        };
        StoryResultInput: {
            expectedRevision: number;
            requestId: string;
            /** @constant */
            action: "save";
            id: string | null;
            slug: string;
            content: {
                title: string;
                lead: string;
                body: string;
                facts: {
                    id: string;
                    revision: string;
                }[];
                teamIds: string[];
                playerIds: string[];
                mediaIds: string[];
            };
        } | {
            expectedRevision: number;
            requestId: string;
            /** @constant */
            action: "publish";
            id: string;
            /** @constant */
            verified: true;
            /** @constant */
            rights: true;
            /** @constant */
            phone: true;
            /** @constant */
            desktop: true;
        } | {
            expectedRevision: number;
            requestId: string;
            /** @constant */
            action: "withdraw";
            id: string;
        };
        Stories: {
            nextCursor: string | null;
            revision: string;
            items: {
                title: string;
                lead: string;
                body: string;
                id: string;
                slug: string;
                author: string;
                /** Format: date-time */
                publishedAt: string;
                disciplineId: string;
                discipline: string;
                seasonId: string;
                tournamentId: string;
                tournament: string;
                revision: string;
                facts: {
                    id: string;
                    revision: string;
                    /** @enum {string} */
                    kind: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
                    tournamentId: string;
                    slug: string;
                    tournament: string;
                    disciplineId: string;
                    discipline: string;
                    seasonId: string;
                    /** Format: date */
                    date: string;
                    /** Format: date */
                    from: string;
                    /** Format: date */
                    through: string;
                    headline: string;
                    summary: string;
                    condition: string;
                    coverage: string;
                    /** @enum {string} */
                    status: "verified" | "partial" | "ongoing";
                    teamIds: string[];
                    playerIds: string[];
                    mediaIds: string[];
                    sources: {
                        tournamentId: string;
                        slug: string;
                        matchId: string;
                        stage: string;
                        team1: string;
                        team2: string;
                        team1Id: string;
                        team2Id: string;
                        winnerTeamId: string | null;
                        /** Format: date */
                        date: string;
                        revision: string;
                        score: [
                            number,
                            number
                        ] | null;
                        /** @enum {string} */
                        unit: "rounds" | "series" | "unknown";
                        maps: {
                            number: number;
                            rounds: [
                                number,
                                number
                            ];
                            winnerTeamId: string | null;
                        }[];
                    }[];
                    proof: {
                        id: string;
                        revision: string;
                    }[];
                    measurements: {
                        name: string;
                        value: number;
                        unit: string;
                    }[];
                }[];
                teams: {
                    id: string;
                    name: string;
                }[];
                players: {
                    id: string;
                    name: string;
                }[];
                media: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
        Story: {
            title: string;
            lead: string;
            body: string;
            id: string;
            slug: string;
            author: string;
            /** Format: date-time */
            publishedAt: string;
            disciplineId: string;
            discipline: string;
            seasonId: string;
            tournamentId: string;
            tournament: string;
            revision: string;
            facts: {
                id: string;
                revision: string;
                /** @enum {string} */
                kind: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
                tournamentId: string;
                slug: string;
                tournament: string;
                disciplineId: string;
                discipline: string;
                seasonId: string;
                /** Format: date */
                date: string;
                /** Format: date */
                from: string;
                /** Format: date */
                through: string;
                headline: string;
                summary: string;
                condition: string;
                coverage: string;
                /** @enum {string} */
                status: "verified" | "partial" | "ongoing";
                teamIds: string[];
                playerIds: string[];
                mediaIds: string[];
                sources: {
                    tournamentId: string;
                    slug: string;
                    matchId: string;
                    stage: string;
                    team1: string;
                    team2: string;
                    team1Id: string;
                    team2Id: string;
                    winnerTeamId: string | null;
                    /** Format: date */
                    date: string;
                    revision: string;
                    score: [
                        number,
                        number
                    ] | null;
                    /** @enum {string} */
                    unit: "rounds" | "series" | "unknown";
                    maps: {
                        number: number;
                        rounds: [
                            number,
                            number
                        ];
                        winnerTeamId: string | null;
                    }[];
                }[];
                proof: {
                    id: string;
                    revision: string;
                }[];
                measurements: {
                    name: string;
                    value: number;
                    unit: string;
                }[];
            }[];
            teams: {
                id: string;
                name: string;
            }[];
            players: {
                id: string;
                name: string;
            }[];
            media: {
                id: string;
                name: string;
            }[];
        };
        DraftBudget: {
            available: boolean;
            reason: string | null;
            model: string | null;
            provider: string | null;
            remaining: number | null;
            reserved: number | null;
            paid: number | null;
            limit: number | null;
            maxRequest: number | null;
            units: {
                period: string;
                currency: string;
                unitsPerCurrency: number;
            } | null;
            permitted: ("revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment")[];
        };
        Generation: {
            requestId: string;
            /** @enum {string} */
            kind: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
            facts: {
                id: string;
                revision: string;
            }[];
            editionId: string | null;
            expectedRevision: number;
            /** @enum {string} */
            status: "pending" | "completed" | "invalid" | "stale" | "uncertain" | "settled" | "expired";
            /** Format: date-time */
            startedAt: string;
            finishedAt: string | null;
            units: {
                period: string;
                currency: string;
                unitsPerCurrency: number;
            };
            model: string;
            promptVersion: string;
            maximum: number;
            held: number;
            paid: number | null;
            draft: {
                title: string;
                lead: string;
                body: string;
                factIds: string[];
                warnings: string[];
            } | null;
            issues: string[];
        };
        GenerationInput: {
            requestId: string;
            /** @enum {string} */
            kind: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
            facts: {
                id: string;
                revision: string;
            }[];
            editionId: string | null;
            expectedRevision: number;
        };
        GenerationStatus: {
            requestId: string;
            /** @enum {string} */
            kind: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
            facts: {
                id: string;
                revision: string;
            }[];
            editionId: string | null;
            expectedRevision: number;
            /** @enum {string} */
            status: "pending" | "completed" | "invalid" | "stale" | "uncertain" | "settled" | "expired";
            /** Format: date-time */
            startedAt: string;
            finishedAt: string | null;
            units: {
                period: string;
                currency: string;
                unitsPerCurrency: number;
            };
            model: string;
            promptVersion: string;
            maximum: number;
            held: number;
            paid: number | null;
            draft: {
                title: string;
                lead: string;
                body: string;
                factIds: string[];
                warnings: string[];
            } | null;
            issues: string[];
        };
        MediaReview: {
            nextCursor: string | null;
            revision: string;
            available: boolean;
            hosts: string[];
            creditHosts: string[];
            events: string[];
            maxTime: number;
            catalog: {
                tournamentId: string;
                matchId: string;
                maps: string[];
            }[];
            legacyVersion: number | null;
            keys: {
                id: string;
                tournamentId: string;
                matchId: string;
                mapKey: string;
                current: boolean;
            }[];
            collisions: string[];
            unconfirmed: string[];
            items: {
                id: string;
                revision: number;
                /** @enum {string} */
                status: "draft" | "published" | "changed" | "withdrawn";
                changed: boolean;
                preview: {
                    id: string;
                    revision: string;
                    title: string;
                    credit: string | null;
                    /** @enum {string} */
                    kind: "recording" | "fragment" | "clip";
                    legacy: boolean;
                    featured: boolean;
                    tournamentId: string;
                    matchId: string;
                    mapKey: string | null;
                    parentId: string | null;
                    durationSeconds: number | null;
                    startSeconds: number | null;
                    endSeconds: number | null;
                    platform: string;
                    /** Format: uri */
                    url: string;
                    /** Format: uri */
                    href: string;
                    tournament: string;
                    slug: string;
                    disciplineId: string;
                    discipline: string;
                    seasonId: string;
                    date: string | null;
                    stage: string;
                    team1: string | null;
                    team2: string | null;
                    teams: {
                        id: string;
                        name: string;
                    }[];
                    players: {
                        id: string;
                        name: string;
                    }[];
                    casters: {
                        name: string;
                        source: string | null;
                    }[];
                } | null;
                content: {
                    title: string;
                    credit: string | null;
                    teamIds: string[];
                    playerIds: string[];
                    casters: {
                        name: string;
                        source: string | null;
                    }[];
                    featured: boolean;
                    tournamentId: string;
                    matchId: string;
                    /** @constant */
                    kind: "existing";
                    legacy: {
                        id: string;
                        revision: string;
                    };
                } | {
                    title: string;
                    credit: string | null;
                    teamIds: string[];
                    playerIds: string[];
                    casters: {
                        name: string;
                        source: string | null;
                    }[];
                    featured: boolean;
                    tournamentId: string;
                    matchId: string;
                    mapKey: string | null;
                    /** @constant */
                    kind: "recording";
                    /** Format: uri */
                    url: string;
                    durationSeconds: number | null;
                } | {
                    title: string;
                    credit: string | null;
                    teamIds: string[];
                    playerIds: string[];
                    casters: {
                        name: string;
                        source: string | null;
                    }[];
                    featured: boolean;
                    tournamentId: string;
                    matchId: string;
                    mapKey: string | null;
                    /** @constant */
                    kind: "clip";
                    /** Format: uri */
                    url: string;
                    durationSeconds: number | null;
                } | {
                    title: string;
                    credit: string | null;
                    teamIds: string[];
                    playerIds: string[];
                    casters: {
                        name: string;
                        source: string | null;
                    }[];
                    featured: boolean;
                    tournamentId: string;
                    matchId: string;
                    mapKey: string | null;
                    /** @constant */
                    kind: "fragment";
                    parentId: string;
                    startSeconds: number;
                    endSeconds: number | null;
                };
                legacyRevision: string | null;
                live: boolean;
                review: boolean;
                issue: string | null;
            }[];
        };
        MediaResult: {
            id: string;
            revision: number;
            withdrawal: ("pending" | "confirmed") | null;
        };
        MediaResultInput: {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "save";
            id: string | null;
            content: {
                title: string;
                credit: string | null;
                teamIds: string[];
                playerIds: string[];
                casters: {
                    name: string;
                    source: string | null;
                }[];
                featured: boolean;
                tournamentId: string;
                matchId: string;
                /** @constant */
                kind: "existing";
                legacy: {
                    id: string;
                    revision: string;
                };
            } | {
                title: string;
                credit: string | null;
                teamIds: string[];
                playerIds: string[];
                casters: {
                    name: string;
                    source: string | null;
                }[];
                featured: boolean;
                tournamentId: string;
                matchId: string;
                mapKey: string | null;
                /** @constant */
                kind: "recording";
                /** Format: uri */
                url: string;
                durationSeconds: number | null;
            } | {
                title: string;
                credit: string | null;
                teamIds: string[];
                playerIds: string[];
                casters: {
                    name: string;
                    source: string | null;
                }[];
                featured: boolean;
                tournamentId: string;
                matchId: string;
                mapKey: string | null;
                /** @constant */
                kind: "clip";
                /** Format: uri */
                url: string;
                durationSeconds: number | null;
            } | {
                title: string;
                credit: string | null;
                teamIds: string[];
                playerIds: string[];
                casters: {
                    name: string;
                    source: string | null;
                }[];
                featured: boolean;
                tournamentId: string;
                matchId: string;
                mapKey: string | null;
                /** @constant */
                kind: "fragment";
                parentId: string;
                startSeconds: number;
                endSeconds: number | null;
            };
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "publish";
            id: string;
            /** @constant */
            verified: true;
            /** @constant */
            rights: true;
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "withdraw";
            id: string;
            reason: string;
            legacyVersion: number | null;
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "recheck";
            id: string;
            legacyVersion: number;
        };
        VideoLibrary: {
            nextCursor: string | null;
            revision: string;
            items: {
                id: string;
                revision: string;
                title: string;
                credit: string | null;
                /** @enum {string} */
                kind: "recording" | "fragment" | "clip";
                legacy: boolean;
                featured: boolean;
                tournamentId: string;
                matchId: string;
                mapKey: string | null;
                parentId: string | null;
                durationSeconds: number | null;
                startSeconds: number | null;
                endSeconds: number | null;
                platform: string;
                /** Format: uri */
                url: string;
                /** Format: uri */
                href: string;
                tournament: string;
                slug: string;
                disciplineId: string;
                discipline: string;
                seasonId: string;
                date: string | null;
                stage: string;
                team1: string | null;
                team2: string | null;
                teams: {
                    id: string;
                    name: string;
                }[];
                players: {
                    id: string;
                    name: string;
                }[];
                casters: {
                    name: string;
                    source: string | null;
                }[];
            }[];
            partial: boolean;
        };
        Video: {
            id: string;
            revision: string;
            title: string;
            credit: string | null;
            /** @enum {string} */
            kind: "recording" | "fragment" | "clip";
            legacy: boolean;
            featured: boolean;
            tournamentId: string;
            matchId: string;
            mapKey: string | null;
            parentId: string | null;
            durationSeconds: number | null;
            startSeconds: number | null;
            endSeconds: number | null;
            platform: string;
            /** Format: uri */
            url: string;
            /** Format: uri */
            href: string;
            tournament: string;
            slug: string;
            disciplineId: string;
            discipline: string;
            seasonId: string;
            date: string | null;
            stage: string;
            team1: string | null;
            team2: string | null;
            teams: {
                id: string;
                name: string;
            }[];
            players: {
                id: string;
                name: string;
            }[];
            casters: {
                name: string;
                source: string | null;
            }[];
        };
        HallReview: {
            nextCursor: string | null;
            revision: string;
            order: string;
            allowedHosts: string[];
            events: string[];
            images: string[];
            author: string | null;
            canPublish: boolean;
            items: {
                id: string;
                revision: number;
                position: number;
                /** @enum {string} */
                status: "draft" | "published" | "changed" | "withdrawn";
                changed: boolean;
                issue: string | null;
                live: boolean;
                content: {
                    /** @enum {string} */
                    kind: "champion" | "match" | "comeback" | "record" | "quote" | "meme" | "story";
                    title: string;
                    story: string;
                    tournamentId: string;
                    matchId: string | null;
                    /** Format: uri */
                    source: string;
                    /** Format: date */
                    date: string;
                    seasonId: string;
                    disciplineId: string;
                    cover: {
                        image: string;
                        alt: string;
                    } | null;
                    record: {
                        achievement: string;
                        /** Format: date */
                        from: string;
                        /** Format: date */
                        through: string;
                        unit: string;
                        value: number;
                        method: string;
                    } | null;
                    voice: {
                        name: string;
                        words: string;
                        time: number;
                        mediaId: string;
                    } | null;
                    teamIds: string[];
                    playerIds: string[];
                    mediaIds: string[];
                    storyIds: string[];
                    factIds: string[];
                };
                preview: {
                    /** @enum {string} */
                    kind: "champion" | "match" | "comeback" | "record" | "quote" | "meme" | "story";
                    title: string;
                    story: string;
                    tournamentId: string;
                    matchId: string | null;
                    /** Format: uri */
                    source: string;
                    /** Format: date */
                    date: string;
                    seasonId: string;
                    disciplineId: string;
                    cover: {
                        image: string;
                        alt: string;
                    } | null;
                    record: {
                        achievement: string;
                        /** Format: date */
                        from: string;
                        /** Format: date */
                        through: string;
                        unit: string;
                        value: number;
                        method: string;
                    } | null;
                    voice: {
                        name: string;
                        words: string;
                        time: number;
                        mediaId: string;
                    } | null;
                    id: string;
                    revision: string;
                    position: number;
                    author: string;
                    tournament: string;
                    slug: string;
                    discipline: string;
                    season: string;
                    publishedAt: string | null;
                    game: {
                        id: string;
                        stage: string;
                        team1: string;
                        team2: string;
                        /** @enum {string} */
                        unit: "series" | "rounds" | "unknown";
                        score: [
                            number,
                            number
                        ];
                        progression: {
                            number: number;
                            winner: string;
                            score: [
                                number,
                                number
                            ];
                        }[];
                    } | null;
                    teams: {
                        id: string;
                        name: string;
                    }[];
                    players: {
                        id: string;
                        name: string;
                        role: string;
                        teamId: string;
                    }[];
                    media: {
                        id: string;
                        name: string;
                    }[];
                    publications: {
                        id: string;
                        name: string;
                        slug: string;
                    }[];
                    facts: {
                        id: string;
                        name: string;
                    }[];
                    voiceHref: string | null;
                    partial: boolean;
                } | null;
            }[];
        };
        HallResult: {
            id: string;
            revision: number;
        };
        HallResultInput: {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "save";
            id: string | null;
            content: {
                /** @enum {string} */
                kind: "champion" | "match" | "comeback" | "record" | "quote" | "meme" | "story";
                title: string;
                story: string;
                tournamentId: string;
                matchId: string | null;
                /** Format: uri */
                source: string;
                /** Format: date */
                date: string;
                seasonId: string;
                disciplineId: string;
                cover: {
                    image: string;
                    alt: string;
                } | null;
                record: {
                    achievement: string;
                    /** Format: date */
                    from: string;
                    /** Format: date */
                    through: string;
                    unit: string;
                    value: number;
                    method: string;
                } | null;
                voice: {
                    name: string;
                    words: string;
                    time: number;
                    mediaId: string;
                } | null;
                teamIds: string[];
                playerIds: string[];
                mediaIds: string[];
                storyIds: string[];
                factIds: string[];
            };
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "publish";
            id: string;
            /** @constant */
            verified: true;
            /** @constant */
            rights: true;
            lineupVerified: boolean;
            quoteVerified: boolean;
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "withdraw";
            id: string;
        } | {
            requestId: string;
            expectedRevision: number;
            /** @constant */
            action: "move";
            id: string;
            order: string;
            position: number;
        };
        Hall: {
            nextCursor: string | null;
            revision: string;
            items: {
                /** @enum {string} */
                kind: "champion" | "match" | "comeback" | "record" | "quote" | "meme" | "story";
                title: string;
                story: string;
                tournamentId: string;
                matchId: string | null;
                /** Format: uri */
                source: string;
                /** Format: date */
                date: string;
                seasonId: string;
                disciplineId: string;
                cover: {
                    image: string;
                    alt: string;
                } | null;
                record: {
                    achievement: string;
                    /** Format: date */
                    from: string;
                    /** Format: date */
                    through: string;
                    unit: string;
                    value: number;
                    method: string;
                } | null;
                voice: {
                    name: string;
                    words: string;
                    time: number;
                    mediaId: string;
                } | null;
                id: string;
                revision: string;
                position: number;
                author: string;
                tournament: string;
                slug: string;
                discipline: string;
                season: string;
                publishedAt: string | null;
                game: {
                    id: string;
                    stage: string;
                    team1: string;
                    team2: string;
                    /** @enum {string} */
                    unit: "series" | "rounds" | "unknown";
                    score: [
                        number,
                        number
                    ];
                    progression: {
                        number: number;
                        winner: string;
                        score: [
                            number,
                            number
                        ];
                    }[];
                } | null;
                teams: {
                    id: string;
                    name: string;
                }[];
                players: {
                    id: string;
                    name: string;
                    role: string;
                    teamId: string;
                }[];
                media: {
                    id: string;
                    name: string;
                }[];
                publications: {
                    id: string;
                    name: string;
                    slug: string;
                }[];
                facts: {
                    id: string;
                    name: string;
                }[];
                voiceHref: string | null;
                partial: boolean;
            }[];
        };
        Exhibit: {
            /** @enum {string} */
            kind: "champion" | "match" | "comeback" | "record" | "quote" | "meme" | "story";
            title: string;
            story: string;
            tournamentId: string;
            matchId: string | null;
            /** Format: uri */
            source: string;
            /** Format: date */
            date: string;
            seasonId: string;
            disciplineId: string;
            cover: {
                image: string;
                alt: string;
            } | null;
            record: {
                achievement: string;
                /** Format: date */
                from: string;
                /** Format: date */
                through: string;
                unit: string;
                value: number;
                method: string;
            } | null;
            voice: {
                name: string;
                words: string;
                time: number;
                mediaId: string;
            } | null;
            id: string;
            revision: string;
            position: number;
            author: string;
            tournament: string;
            slug: string;
            discipline: string;
            season: string;
            publishedAt: string | null;
            game: {
                id: string;
                stage: string;
                team1: string;
                team2: string;
                /** @enum {string} */
                unit: "series" | "rounds" | "unknown";
                score: [
                    number,
                    number
                ];
                progression: {
                    number: number;
                    winner: string;
                    score: [
                        number,
                        number
                    ];
                }[];
            } | null;
            teams: {
                id: string;
                name: string;
            }[];
            players: {
                id: string;
                name: string;
                role: string;
                teamId: string;
            }[];
            media: {
                id: string;
                name: string;
            }[];
            publications: {
                id: string;
                name: string;
                slug: string;
            }[];
            facts: {
                id: string;
                name: string;
            }[];
            voiceHref: string | null;
            partial: boolean;
        };
        Quote: {
            /** @constant */
            status: "unavailable";
        } | {
            /** @constant */
            status: "individual";
        } | {
            /** @constant */
            status: "amount";
            version: string;
            /** @constant */
            currency: "RUB";
            terms: string;
            /** @constant */
            preliminary: true;
            /** Format: date-time */
            validUntil: string;
            amount: string;
        } | {
            /** @constant */
            status: "range";
            version: string;
            /** @constant */
            currency: "RUB";
            terms: string;
            /** @constant */
            preliminary: true;
            /** Format: date-time */
            validUntil: string;
            lower: string;
            upper: string;
        };
        QuoteInput: {
            /** @enum {string} */
            game: "cs2-5" | "cs2-2" | "dota2-5" | "dota2-mid" | "tanks-3" | "fc" | "fc-xbox" | "nhl-ps" | "nhl-xbox" | "mk1-ps" | "mk1-xbox" | "sc2" | "tekken";
            count: number;
            /** @enum {string} */
            mode: "online" | "playoffs" | "onsite";
            /** @enum {string} */
            broadcast: "none" | "stream" | "studio";
            version: string;
        };
        Capabilities: {
            version: string;
            available: string[];
            blocked: {
                section: string;
                reason: string;
            }[];
            pageSize: number;
            draftBytes: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    catalog: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "schemaVersion": 1,
                     *       "catalogRevision": 1,
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                     *       "sequence": 1,
                     *       "generatedAt": "2026-12-12T09:00:00.000Z",
                     *       "freshness": "current",
                     *       "selection": {
                     *         "registration": [
                     *           "pilot"
                     *         ],
                     *         "playing": [],
                     *         "upcoming": [],
                     *         "completed": [],
                     *         "recent": [],
                     *         "refreshMs": null,
                     *         "automatic": false,
                     *         "live": [],
                     *         "nextChange": null
                     *       },
                     *       "events": [
                     *         {
                     *           "tournamentId": "pilot",
                     *           "slug": "pilot",
                     *           "aliases": [],
                     *           "disciplineId": "dota2",
                     *           "discipline": "Dota 2",
                     *           "seasonId": "test-season",
                     *           "season": "Стенд",
                     *           "title": "Тестовый турнир",
                     *           "summary": null,
                     *           "catalogOnly": true,
                     *           "status": "registration_open",
                     *           "statusLabel": "Регистрация открыта",
                     *           "dates": {
                     *             "start": "2026-12-14",
                     *             "end": "2026-12-25",
                     *             "display": "14–25 декабря 2026"
                     *           },
                     *           "format": null,
                     *           "prize": null,
                     *           "participation": null,
                     *           "registration": {
                     *             "status": "open",
                     *             "url": "https://forms.yandex.ru/u/synthetic-demo/",
                     *             "closesAt": null
                     *           },
                     *           "capabilities": {
                     *             "matches": true,
                     *             "media": false,
                     *             "lfg": null,
                     *             "reason": null
                     *           },
                     *           "participants": [
                     *             {
                     *               "teamId": "alpha",
                     *               "displayName": "Команда А",
                     *               "status": null,
                     *               "logo": null
                     *             },
                     *             {
                     *               "teamId": "beta",
                     *               "displayName": "Команда Б",
                     *               "status": null,
                     *               "logo": null
                     *             }
                     *           ],
                     *           "stages": [
                     *             {
                     *               "id": "group",
                     *               "title": "Группа",
                     *               "type": "match_schedule",
                     *               "notice": null,
                     *               "rounds": null,
                     *               "groups": null
                     *             }
                     *           ],
                     *           "results": null,
                     *           "logos": [],
                     *           "matchCount": 1,
                     *           "sourceRevision": null,
                     *           "freshness": "current"
                     *         }
                     *       ],
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["Catalog"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    eventMatches: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                date?: string;
                discipline?: string;
                status?: "scheduled" | "live" | "completed" | "walkover" | "bye" | "postponed" | "cancelled" | "unknown";
                team?: string;
                tournamentId?: string;
            };
            header?: never;
            path: {
                tournamentId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "schemaVersion": 1,
                     *       "catalogRevision": 1,
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                     *       "sequence": 1,
                     *       "generatedAt": "2026-12-12T09:00:00.000Z",
                     *       "freshness": "current",
                     *       "matches": [
                     *         {
                     *           "tournamentId": "pilot",
                     *           "matchId": "upper-1",
                     *           "revision": "fef2a533a9b1d0ecfe3d1cefbd63bbcddc66817e669c770b1a7ff602b59f079e",
                     *           "disciplineId": "dota2",
                     *           "seasonId": "test-season",
                     *           "tournamentSlug": "pilot",
                     *           "tournamentTitle": "Тестовый турнир",
                     *           "stageId": "group",
                     *           "stageTitle": "Группа",
                     *           "roundId": "group",
                     *           "roundTitle": "Группа",
                     *           "index": 0,
                     *           "team1": "Команда А",
                     *           "team2": "Команда Б",
                     *           "team1Id": "alpha",
                     *           "team2Id": "beta",
                     *           "status": "scheduled",
                     *           "bestOf": "BO3",
                     *           "date": "2026-12-14",
                     *           "dateDisplay": null,
                     *           "time": "20:30",
                     *           "scheduledAt": "2026-12-14T20:30:00+03:00",
                     *           "resultConfirmed": false,
                     *           "score": null,
                     *           "sourceScore": null,
                     *           "series": null,
                     *           "winnerSide": null,
                     *           "scoreKind": "unknown",
                     *           "displayRoundScore": false,
                     *           "winnerTeamId": null,
                     *           "technical": false,
                     *           "outcome": "unknown",
                     *           "maps": [],
                     *           "mapLinks": [],
                     *           "map": null,
                     *           "mapId": null,
                     *           "technicalMapNumbers": [],
                     *           "faceitUrl": null,
                     *           "replayUrl": null,
                     *           "broadcast": {
                     *             "links": [
                     *               {
                     *                 "platform": "twitch",
                     *                 "label": "Twitch",
                     *                 "href": "https://example.org/twitch"
                     *               },
                     *               {
                     *                 "platform": "vk",
                     *                 "label": "VK",
                     *                 "href": "https://example.org/vk"
                     *               }
                     *             ],
                     *             "live": false
                     *           },
                     *           "casters": []
                     *         }
                     *       ],
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["Matches"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    matches: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                date?: string;
                discipline?: string;
                status?: "scheduled" | "live" | "completed" | "walkover" | "bye" | "postponed" | "cancelled" | "unknown";
                team?: string;
                tournamentId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "schemaVersion": 1,
                     *       "catalogRevision": 1,
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                     *       "sequence": 1,
                     *       "generatedAt": "2026-12-12T09:00:00.000Z",
                     *       "freshness": "current",
                     *       "matches": [
                     *         {
                     *           "tournamentId": "pilot",
                     *           "matchId": "upper-1",
                     *           "revision": "fef2a533a9b1d0ecfe3d1cefbd63bbcddc66817e669c770b1a7ff602b59f079e",
                     *           "disciplineId": "dota2",
                     *           "seasonId": "test-season",
                     *           "tournamentSlug": "pilot",
                     *           "tournamentTitle": "Тестовый турнир",
                     *           "stageId": "group",
                     *           "stageTitle": "Группа",
                     *           "roundId": "group",
                     *           "roundTitle": "Группа",
                     *           "index": 0,
                     *           "team1": "Команда А",
                     *           "team2": "Команда Б",
                     *           "team1Id": "alpha",
                     *           "team2Id": "beta",
                     *           "status": "scheduled",
                     *           "bestOf": "BO3",
                     *           "date": "2026-12-14",
                     *           "dateDisplay": null,
                     *           "time": "20:30",
                     *           "scheduledAt": "2026-12-14T20:30:00+03:00",
                     *           "resultConfirmed": false,
                     *           "score": null,
                     *           "sourceScore": null,
                     *           "series": null,
                     *           "winnerSide": null,
                     *           "scoreKind": "unknown",
                     *           "displayRoundScore": false,
                     *           "winnerTeamId": null,
                     *           "technical": false,
                     *           "outcome": "unknown",
                     *           "maps": [],
                     *           "mapLinks": [],
                     *           "map": null,
                     *           "mapId": null,
                     *           "technicalMapNumbers": [],
                     *           "faceitUrl": null,
                     *           "replayUrl": null,
                     *           "broadcast": {
                     *             "links": [
                     *               {
                     *                 "platform": "twitch",
                     *                 "label": "Twitch",
                     *                 "href": "https://example.org/twitch"
                     *               },
                     *               {
                     *                 "platform": "vk",
                     *                 "label": "VK",
                     *                 "href": "https://example.org/vk"
                     *               }
                     *             ],
                     *             "live": false
                     *           },
                     *           "casters": []
                     *         }
                     *       ],
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["Matches"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    match: {
        parameters: {
            query?: {
                revision?: string;
            };
            header?: never;
            path: {
                tournamentId: string;
                matchId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "schemaVersion": 1,
                     *       "catalogRevision": 1,
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                     *       "sequence": 1,
                     *       "generatedAt": "2026-12-12T09:00:00.000Z",
                     *       "freshness": "current",
                     *       "match": {
                     *         "tournamentId": "pilot",
                     *         "matchId": "upper-1",
                     *         "revision": "fef2a533a9b1d0ecfe3d1cefbd63bbcddc66817e669c770b1a7ff602b59f079e",
                     *         "disciplineId": "dota2",
                     *         "seasonId": "test-season",
                     *         "tournamentSlug": "pilot",
                     *         "tournamentTitle": "Тестовый турнир",
                     *         "stageId": "group",
                     *         "stageTitle": "Группа",
                     *         "roundId": "group",
                     *         "roundTitle": "Группа",
                     *         "index": 0,
                     *         "team1": "Команда А",
                     *         "team2": "Команда Б",
                     *         "team1Id": "alpha",
                     *         "team2Id": "beta",
                     *         "status": "scheduled",
                     *         "bestOf": "BO3",
                     *         "date": "2026-12-14",
                     *         "dateDisplay": null,
                     *         "time": "20:30",
                     *         "scheduledAt": "2026-12-14T20:30:00+03:00",
                     *         "resultConfirmed": false,
                     *         "score": null,
                     *         "sourceScore": null,
                     *         "series": null,
                     *         "winnerSide": null,
                     *         "scoreKind": "unknown",
                     *         "displayRoundScore": false,
                     *         "winnerTeamId": null,
                     *         "technical": false,
                     *         "outcome": "unknown",
                     *         "maps": [],
                     *         "mapLinks": [],
                     *         "map": null,
                     *         "mapId": null,
                     *         "technicalMapNumbers": [],
                     *         "faceitUrl": null,
                     *         "replayUrl": null,
                     *         "broadcast": {
                     *           "links": [
                     *             {
                     *               "platform": "twitch",
                     *               "label": "Twitch",
                     *               "href": "https://example.org/twitch"
                     *             },
                     *             {
                     *               "platform": "vk",
                     *               "label": "VK",
                     *               "href": "https://example.org/vk"
                     *             }
                     *           ],
                     *           "live": false
                     *         },
                     *         "casters": []
                     *       }
                     *     }
                     */
                    "application/json": components["schemas"]["Detail"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    organizerMatches: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizerTable"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                    };
                };
            };
        };
    };
    applyForTeam: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                 *       "tournamentId": "pilot",
                 *       "kind": "player",
                 *       "nick": "Учебный пример",
                 *       "termsRevision": "test-v1",
                 *       "termsAccepted": true,
                 *       "consent": true,
                 *       "role": "Поддержка",
                 *       "availability": "После 17 часов",
                 *       "contact": {
                 *         "type": "email",
                 *         "value": "demo@example.org"
                 *       }
                 *     }
                 */
                "application/json": components["schemas"]["RequestReceiptInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "receipt": "cccccccccccccccccccccccccccccccc"
                     *     }
                     */
                    "application/json": components["schemas"]["RequestReceipt"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    requestQueue: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                tournamentId?: string;
                kind?: "player" | "captain";
                status?: "waiting" | "proposed" | "matched" | "full" | "withdrawn";
                vacancies?: "yes" | "no";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "items": [
                     *         {
                     *           "id": "cccccccccccccccccccccccccccccccc",
                     *           "tournamentId": "pilot",
                     *           "kind": "player",
                     *           "nick": "Учебный пример",
                     *           "createdAt": "2026-12-12T09:00:00Z",
                     *           "team": null,
                     *           "availability": "После 17 часов",
                     *           "role": "Поддержка",
                     *           "places": null,
                     *           "remaining": null,
                     *           "status": "waiting",
                     *           "revision": 1
                     *         }
                     *       ],
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["RequestQueue"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    requestDetail: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "tournamentId": "pilot",
                     *       "kind": "player",
                     *       "nick": "Учебный пример",
                     *       "createdAt": "2026-12-12T09:00:00Z",
                     *       "team": null,
                     *       "availability": "После 17 часов",
                     *       "role": "Поддержка",
                     *       "places": null,
                     *       "remaining": null,
                     *       "status": "waiting",
                     *       "revision": 1,
                     *       "termsRevision": "test-v1",
                     *       "contact": {
                     *         "type": "email",
                     *         "value": "demo@example.org"
                     *       },
                     *       "pairs": [],
                     *       "canMatch": true
                     *     }
                     */
                    "application/json": components["schemas"]["RequestDetail"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    requestAction: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "ffffffffffffffffffffffffffffffff",
                 *       "action": "withdraw",
                 *       "verified": true,
                 *       "expectedRevision": 1,
                 *       "related": []
                 *     }
                 */
                "application/json": components["schemas"]["PairResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": 2,
                     *       "remaining": null,
                     *       "changed": [
                     *         {
                     *           "id": "cccccccccccccccccccccccccccccccc",
                     *           "revision": 2
                     *         }
                     *       ]
                     *     }
                     */
                    "application/json": components["schemas"]["PairResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    identities: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                tournamentId?: string;
                status?: "pending" | "accepted" | "rejected";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *       "catalog": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "version": 0,
                     *       "items": [],
                     *       "people": [],
                     *       "teams": [],
                     *       "sources": [
                     *         "test-report"
                     *       ],
                     *       "appearanceSources": [
                     *         "test-report"
                     *       ],
                     *       "metricKinds": [],
                     *       "avatars": false,
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["IdentityQueue"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    identityAction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "11111111111111111111111111111111",
                 *       "action": "revoke",
                 *       "id": "cccccccccccccccccccccccccccccccc",
                 *       "expectedRevision": 1,
                 *       "catalog": "0000000000000000000000000000000000000000000000000000000000000000"
                 *     }
                 */
                "application/json": components["schemas"]["IdentityResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": 2,
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "personId": "cccccccccccccccccccccccccccccccc"
                     *     }
                     */
                    "application/json": components["schemas"]["IdentityResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    players: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                season?: string;
                tournamentId?: string;
                teamId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
                     *       "items": [],
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["Players"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    playerProfile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "name": "Демо",
                     *       "avatar": null,
                     *       "aliases": [],
                     *       "history": [
                     *         {
                     *           "tournamentId": "pilot",
                     *           "slug": "pilot",
                     *           "title": "Пример",
                     *           "disciplineId": "dota2",
                     *           "discipline": "Dota 2",
                     *           "seasonId": "test-season",
                     *           "teamId": "alpha",
                     *           "teamName": "А",
                     *           "dates": null,
                     *           "name": "Демо",
                     *           "role": "Ведущий",
                     *           "place": null,
                     *           "divisionId": null,
                     *           "stage": null,
                     *           "matchIds": [],
                     *           "metrics": [],
                     *           "evidence": "organizer"
                     *         }
                     *       ],
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
                     *     }
                     */
                    "application/json": components["schemas"]["PlayerProfile"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    teamHistory: {
        parameters: {
            query?: {
                discipline?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "alpha",
                     *       "name": "А",
                     *       "aliases": [],
                     *       "history": [],
                     *       "revision": "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd"
                     *     }
                     */
                    "application/json": components["schemas"]["TeamHistory"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    rankings: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                type?: "team" | "player";
                season?: string;
                subject?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "disciplineId": "dota2",
                     *       "type": "team",
                     *       "seasonId": null,
                     *       "status": "unavailable",
                     *       "snapshot": null,
                     *       "coverage": null,
                     *       "seasons": [],
                     *       "rules": null,
                     *       "items": [],
                     *       "nextCursor": null,
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
                     *     }
                     */
                    "application/json": components["schemas"]["Rankings"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    rankingReview: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RankingReview"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    rankingSnapshot: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RankingSnapshot"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    rankingAction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "22222222222222222222222222222222",
                 *       "action": "prepare",
                 *       "disciplineId": "dota2",
                 *       "inputRevision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                 *       "expectedRevision": 0
                 *     }
                 */
                "application/json": components["schemas"]["RankingResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": 1
                     *     }
                     */
                    "application/json": components["schemas"]["RankingResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    achievements: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                season?: string;
                tournamentId?: string;
                subjectType?: "team" | "player";
                subjectId?: string;
                kind?: "champion" | "podium" | "mvp" | "record" | "hall";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                     *       "items": [],
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["Achievements"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    achievement: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "tournamentId": "pilot",
                     *       "subjectType": "team",
                     *       "subjectId": "alpha",
                     *       "matchId": null,
                     *       "kind": "champion",
                     *       "title": "Чемпион турнира",
                     *       "name": "А",
                     *       "disciplineId": "dota2",
                     *       "discipline": "Dota 2",
                     *       "tournament": "Пример",
                     *       "slug": "pilot",
                     *       "seasonId": "test-season",
                     *       "date": "2026-03-20",
                     *       "condition": "1-е место",
                     *       "source": null,
                     *       "hallId": null,
                     *       "partial": true,
                     *       "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
                     *     }
                     */
                    "application/json": components["schemas"]["Achievement"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    achievementDesk: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "inputRevision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *       "items": [],
                     *       "events": [
                     *         "pilot"
                     *       ],
                     *       "kinds": [
                     *         "champion"
                     *       ],
                     *       "hosts": [],
                     *       "minimumSample": 1,
                     *       "nextCursor": null
                     *     }
                     */
                    "application/json": components["schemas"]["AwardReview"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    awardAction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                 *       "action": "withdraw",
                 *       "id": "cccccccccccccccccccccccccccccccc",
                 *       "expectedRevision": 0
                 *     }
                 */
                "application/json": components["schemas"]["AwardResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": 1
                     *     }
                     */
                    "application/json": components["schemas"]["AwardResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    facts: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                tournamentId?: string;
                kind?: "revenge" | "daily" | "upset" | "streak" | "final" | "mvp" | "moment";
                date?: string;
                state?: "draft" | "published" | "changed" | "withdrawn";
                changed?: "yes" | "no";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": [
                     *         {
                     *           "id": "dddddddddddddddddddddddddddddddd",
                     *           "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *           "headline": "Итоги дня",
                     *           "summary": "А — Б · 1:0 по картам.",
                     *           "condition": "Подтверждённый итог.",
                     *           "date": "2026-12-10",
                     *           "from": "2026-12-10",
                     *           "through": "2026-12-10",
                     *           "tournamentId": "pilot",
                     *           "tournament": "Учебный турнир",
                     *           "slug": "pilot",
                     *           "kind": "daily",
                     *           "disciplineId": "dota2",
                     *           "discipline": "Dota 2",
                     *           "seasonId": "test-season",
                     *           "teamIds": [
                     *             "alpha",
                     *             "beta"
                     *           ],
                     *           "mediaIds": [],
                     *           "playerIds": [],
                     *           "coverage": "Одна игра",
                     *           "status": "verified",
                     *           "proof": [],
                     *           "measurements": [],
                     *           "sources": [
                     *             {
                     *               "slug": "pilot",
                     *               "tournamentId": "pilot",
                     *               "matchId": "upper-1",
                     *               "team1": "А",
                     *               "team2": "Б",
                     *               "team1Id": "alpha",
                     *               "team2Id": "beta",
                     *               "winnerTeamId": "alpha",
                     *               "stage": "Финал",
                     *               "score": [
                     *                 1,
                     *                 0
                     *               ],
                     *               "maps": [],
                     *               "date": "2026-12-10",
                     *               "unit": "series",
                     *               "revision": "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
                     *             }
                     *           ],
                     *           "storyId": null,
                     *           "publication": null
                     *         }
                     *       ]
                     *     }
                     */
                    "application/json": components["schemas"]["FactQueue"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    storyDesk: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                tournamentId?: string;
                state?: "draft" | "published" | "changed" | "withdrawn";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": [],
                     *       "author": null,
                     *       "approval": null,
                     *       "canPublish": false
                     *     }
                     */
                    "application/json": components["schemas"]["StoryQueue"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    storyAction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
                 *       "id": "cccccccccccccccccccccccccccccccc",
                 *       "expectedRevision": 2,
                 *       "action": "publish",
                 *       "verified": true,
                 *       "desktop": true,
                 *       "phone": true,
                 *       "rights": true
                 *     }
                 */
                "application/json": components["schemas"]["StoryResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": 3
                     *     }
                     */
                    "application/json": components["schemas"]["StoryResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    stories: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                tournamentId?: string;
                season?: string;
                teamId?: string;
                playerId?: string;
                matchId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": []
                     *     }
                     */
                    "application/json": components["schemas"]["Stories"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    story: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "slug": "demo-day",
                     *       "title": "Итоги дня",
                     *       "lead": "Подтверждённый итог.",
                     *       "body": "А — Б · 1:0 по картам.",
                     *       "author": "Редакция",
                     *       "publishedAt": "2026-12-12T09:00:00Z",
                     *       "tournamentId": "pilot",
                     *       "tournament": "Учебный турнир",
                     *       "disciplineId": "dota2",
                     *       "discipline": "Dota 2",
                     *       "seasonId": "test-season",
                     *       "revision": "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
                     *       "facts": [
                     *         {
                     *           "id": "dddddddddddddddddddddddddddddddd",
                     *           "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *           "headline": "Итоги дня",
                     *           "summary": "А — Б · 1:0 по картам.",
                     *           "condition": "Подтверждённый итог.",
                     *           "date": "2026-12-10",
                     *           "from": "2026-12-10",
                     *           "through": "2026-12-10",
                     *           "tournamentId": "pilot",
                     *           "tournament": "Учебный турнир",
                     *           "slug": "pilot",
                     *           "kind": "daily",
                     *           "disciplineId": "dota2",
                     *           "discipline": "Dota 2",
                     *           "seasonId": "test-season",
                     *           "teamIds": [
                     *             "alpha",
                     *             "beta"
                     *           ],
                     *           "mediaIds": [],
                     *           "playerIds": [],
                     *           "coverage": "Одна игра",
                     *           "status": "verified",
                     *           "proof": [],
                     *           "measurements": [],
                     *           "sources": [
                     *             {
                     *               "slug": "pilot",
                     *               "tournamentId": "pilot",
                     *               "matchId": "upper-1",
                     *               "team1": "А",
                     *               "team2": "Б",
                     *               "team1Id": "alpha",
                     *               "team2Id": "beta",
                     *               "winnerTeamId": "alpha",
                     *               "stage": "Финал",
                     *               "score": [
                     *                 1,
                     *                 0
                     *               ],
                     *               "maps": [],
                     *               "date": "2026-12-10",
                     *               "unit": "series",
                     *               "revision": "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
                     *             }
                     *           ]
                     *         }
                     *       ],
                     *       "media": [],
                     *       "players": [],
                     *       "teams": [
                     *         {
                     *           "id": "alpha",
                     *           "name": "А"
                     *         }
                     *       ]
                     *     }
                     */
                    "application/json": components["schemas"]["Story"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    draftBudget: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "available": false,
                     *       "reason": "cfg-ai",
                     *       "model": null,
                     *       "provider": null,
                     *       "remaining": null,
                     *       "reserved": null,
                     *       "paid": null,
                     *       "limit": null,
                     *       "maxRequest": null,
                     *       "units": null,
                     *       "permitted": []
                     *     }
                     */
                    "application/json": components["schemas"]["DraftBudget"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    generateDraft: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "cccccccccccccccccccccccccccccccc",
                 *       "facts": [
                 *         {
                 *           "id": "dddddddddddddddddddddddddddddddd",
                 *           "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
                 *         }
                 *       ],
                 *       "editionId": null,
                 *       "expectedRevision": 0,
                 *       "kind": "daily"
                 *     }
                 */
                "application/json": components["schemas"]["GenerationInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "requestId": "cccccccccccccccccccccccccccccccc",
                     *       "facts": [
                     *         {
                     *           "id": "dddddddddddddddddddddddddddddddd",
                     *           "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
                     *         }
                     *       ],
                     *       "editionId": null,
                     *       "expectedRevision": 0,
                     *       "kind": "daily",
                     *       "status": "pending",
                     *       "startedAt": "2026-12-12T09:00:00Z",
                     *       "finishedAt": null,
                     *       "model": "simulator",
                     *       "promptVersion": "draft-test",
                     *       "maximum": 20,
                     *       "paid": null,
                     *       "held": 20,
                     *       "units": {
                     *         "period": "2026-12",
                     *         "currency": "demo",
                     *         "unitsPerCurrency": 100
                     *       },
                     *       "draft": null,
                     *       "issues": []
                     *     }
                     */
                    "application/json": components["schemas"]["Generation"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    draftStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                requestId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "requestId": "cccccccccccccccccccccccccccccccc",
                     *       "facts": [
                     *         {
                     *           "id": "dddddddddddddddddddddddddddddddd",
                     *           "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
                     *         }
                     *       ],
                     *       "editionId": null,
                     *       "expectedRevision": 0,
                     *       "kind": "daily",
                     *       "status": "pending",
                     *       "startedAt": "2026-12-12T09:00:00Z",
                     *       "finishedAt": null,
                     *       "model": "simulator",
                     *       "promptVersion": "draft-test",
                     *       "maximum": 20,
                     *       "paid": null,
                     *       "held": 20,
                     *       "units": {
                     *         "period": "2026-12",
                     *         "currency": "demo",
                     *         "unitsPerCurrency": 100
                     *       },
                     *       "draft": null,
                     *       "issues": []
                     *     }
                     */
                    "application/json": components["schemas"]["GenerationStatus"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    mediaDesk: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": [],
                     *       "available": true,
                     *       "hosts": [
                     *         "example.org"
                     *       ],
                     *       "creditHosts": [
                     *         "example.org"
                     *       ],
                     *       "events": [
                     *         "pilot"
                     *       ],
                     *       "maxTime": 604800,
                     *       "legacyVersion": 2,
                     *       "keys": [],
                     *       "catalog": [
                     *         {
                     *           "tournamentId": "pilot",
                     *           "matchId": "final",
                     *           "maps": [
                     *             "number:1"
                     *           ]
                     *         }
                     *       ],
                     *       "collisions": [],
                     *       "unconfirmed": []
                     *     }
                     */
                    "application/json": components["schemas"]["MediaReview"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    mediaAction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "requestId": "cccccccccccccccccccccccccccccccc",
                 *       "expectedRevision": 1,
                 *       "id": "cccccccccccccccccccccccccccccccc",
                 *       "action": "publish",
                 *       "verified": true,
                 *       "rights": true
                 *     }
                 */
                "application/json": components["schemas"]["MediaResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": 2,
                     *       "withdrawal": null
                     *     }
                     */
                    "application/json": components["schemas"]["MediaResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    mediaLibrary: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                tournamentId?: string;
                matchId?: string;
                kind?: "recording" | "fragment" | "clip";
                teamId?: string;
                playerId?: string;
                caster?: string;
                season?: string;
                search?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": [
                     *         {
                     *           "id": "cccccccccccccccccccccccccccccccc",
                     *           "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *           "kind": "recording",
                     *           "tournamentId": "pilot",
                     *           "matchId": "final",
                     *           "title": "Финал",
                     *           "url": "https://example.org/final",
                     *           "href": "https://example.org/final",
                     *           "slug": "pilot",
                     *           "disciplineId": "dota2",
                     *           "discipline": "Dota 2",
                     *           "seasonId": "test",
                     *           "date": "2026-03-22",
                     *           "tournament": "Кубок",
                     *           "stage": "Финал",
                     *           "team1": "Первые",
                     *           "team2": "Вторые",
                     *           "teams": [],
                     *           "players": [],
                     *           "casters": [],
                     *           "credit": null,
                     *           "platform": "example.org",
                     *           "featured": false,
                     *           "legacy": false,
                     *           "parentId": null,
                     *           "mapKey": null,
                     *           "durationSeconds": 7600,
                     *           "startSeconds": null,
                     *           "endSeconds": null
                     *         }
                     *       ],
                     *       "partial": false
                     *     }
                     */
                    "application/json": components["schemas"]["VideoLibrary"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    video: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *       "kind": "recording",
                     *       "tournamentId": "pilot",
                     *       "matchId": "final",
                     *       "title": "Финал",
                     *       "url": "https://example.org/final",
                     *       "href": "https://example.org/final",
                     *       "slug": "pilot",
                     *       "disciplineId": "dota2",
                     *       "discipline": "Dota 2",
                     *       "seasonId": "test",
                     *       "date": "2026-03-22",
                     *       "tournament": "Кубок",
                     *       "stage": "Финал",
                     *       "team1": "Первые",
                     *       "team2": "Вторые",
                     *       "teams": [],
                     *       "players": [],
                     *       "casters": [],
                     *       "credit": null,
                     *       "platform": "example.org",
                     *       "featured": false,
                     *       "legacy": false,
                     *       "parentId": null,
                     *       "mapKey": null,
                     *       "durationSeconds": 7600,
                     *       "startSeconds": null,
                     *       "endSeconds": null
                     *     }
                     */
                    "application/json": components["schemas"]["Video"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    hallDesk: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": [],
                     *       "order": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *       "allowedHosts": [
                     *         "example.org"
                     *       ],
                     *       "events": [
                     *         "pilot"
                     *       ],
                     *       "images": [],
                     *       "canPublish": true,
                     *       "author": "Редакция ЯКС"
                     *     }
                     */
                    "application/json": components["schemas"]["HallReview"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    hallAction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "id": "cccccccccccccccccccccccccccccccc",
                 *       "requestId": "cccccccccccccccccccccccccccccccc",
                 *       "expectedRevision": 2,
                 *       "action": "move",
                 *       "order": "0000000000000000000000000000000000000000000000000000000000000000",
                 *       "position": 0
                 *     }
                 */
                "application/json": components["schemas"]["HallResultInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": 3
                     *     }
                     */
                    "application/json": components["schemas"]["HallResult"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    hall: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: string;
                revision?: string;
                discipline?: string;
                season?: string;
                kind?: "champion" | "match" | "comeback" | "record" | "quote" | "meme" | "story";
                tournamentId?: string;
                teamId?: string;
                playerId?: string;
                matchId?: string;
                storyId?: string;
                mediaId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "revision": "0000000000000000000000000000000000000000000000000000000000000000",
                     *       "nextCursor": null,
                     *       "items": []
                     *     }
                     */
                    "application/json": components["schemas"]["Hall"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    exhibit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "id": "cccccccccccccccccccccccccccccccc",
                     *       "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                     *       "position": 0,
                     *       "kind": "match",
                     *       "title": "Финал",
                     *       "story": "Команда завершила серию.",
                     *       "tournamentId": "pilot",
                     *       "matchId": "final",
                     *       "date": "2026-03-22",
                     *       "source": "https://example.org/final",
                     *       "slug": "pilot",
                     *       "season": "Весна",
                     *       "seasonId": "test",
                     *       "disciplineId": "dota2",
                     *       "discipline": "Dota 2",
                     *       "tournament": "Кубок",
                     *       "cover": null,
                     *       "record": null,
                     *       "voice": null,
                     *       "voiceHref": null,
                     *       "author": "Редакция ЯКС",
                     *       "publishedAt": "2026-12-12T09:00:00Z",
                     *       "partial": true,
                     *       "teams": [],
                     *       "players": [],
                     *       "publications": [],
                     *       "media": [],
                     *       "facts": [],
                     *       "game": {
                     *         "id": "final",
                     *         "stage": "Финал",
                     *         "team1": "Первые",
                     *         "team2": "Вторые",
                     *         "unit": "series",
                     *         "score": [
                     *           3,
                     *           0
                     *         ],
                     *         "progression": []
                     *       }
                     *     }
                     */
                    "application/json": components["schemas"]["Exhibit"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    quote: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "version": "volumes-v1",
                 *       "game": "cs2-5",
                 *       "count": 8,
                 *       "mode": "online",
                 *       "broadcast": "stream"
                 *     }
                 */
                "application/json": components["schemas"]["QuoteInput"];
            };
        };
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "status": "unavailable"
                     *     }
                     */
                    "application/json": components["schemas"]["Quote"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    capabilities: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Validated response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Capabilities"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session missing or expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Access or origin denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unknown or withdrawn object */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Method not allowed */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale revision, cursor or conflicting operation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Body exceeds UTF-8 byte limit */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Invalid input */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Request limit */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unavailable dependency or disabled feature */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "service_unavailable",
                     *       "operationId": "00000000000000000000000000000000"
                     *     }
                     */
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
}
