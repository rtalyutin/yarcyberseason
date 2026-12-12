// The local event template owns layout, assets and rules only. No fallback to old scores,
// stage participants, registrations, links or statuses is permitted after migration.
const pick = (item, names) =>
  Object.fromEntries(
    names
      .split(' ')
      .filter((k) => item?.[k] != null)
      .map((k) => [k, item[k]]),
  );
export function presentation(tournament) {
  return {
    ...pick(
      tournament,
      'schemaVersion id slug eventCover disciplineLogo coverImage facts support matchday timeline leagueId prizeDistribution additionalAwards referralContest rosterCollection mvpEstimates archiveLabel sourceNote timeZone',
    ),
    stages: tournament.stages.map((s) => ({
      ...pick(
        s,
        'id collapsible defaultOpen collapsedLabel finalColumnLabel recordColumnLabel outcomeThresholds sortRules formatNotes caption rules ranking emptyState seeding',
      ),
      rounds: s.rounds?.map((r) => pick(r, 'id bracket')),
      layout: (s.rounds || [s]).flatMap((r) =>
        (r.matches || []).map((m) =>
          pick(m, 'id winnerTo loserTo seed1 seed2 channelNumber roundRecord consequenceText'),
        ),
      ),
    })),
  };
}
export function eventView(event, fixtures, template) {
  const local = template ? presentation(template) : null;
  const root = '/tournaments/' + event.slug;
  const primaryAction =
    event.registration.status === 'open' && event.registration.url
      ? { target: event.registration.url, label: 'Зарегистрировать команду' }
      : event.results
        ? { target: root + '?section=results', label: 'Итоги турнира' }
        : { target: root + '?section=info', label: 'Условия турнира' };
  const stages = event.stages.map((s) => {
    const layout = local?.stages.find((x) => x.id === s.id);
    const matches = fixtures
      .filter((m) => m.stageId === s.id)
      .sort((a, b) => a.index - b.index)
      .map((m) => ({
        ...layout?.layout.find((item) => item.id === m.matchId),
        ...m,
        id: m.matchId,
        stage: m.roundTitle,
        score1: m.sourceScore?.[0],
        score2: m.sourceScore?.[1],
        winner: m.winnerTeamId ? (m.winnerTeamId === m.team1Id ? m.team1 : m.team2) : null,
        broadcastLinks: Object.fromEntries(m.broadcast.links.map((l) => [l.platform, l.href])),
        authoritative: true,
      }));
    const stage = { ...layout, ...s };
    delete stage.layout;
    if (s.rounds)
      stage.rounds = s.rounds.map((r) => ({
        ...layout?.rounds?.find((item) => item.id === r.id),
        ...r,
        matches: matches.filter((m) => m.roundId === r.id),
      }));
    else {
      delete stage.rounds;
      stage.matches = matches;
    }
    if (!stage.groups) delete stage.groups;
    return stage;
  });
  return {
    schemaVersion: 1,
    ...local,
    ...event,
    authoritative: true,
    id: event.tournamentId,
    stages,
    primaryAction,
    teamLogos: Object.fromEntries(event.logos.map((p) => [p.name, p.logo])),
    secondaryAction: { target: '/tournaments', label: 'Все турниры' },
    facts: local?.facts || [event.discipline, event.format, event.participation, event.prize].filter(Boolean),
    summary:
      event.summary ||
      (event.matchCount
        ? 'Расписание и опубликованные результаты.'
        : 'Расписание появится после жеребьёвки.'),
    timeZone: 'Europe/Moscow',
  };
}
export function projectSnapshot(snapshot, templates = []) {
  const source = new Map(templates.map((t) => [t.id, t]));
  const games = new Map(snapshot.events.map((e) => [e.tournamentId, []]));
  for (const match of snapshot.matches) games.get(match.tournamentId).push(match);
  return snapshot.events.map((event) =>
    eventView(event, games.get(event.tournamentId), source.get(event.tournamentId)),
  );
}
export function selectionOf(events, selection) {
  const byId = new Map(events.map((t) => [t.id, t]));
  const group = (ids) => ids.flatMap((id) => (byId.has(id) ? [byId.get(id)] : []));
  const pickOne = (ids) => (selection.automatic || ids.length === 1 ? byId.get(ids[0]) : null);
  const next = pickOne(selection.registration.length ? selection.registration : selection.upcoming);
  return {
    automatic: selection.automatic,
    current: selection.playing.length
      ? pickOne(selection.playing)
      : pickOne(selection.recent) || next || pickOne(selection.completed),
    next,
    registration: group(selection.registration),
    playing: group(selection.playing),
    recent: group(selection.recent),
    upcoming: group(selection.upcoming),
    completed: group(selection.completed),
    live: selection.live,
  };
}
