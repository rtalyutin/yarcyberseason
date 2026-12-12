// A tournament roster can arrive before an editorial cross-season identity.
// Do not merge unrelated teams with identical display names.
export function withParticipants(registry, events) {
  const identities = new Map(registry.teams.map((t) => [t.id, { ...t }]));
  for (const event of events)
    for (const p of event.participants || []) {
      const team = identities.get(p.teamId);
      if (!team)
        identities.set(p.teamId, {
          id: p.teamId,
          name: p.displayName,
          logo: p.logo,
          disciplines: [event.discipline],
        });
      else if (!team.logo && p.logo) team.logo = p.logo;
    }
  return { ...registry, teams: [...identities.values()] };
}
