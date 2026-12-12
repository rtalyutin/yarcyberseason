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
