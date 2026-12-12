// The snapshot owns names, logos and which teams may appear. Legacy bindings
// only preserve reviewed aliases for IDs that still exist in the same event.
export function withParticipants(registry, events) {
  const sources = new Map(registry.teams.map((team) => [team.id, team]));
  const published = new Set();
  const names = new Map();
  const identities = new Map();
  function link(event, id, name, logo) {
    if (!id || !name) return;
    let team = identities.get(id);
    if (!team) {
      const confirmed = sources.get(id)?.previousNames?.filter((x) => x.name !== name);
      team = {
        id,
        name,
        disciplines: [],
        ...(confirmed?.length ? { previousNames: confirmed } : {}),
      };
      const asset = logo || (Object.hasOwn(event.teamLogos || {}, name) && event.teamLogos[name]);
      if (asset) team.logo = asset;
      identities.set(id, team);
    }
    if (!team.disciplines.includes(event.discipline)) team.disciplines.push(event.discipline);
    published.add(event.id + '/' + id);
    const key = event.id + '/' + name;
    if (!names.has(key)) names.set(key, new Map());
    names.get(key).set(id, { tournamentId: event.id, sourceName: name, teamId: id });
  }
  // Match the server's teamProjection order, including ties on event dates.
  const sorted = [...events].sort((a, b) => {
    const byDate = (b.dates?.end || '').localeCompare(a.dates?.end || '');
    return byDate || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  });
  for (const event of sorted) {
    for (const entry of event.participants || []) link(event, entry.teamId, entry.displayName, entry.logo);
    for (const group of event.results?.divisions || [event.results])
      for (const place of group?.placements || []) link(event, place.teamId, place.team);
    for (const stage of event.stages || []) {
      for (const round of stage.rounds || [stage])
        for (const fixture of round.matches || [])
          for (const n of [1, 2]) link(event, fixture['team' + n + 'Id'], fixture['team' + n]);
    }
    for (const stage of event.stages || [])
      for (const table of stage.groups || [])
        for (const row of table.rows || []) link(event, row.teamId, row.team);
  }
  for (const binding of registry.bindings) {
    if (!published.has(binding.tournamentId + '/' + binding.teamId)) continue;
    const key = binding.tournamentId + '/' + binding.sourceName;
    if (!names.has(key)) names.set(key, new Map([[binding.teamId, binding]]));
  }
  return {
    ...registry,
    bindings: [...names.values()].flatMap((ids) => [...ids.values()]),
    teams: [...identities.values()],
    aliases: (registry.aliases || []).filter((row) => identities.has(row.teamId) && !identities.has(row.id)),
  };
}
