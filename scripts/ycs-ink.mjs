// Diagnostic measurements at DPR 1. Do not infer CFG-QA approval from these numbers.
// Compare the rendered page with the same page with invisible glyphs. Sample the
// actual composited background (including the cover) only where the glyph painted.
// Compute WCAG relative luminance using the CSS ink, not antialiased edge pixels.
// This helper reads visible text. Use only on public, non-personal content.
export async function paintedContrast(page, selector, roles = [], path) {
  // Match DOM ranges to the origin of the full-page screenshot, including after a disclosure was opened.
  await page.evaluate(async () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const ink = await page.evaluate(
    ({ selector, roles }) => {
      const node = document.querySelector(selector);
      if (!node) throw Error('Missing public surface ' + selector);
      const ink = [];
      const tree = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (tree.nextNode()) {
        const current = tree.currentNode;
        if (!current.textContent.trim()) continue;
        const element = current.parentElement;
        if (
          element.closest('svg,option,[aria-hidden=true],.sr-only,.partner-sr-only') ||
          !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
        )
          continue;
        const style = getComputedStyle(element);
        if (style.visibility !== 'visible') continue;
        const selection = document.createRange();
        selection.selectNodeContents(current);
        const rects = [...selection.getClientRects()]
          .filter((r) => r.width > 0 && r.height > 0)
          .map((r) => [r.x, r.y, r.right, r.bottom]);
        if (!rects.length) continue;
        const tone = (style.webkitTextFillColor || style.color).match(/[\d.]+/g).map(Number);
        let opacity = tone[3] ?? 1;
        for (let el = element; el; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        const part = roles.find(([, selector]) => element.closest(selector))?.[0] || 'copy';
        ink.push({ part, rects, tone, opacity, size, large, text: current.textContent.trim().slice(0, 35) });
      }
      return ink;
    },
    { selector, roles },
  );
  const options = { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' };
  const rendered = await page.screenshot({ ...options, path });
  const plain = await page.screenshot({
    ...options,
    style:
      selector +
      ',' +
      selector +
      ' *{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}',
  });
  return page.evaluate(
    async ({ ink, rendered, plain }) => {
      const luminance = (rgb) =>
        rgb
          .slice(0, 3)
          .map((c) => c / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      async function pixels(value) {
        const array = Uint8Array.from(atob(value), (v) => v.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([array], { type: 'image/png' }));
        const { width, height } = bitmap;
        const c = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
        c.drawImage(bitmap, 0, 0);
        bitmap.close();
        return c.getImageData(0, 0, width, height);
      }
      const a = await pixels(rendered),
        b = await pixels(plain);
      if (a.width !== b.width || a.height !== b.height) throw Error('Different render dimensions');
      const rows = [];
      for (const { part, rects, tone, opacity, large, text } of ink) {
        let min = 22,
          light = 0,
          dark = 1,
          total = 0;
        let background;
        for (const [x, y, r, d] of rects) {
          for (let top = Math.max(0, Math.floor(y)); top < Math.min(a.height, Math.ceil(d)); top++)
            for (let left = Math.max(0, Math.floor(x)); left < Math.min(a.width, Math.ceil(r)); left++) {
              const start = (top * a.width + left) * 4;
              if (![0, 1, 2].some((i) => Math.abs(a.data[start + i] - b.data[start + i]) >= 12)) continue;
              const rgb = [b.data[start], b.data[start + 1], b.data[start + 2]];
              const bg = luminance(rgb),
                fg = luminance(rgb.map((v, i) => tone[i] * opacity + v * (1 - opacity)));
              const score = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
              if (score < min) {
                min = score;
                background = rgb;
              }
              light = Math.max(light, bg);
              dark = Math.min(dark, bg);
              total++;
            }
        }
        if (total >= 5)
          rows.push({
            part,
            large,
            contrast: Number(min.toFixed(2)),
            dark: Number(dark.toFixed(4)),
            light: Number(light.toFixed(4)),
            tone,
            background,
            total,
            text,
          });
      }
      const least = (items) => items.slice().sort((x, y) => x.contrast - y.contrast)[0];
      const byPart = Object.fromEntries(
        [...new Set(rows.map((r) => r.part))].map((part) => [
          part,
          least(rows.filter((r) => r.part === part)).contrast,
        ]),
      );
      return {
        runs: rows.length,
        pixels: rows.reduce((n, r) => n + r.total, 0),
        small: least(rows.filter((r) => !r.large)),
        large: least(rows.filter((r) => r.large)),
        byPart,
      };
    },
    { ink, rendered: rendered.toString('base64'), plain: plain.toString('base64') },
  );
}
