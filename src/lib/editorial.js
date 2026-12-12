export const factKinds = {
  revenge: 'Реванш',
  daily: 'Итоги дня',
  upset: 'Победа над фаворитом',
  streak: 'Серия побед',
  final: 'Превью финала',
  mvp: 'Игрок дня',
  moment: 'Лучший момент',
};
export const publicationStates = {
  draft: 'Черновик',
  published: 'Опубликовано',
  changed: 'Нужна сверка',
  withdrawn: 'Снято',
};
export const sourceUnits = { rounds: 'раунды', series: 'карты', unknown: 'единицы уточняются' };
export const factRef = (f) => ({ id: f.id, revision: f.revision });
export function sourceMatches(facts) {
  return [
    ...new Map(facts.flatMap((f) => f.sources).map((m) => [m.tournamentId + '/' + m.matchId, m])).values(),
  ];
}
export function linkedPeople(facts, players) {
  return players.filter((p) =>
    facts.some(
      (f) =>
        f.playerIds.includes(p.id) ||
        f.sources.some((m) =>
          p.history.some((h) => h.tournamentId === m.tournamentId && h.matchIds.includes(m.matchId)),
        ),
    ),
  );
}
export const toggleItem = (items, item, on) =>
  on ? [...new Set([...items, item])] : items.filter((x) => x !== item);
export function articleFrom(facts) {
  const f = facts[0];
  return {
    title: f?.headline || '',
    lead: f?.condition || '',
    body: facts.map((f) => f.summary).join('\n\n'),
    teamIds: [...new Set(facts.flatMap((f) => f.teamIds))],
    playerIds: [...new Set(facts.flatMap((f) => f.playerIds))],
    mediaIds: [...new Set(facts.flatMap((f) => f.mediaIds))],
    facts: facts.map(factRef),
  };
}
export function expense(amount, units) {
  if (amount == null || !units) return 'Неизвестно';
  return (
    (amount / units.unitsPerCurrency).toLocaleString('ru-RU', { maximumFractionDigits: 12 }) +
    ' ' +
    units.currency.toLocaleUpperCase('ru-RU')
  );
}
