export const designReview = typeof __YCS_DESIGN_REVIEW__ !== 'undefined' && __YCS_DESIGN_REVIEW__;
// UX-03 is deliberately limited to the agreed comparison screens until the visual sign-off.
export function ceramicPage(theme, path, localCover) {
  return (
    designReview &&
    theme === 'dota2' &&
    !localCover &&
    (['/', '/matches', '/tournaments', '/results', '/tournaments/dota2-autumn-2026'].includes(
      path.replace(/\/+$/, '') || '/',
    ) ||
      /^\/tournaments\/[a-z0-9-]+\/matches\/[a-z0-9-]+\/?$/.test(path))
  );
}
