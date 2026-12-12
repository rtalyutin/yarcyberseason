// Local interactive rehearsal. Build an expendable copy, never the release directory.
// No .env file, remote reader, real credentials or paid provider is used.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { cp, glob, mkdtempDisposable, readFile, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startApp } from './server.mjs';
import { catalogInput } from './ycs-catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const api = resolve(args.find((arg) => !arg.startsWith('--')) || '../Tg-mcp');
const load = (name) => import(pathToFileURL(join(api, name)).href);
const host = '127.0.0.1';
const origin = 'http://' + host + ':4173';
const endpoint = 'http://' + host + ':4174';
for (const name of ['openapi', 'examples']) {
  const path = 'contracts/ycs/v1/' + name + '.json';
  if (!(await readFile(join(root, path))).equals(await readFile(join(api, path))))
    throw Error('Для демонстрации нужны совместимые версии WEB и API.');
}
const { demonstration } = await load('test/ycs-stand.ts');
const { features } = await load('test/ycs-demo-config.ts');
const { generation, simulate } = await load('test/ycs-provider-fixture.ts');
const { time, isolatedMedia } = await load('test/ycs-fixture.ts');
const { priceFixture } = await load('test/ycs-price-fixture.ts');
const { checkPrices } = await load('src/ycs/price.ts');
const demo = await demonstration(catalogInput(1), {
  mediaStore: isolatedMedia(),
  origin,
  port: 4174,
  settings: { ...features(), generation: generation() },
  provider: simulate,
});

// Keep the demo clock in step with the disposable server even after the test season ends.
// Restrict network requests and prevent handovers to forms, messaging and mail apps.
async function prepare(folder) {
  const snapshot = join(folder, 'archive.json');
  await demo.save(snapshot);
  for (const name of [
    'package.json',
    'index.html',
    'scripts',
    'src',
    'contracts',
    'public',
    'design',
    'worker',
    '.openai/hosting.json',
    'vite.config.mjs',
  ])
    await cp(join(root, name), join(folder, name), { recursive: true });
  await symlink(join(root, 'node_modules'), join(folder, 'node_modules'), 'junction');
  execFileSync(process.execPath, ['scripts/build.mjs'], {
    cwd: folder,
    stdio: 'inherit',
    env: {
      PATH: process.env.PATH,
      VITE_YCS_V1: '1',
      VITE_YCS_QUOTE: '1',
      YCS_DESIGN_REVIEW: args.includes('--ceramic') ? '1' : '0',
      VITE_YCS_ORGS_API_URL: endpoint,
      YCS_PUBLIC_SNAPSHOT: snapshot,
      YCS_BUILD_GENERATED_AT: new Date(time).toISOString(),
    },
  });
  const dir = join(folder, 'dist/client');
  const policy = `default-src 'self'; connect-src 'self' ${endpoint}; font-src 'self' data:; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; form-action 'self'; frame-src 'none'; base-uri 'self'; object-src 'none'`;
  const header = `<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="robots" content="noindex,nofollow">
    <style>
    #ycs-demo {padding:10px 12px;background:#ffe4ad;color:#342313;text-align:center;font:600 14px/1.45 system-ui,sans-serif}
    .order-price strong::before {content:"Учебная цена · ";font-size:.72em}
    </style>
    <script>
    (() => {
      const now = ${time};
      const Native = Date;
      window.Date = new Proxy(Native, {
        get: (target, key) => key === 'now' ? () => now : target[key],
        construct: (target, args) => Reflect.construct(target, args.length ? args : [now]),
        apply: () => new Native(now).toString()
      });
      const block = () => {
        const warning = document.querySelector('#ycs-demo');
        if (warning) {
          warning.textContent = 'Демонстрация · переходы на внешние сайты и отправка сообщений отключены.';
          warning.scrollIntoView();
        }
      };
      for (const event of ['click', 'auxclick']) document.addEventListener(event, (e) => {
        const link = e.target.closest('a[href]');
        if (link && !link.hasAttribute('download') && new URL(link.href,location.href).origin !== location.origin) {
          e.preventDefault(); e.stopImmediatePropagation(); block();
        }
      }, true);
      window.open = () => { block(); return null; };
      Object.defineProperty(navigator,'share',{value:undefined});
    })();
    </script>`;
  const notice =
    '<div id="ycs-demo" role="status">Учебный стенд · 12 декабря 2026, 12:00 МСК. Цены и ИИ тестовые. Используйте вымышленные данные. Внешние переходы отключены.</div>';
  for await (const name of glob('**/*.html', { cwd: dir })) {
    const path = join(dir, name);
    const html = await readFile(path, 'utf8');
    await writeFile(path, html.replace('<head>', '<head>' + header).replace('<body>', '<body>' + notice));
  }
  return dir;
}

async function check(auth) {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({ locale: 'ru-RU', reducedMotion: 'reduce' });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.name));
    await page.route('**/*', (route) => {
      if ([origin, endpoint].includes(new URL(route.request().url()).origin)) return route.continue();
      errors.push('external request');
      return route.abort();
    });
    await page.goto(origin + '/');
    await page.locator('#ycs-demo').waitFor();
    assert.equal(await page.evaluate(() => Date.now()), time);
    if (args.includes('--ceramic')) {
      await page.evaluate(() => localStorage.setItem('ycs-theme', 'dota2'));
      await page.reload();
      await page.locator('[data-ceramic="true"]').first().waitFor();
    }
    await page.goto(origin + '/corporate#order');
    await page.locator('.order-price strong').filter({ hasText: '₽' }).waitFor();
    await page.getByRole('link', { name: 'Написать на почту', exact: true }).click();
    await page.locator('#ycs-demo').filter({ hasText: 'отправка сообщений отключены' }).waitFor();
    await page.goto(origin + '/orgs');
    await page.getByLabel('Логин').fill(auth.login);
    await page.getByLabel('Пароль').fill(auth.password);
    await page.getByRole('button', { name: 'Войти', exact: true }).click();
    await page.locator('tbody a[href*="/matches/"]').first().waitFor();
    await page.getByRole('button', { name: 'Выйти', exact: true }).click();
    await page.getByRole('button', { name: 'Войти', exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log('Демонстрация готова. Проверены часы, расчёт, запрет внешнего перехода, вход и выход.');
  } finally {
    await browser.close();
  }
}

const temp = await mkdtempDisposable(join(tmpdir(), 'ycs-demo-'));
let app, backend;
try {
  const directory = await prepare(temp.path);
  backend = await demo.start();
  assert.equal(backend.httpServer.address().address, host);
  backend.catalog.prices = checkPrices(priceFixture()).source;
  app = await startApp({ directory, host, port: 4173, env: {} });
  if (args.includes('--check')) await check(backend.auth);
  else {
    console.log('Учебный стенд ' + origin + '/ · панель /orgs · расчёт /corporate#order');
    console.log('Тестовый вход указан в Tg-mcp/test/ycs-fixture.ts в объекте auth.');
    console.log('Ctrl+C остановит стенд. Его база существует только в памяти.');
    await new Promise((resolve) => {
      process.once('SIGINT', resolve);
      process.once('SIGTERM', resolve);
    });
  }
} finally {
  try {
    await app?.stop();
    if (backend) await backend.close();
    else await demo.db.close();
  } finally {
    await temp.remove();
  }
}
