import axe from 'axe-core';
import assert from 'node:assert/strict';

// Collect rule IDs and counts only. No DOM snippets, form values, record keys,
// selectors, private links or credentials can enter the report or CI logs.
export const auditVersion = axe.version;
export async function inspectPage(page, screen) {
  await page.evaluate(() => document.fonts.ready);
  if (!(await page.evaluate(() => Boolean(window.axe?.run)))) {
    const script = await page.addScriptTag({ content: axe.source });
    await script.evaluate((tag) => tag.remove());
    await script.dispose();
  }
  const metrics = await page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    });
    const summarize = (items) =>
      items.map(({ id, nodes }) => [id, nodes.length]).sort(([a], [b]) => a.localeCompare(b, 'en'));
    return {
      width: innerWidth,
      height: innerHeight,
      pass: report.passes.length,
      review: summarize(report.incomplete),
      findings: summarize(report.violations),
    };
  });
  assert.ok(metrics.pass > 0, 'Expected a rendered view with accessibility checks');
  return { screen, ...metrics };
}
export function checkAudit(entries) {
  // A named but untyped div may be returned as "incomplete" by axe.
  // Require suitable semantics even when the element is initially collapsed.
  const untyped = entries.filter((row) => row.review.some(([id]) => id === 'aria-prohibited-attr'));
  assert.deepEqual(
    untyped.map((row) => row.screen),
    [],
    'Check accessible names and roles',
  );
  const issues = entries
    .filter((row) => row.findings.length)
    .map(({ screen, width, findings }) => [screen, width, findings]);
  assert.deepEqual(issues, [], 'Accessibility findings ' + JSON.stringify(issues));
}
