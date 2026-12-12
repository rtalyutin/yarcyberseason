import { execFileSync } from 'node:child_process';
import { regulationReady } from './tanks-regulation.mjs';
import { verifyContract } from './ycs-contract.mjs';
import { build } from 'vite';
import { pageAssets } from './ycs-page-assets.mjs';

// Share one timestamp between the client bundle and server rendering.
await verifyContract();
process.env.YCS_BUILD_GENERATED_AT ||= new Date().toISOString();

const withRules = regulationReady('public', process.env.YCS_REQUIRE_TANKS_V4 === '1');
if (!withRules) console.warn('«Мир танков» · PDF v4 не предоставлен. В сборке доступны текстовые условия.');
const client = await build();
process.env.YCS_RENDER_ASSETS = JSON.stringify(pageAssets(client.output));
if (regulationReady('dist/client', withRules) !== withRules) throw new Error('Проверьте PDF в сборке.');
for (const script of ['scripts/community-build.mjs', 'scripts/prerender.mjs', 'scripts/prepare-sites-build.mjs']) {
  execFileSync(process.execPath, [script], { stdio: 'inherit', env: process.env });
}
