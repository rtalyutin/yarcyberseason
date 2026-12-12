// Preserve the original regulation for archived Dota 2 tournaments.
export const regulationsByDiscipline = {
  "Dota 2": {
    label: "Регламент Dota 2 (PDF)",
    url: "/docs/reglament-dota2-ver1.pdf",
    sourceUrl: "https://ycs.bar/docs/reglament-dota2-ver1.pdf",
  },
};

// Autumn has a separate regulation; archived tournaments retain the original.
export const regulationsByTournament = {
  "mir-tankov-3x3-2026": {
    label: "Регламент PDF · проект",
    url: typeof __TANKS_V4_READY__ !== 'undefined' && __TANKS_V4_READY__
      ? "/docs/reglament-mir-tankov-3x3-2026.pdf?v=4" : null,
  },
 "cs2-lce-november-2026": { label: "Регламент CS2 (PDF)", url: "/docs/reglament-cs2-lce-november-2026.pdf" },
  "dota2-autumn-2026": {
    label: "Регламент Dota 2 (PDF)",
    url: "/docs/reglament-dota2-autumn-2026.pdf",
  },
};
