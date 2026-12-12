import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
export const reviewEnabled = process.env.YCS_DESIGN_REVIEW === '1';
const names = [
  'portrait-480.webp',
  'portrait-760.webp',
  'portrait-1122.webp',
  'ursa-720.webp',
  'ursa-1120.webp',
  'ursa-1402.webp',
  'floral.svg',
  'rosette.svg',
];
const assets = new Map(names.map((name) => ['/assets/ceramic/' + name, resolve('design/ceramic', name)]));
// Approval stays independent of the public v1 service switch. No preview assets in regular builds.
export function reviewArt() {
  return {
    name: 'ycs-ceramic-review',
    enforce: 'pre',
    load(id) {
      if (!reviewEnabled && id.endsWith('/components/ceramic.css')) return '';
    },
    configureServer(server) {
      if (!reviewEnabled) return;
      server.middlewares.use((req, res, next) => {
        const name = req.url?.split('?')[0];
        const file = assets.get(name);
        if (!file || !['GET', 'HEAD'].includes(req.method)) return next();
        res.setHeader('content-type', name.endsWith('.svg') ? 'image/svg+xml' : 'image/webp');
        res.end(req.method === 'HEAD' ? undefined : readFileSync(file));
      });
    },
    generateBundle() {
      if (!reviewEnabled) return;
      for (const [path, file] of assets)
        this.emitFile({ type: 'asset', fileName: path.slice(1), source: readFileSync(file) });
    },
  };
}
