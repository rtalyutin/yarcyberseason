import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import manifest from './ycs-fonts.json' with { type: 'json' };

// Preserve the full face for all other characters, including historical aliases.
// Last matching face wins in CSS. The Mini App and exported cards are unchanged.
export function standardTextFaces() {
  for (const [file, info] of Object.entries(manifest.files)) {
    for (const [key, prefix] of [
      ['source', ''],
      ['subset', 'text/'],
    ]) {
      const font = readFileSync(new URL('../public/assets/fonts/' + prefix + file, import.meta.url));
      const checksum = createHash('sha256').update(font).digest('hex');
      if (info[key] !== checksum)
        throw Error('Review changed font and refresh via scripts/ycs-fonts.py: ' + file);
    }
  }
  return {
    postcssPlugin: 'ycs-standard-text-faces',
    Once(root) {
      // Work on the resolved CSS so @import and module imports stay identical.
      root.walkAtRules('font-face', (rule) => {
        const file = rule.source?.input.file || '';
        if (!file.includes('/src/') || file.includes('/telegram/')) return;
        const source = rule.nodes.find((n) => n.prop === 'src');
        const name = source?.value.match(/\/assets\/fonts\/([\w-]+\.woff2)/)?.[1];
        if (!Object.hasOwn(manifest.files, name) || rule.nodes.some((n) => n.prop === 'unicode-range'))
          return;
        const variant = rule.clone();
        variant.walkDecls('src', (decl) => {
          decl.value = decl.value.replace('/assets/fonts/', '/assets/fonts/text/');
        });
        variant.append(source.clone({ prop: 'unicode-range', value: manifest.ranges }));
        rule.after(variant);
      });
    },
  };
}
