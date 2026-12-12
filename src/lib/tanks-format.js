// Illustrate the published boundaries only. This never generates fixtures or seeds.
export function groupExample(teams) {
  if (!Number.isInteger(teams) || teams < 2 || teams > 16) return null;
  const rounds = teams <= 10 ? 2 : 1;
  return { rounds, meetings: rounds * (teams - 1), places: teams <= 8 ? 4 : teams <= 12 ? 6 : 8 };
}
