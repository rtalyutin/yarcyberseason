import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './server.mjs';
import { catalogInput } from './ycs-catalog.mjs';
import { createClient } from '../src/api/ycs/transport.js';
import { readOrganizer, readSnapshot } from '../src/api/ycs/client.js';
import { getMatchBroadcastLinks } from '../src/lib/broadcast-links.js';
import { projectSnapshot } from '../src/api/ycs/projection.js';
import { getTournamentModel } from '../src/lib/tournament.js';

const [apiRoot, oldApi, oldWeb, out, dir] = process.argv.slice(2).map((p) => resolve(p));
assert.ok(
  out,
  'Specify API root, previous compiled API and WEB client, results directory and optionally current WEB client.',
);
const load = (root, name) => import(pathToFileURL(join(root, name)).href);
const { demonstration } = await load(apiRoot, 'test/ycs-stand.ts');
const origin = 'http://127.0.0.1:4173',
  api = 'http://127.0.0.1:4174';
const previousAuth = { login: 'local-fixture', password: 'isolated-test-only' };
const dota = 'dota2-autumn-2026',
  target = '/tournaments/pilot/matches/upper-1';
const expected = JSON.parse(await readFile(join(apiRoot, 'docs/ycs/baseline.json'))).client;
const report = [];
const settings =
  process.env.YCS_TEST_FEATURES === '1' ? (await load(apiRoot, 'test/ycs-demo-config.ts')).features() : {};
const prepare = () => demonstration(catalogInput(1), { origin, port: 4174, compiled: true, settings });
const capture = async (page, name) =>
  page.screenshot({ path: join(out, name + '.png'), animations: 'disabled' });
await mkdir(out, { recursive: true });
async function previousServer() {
  const { startYcsCaptainRuntime } = await load(oldApi, 'dist/ycs-captain/runtime.js');
  const { startStartupHttpListener } = await load(oldApi, 'dist/startup-http.js');
  const { createOrganizerHandler, createOrganizerDataSource } = await load(
    oldApi,
    'ycs-dota/backend/organizer-api.mjs',
  );
  const { createCaptainHandler } = await load(oldApi, 'ycs-dota/backend/captain-api.mjs');
  const env = {
    YCS_CAPTAIN_ENABLED: 'true',
    YCS_CAPTAIN_BOT_ID: '12345',
    YCS_CAPTAIN_ENCRYPTION_KEY: '12'.repeat(32),
    AWS_ACCESS_KEY_ID: 'isolated',
    AWS_SECRET_ACCESS_KEY: 'isolated',
    YCS_ORGS_ALLOWED_ORIGIN: origin,
    YCS_ORGS_LOGIN: previousAuth.login,
    YCS_ORGS_PASSWORD: previousAuth.password,
  };
  const getData = createOrganizerDataSource({
    fetcher: async () => new Response(null, { status: 404 }),
    lceService: { read: async () => null },
  });
  const runtime = await startYcsCaptainRuntime({
    env,
    loadDependencies: async () => ({
      createCaptainService: () => ({
        captain: async () => null,
        organizer: async () => ({ revision: 0, bindings: [], teams: [], matches: [] }),
        cleanup: async () => null,
      }),
      createCaptainHandler,
      createOrganizerHandler: (options) => createOrganizerHandler({ ...options, getData }),
      startCaptainCleanupWorker: () => ({ state: { status: 'idle' }, stop: async () => {} }),
    }),
  });
  const listener = await startStartupHttpListener(4174, undefined, runtime.apiRoute);
  return {
    close: async () => {
      await listener.close();
      await runtime.stop();
    },
  };
}
async function inspectClient(server) {
  const transport = createClient({ base: api });
  const path = '/tournaments/' + dota + '/matches/dota-autumn-swiss-r1-04';
  const view = await readSnapshot(path, undefined, transport);
  const event = projectSnapshot(view).find((e) => e.id === dota);
  const games = getTournamentModel(event).matches;
  const raw = view.matches.filter((m) => m.tournamentId === dota);
  assert.deepEqual(raw.map((m) => m.matchId).sort(), [...expected.keys].sort());
  assert.equal(games.length, 47);
  for (const game of games)
    assert.deepEqual(
      getMatchBroadcastLinks(game).map((l) => [l.platform, l.href]),
      expected.links[game.id] || [],
      game.id,
    );
  const token = await server.login();
  const panel = await readOrganizer({ token }, transport, true);
  assert.equal(panel.rows.length, view.matches.length);
  for (const match of view.matches) {
    const row = panel.rows.find((r) => r.key === match.tournamentId + '/' + match.matchId);
    for (const field of [
      'team1',
      'team2',
      'scheduledAt',
      'status',
      'resultConfirmed',
      'score',
      'technical',
      'roundId',
      'stageId',
      'roundTitle',
      'bestOf',
      'time',
      'date',
    ])
      assert.deepEqual(row[field], match[field], row.key + '.' + field);
  }
  const rows = panel.rows.filter((m) => m.tournamentId === dota);
  assert.equal(rows.length, 47);
  for (const row of rows)
    assert.deepEqual(
      row.broadcast.links.map((l) => [l.platform, l.href]),
      expected.links[row.id] || [],
      row.id,
    );
  await transport.legacy('logout', { token, body: {} });
  await assert.rejects(transport.legacy('matches', { token }), { status: 401 });
  const tanks = view.events.find((e) => e.tournamentId === 'mir-tankov-3x3-2026');
  assert.equal(tanks.matchCount, 0);
  assert.equal(tanks.capabilities.media, false);
  assert.equal(tanks.registration.status, 'open');
  assert.ok(!view.selection.upcoming.includes('cs2-lce-november-2026'));
  return {
    keys: rows.length,
    linked: rows.filter((m) => m.broadcast.url).length,
    channels: rows.flatMap((m) => m.broadcast.links).length,
  };
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
async function runPair(newWeb, newApi) {
  const label = (newWeb ? 'new' : 'old') + '-' + (newApi ? 'new' : 'old');
  console.log('Checking ' + label);
  const web = await startApp({
    directory: newWeb ? dir || resolve('dist/client') : oldWeb,
    host: '127.0.0.1',
    port: 4173,
  });
  const stand = newApi ? await prepare() : null;
  const backend = newApi ? await stand.start() : await previousServer();
  const errors = [],
    calls = [];
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    reducedMotion: 'reduce',
  });
  const guest = await context.newPage(),
    org = await context.newPage();
  let failed = false;
  try {
    context.setDefaultTimeout(10000);
    await context.route('**/*', (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (url.origin === origin || url.origin === api) {
        if (url.origin === api) {
          calls.push(url.pathname);
          if (url.pathname.startsWith('/api/ycs/') && req.headers().authorization)
            errors.push('request with guest authorization');
          if (failed && url.pathname.startsWith('/api/ycs/')) return route.abort();
        }
        return route.continue();
      }
      return route.abort();
    });
    for (const page of [guest, org]) {
      page.on('pageerror', (err) => errors.push(err.message.slice(0, 200)));
      page.on('console', (message) => {
        if (/Minified React error/.test(message.text())) errors.push(message.text().slice(0, 122));
      });
      await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
    }
    const pair = { pair: label };
    assert.equal((await fetch(origin + '/tg/')).status, 200);
    assert.equal(
      (
        await fetch(api + '/api/captain', {
          method: 'POST',
          headers: { origin, 'content-type': 'application/json' },
          body: '{}',
        })
      ).status,
      403,
    );
    assert.equal((await fetch(api + '/api/orgs/matches', { headers: { origin } })).status, 401);
    await org.goto(origin + '/orgs');
    const login = async () => {
      await org.getByLabel('Логин').fill(previousAuth.login);
      await org.getByLabel('Пароль').fill(previousAuth.password);
      await org.getByRole('button', { name: 'Войти' }).click();
      await org.locator('tbody a[href*="/matches/"]').first().waitFor();
    };
    await login();
    const filter = org.locator('.orgs-filters select').first();
    await filter.selectOption(dota);
    const rows = org.locator('.orgs-table tbody tr');
    assert.equal(await rows.count(), 47);
    pair.dotaRows = await rows.count();
    pair.links = await org.locator('tbody a.orgs-air').count();
    assert.equal(pair.links, newApi ? 9 : 0);
    await guest.goto(origin + '/tournaments/');
    await guest.locator('.directory-list').waitFor();
    if (newWeb && newApi) {
      pair.public = await inspectClient(backend);
      await guest.locator('.catalog-notice').waitFor({ state: 'detached' });
      const pilotCard = guest.locator('.directory-card').filter({ hasText: 'Тестовый турнир' });
      assert.match(await pilotCard.innerText(), /расписание ещё не опубликовано/i);
      await filter.selectOption('pilot');
      await org.getByText(/Расписание появится после жеребьёвки/).waitFor();
      await capture(org, 'empty-event');
      await stand.advance(2);
      await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
      await pilotCard.getByText('Матчей: 1').waitFor();
      await pilotCard.getByText('Открыть турнир').click();
      await guest
        .locator('a[href="' + target + '"]')
        .first()
        .click();
      await guest.locator('a[href="https://example.org/vk"]').first().waitFor();
      assert.equal(await guest.locator('a[href="https://example.org/twitch"]').count(), 1);
      await org.getByRole('button', { name: 'Обновить', exact: true }).first().click();
      await org.locator('tbody a[href="https://example.org/vk"]').first().waitFor();
      await stand.advance(3);
      await guest.reload();
      await guest
        .getByText(/2\s*:\s*1/)
        .first()
        .waitFor();
      await org.getByRole('button', { name: 'Обновить', exact: true }).first().click();
      await org
        .locator('tbody .orgs-score')
        .getByText(/2\s*:\s*1/)
        .or(org.locator('tbody .orgs-score').filter({ hasText: /2\s*:\s*1/ }))
        .first()
        .waitFor();
      await capture(org, 'organizer-result');
      await capture(guest, 'public-result');
      pair.result = 'pilot/upper-1 · 2:1';
      assert.ok(calls.includes('/api/ycs/v1/events/pilot/matches/upper-1'));
      await guest.goBack();
      await guest.waitForURL(/\/tournaments\/pilot\/?(\?.*)?$/);
      await guest.goForward();
      await guest.waitForURL('**/matches/upper-1');
      await guest.locator('a[href="https://example.org/vk"]').first().waitFor();
      failed = true;
      await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
      await guest.getByText(/Не удалось обновить календарь/).waitFor();
      assert.equal(await guest.locator('a[href="https://example.org/vk"]').count(), 0);
      assert.match(await guest.locator('main').innerText(), /2\s*:\s*1/);
      failed = false;
      await guest.evaluate(() => window.dispatchEvent(new Event('online')));
      await guest.locator('a[href="https://example.org/vk"]').first().waitFor();
      await stand.advance(4);
      await stand.restore(3);
      await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
      await guest.locator('a[href="https://example.org/vk"]').waitFor({ state: 'detached' });
      assert.equal((await backend.catalog.read()).sequence, 5);
      await stand.advance(4);
      const html = await (
        await fetch(origin + '/tournaments/' + dota + '/matches/dota-autumn-swiss-r1-04')
      ).text();
      assert.doesNotMatch(
        html,
        /twitch\.tv\/yarcyberseason|vk\.com\/yarcyberseason|Bearer |private\.example/i,
      );
      assert.match(html, /data-prerendered="true"/);
      pair.rollback = 'revocation persisted';
      const alias = origin + '/tournaments/pilot-legacy';
      const initial = await (await fetch(alias)).text();
      assert.match(initial, /data-prerendered="true"/);
      assert.match(initial, /rel="canonical"[^>]+\/tournaments\/pilot"/);
      const oldMatch = await guest.goto(alias + '/matches/upper-1');
      assert.equal(oldMatch.status(), 200);
      await guest
        .getByText(/2\s*:\s*1/)
        .first()
        .waitFor();
      const canonical = await guest.locator('link[rel="canonical"]').getAttribute('href');
      assert.equal(new URL(canonical).pathname, target);
      assert.equal(await guest.locator('a[href="https://example.org/vk"]').count(), 0);
      pair.eventAndMatchAliases = true;
    } else if (newWeb) {
      await guest.getByText(/Не удалось обновить календарь/).waitFor();
      assert.equal(await guest.locator('a[href*="forms.yandex.ru"]').count(), 0);
      assert.match(await guest.locator('.directory-list').innerText(), /Тестовый турнир/i);
    } else {
      await guest.goto(origin + '/tournaments/' + dota + '/matches/dota-autumn-swiss-r1-04');
      await guest.locator('a[href*="vk.com/yarcyberseason"]').first().waitFor();
    }
    await org.getByRole('button', { name: 'Выйти' }).click();
    assert.equal(await org.locator('tbody').count(), 0);
    await login();
    await org.getByRole('button', { name: 'Выйти' }).click();
    assert.deepEqual(errors, []);
    report.push({
      ...pair,
      logout: true,
      repeatLogin: true,
      miniAppShell: true,
      privateOriginRejected: true,
    });
    console.log(report.at(-1));
  } catch (error) {
    await capture(org, label + '-org-error');
    await capture(guest, label + '-guest-error');
    console.log('Client errors', errors, 'routes', calls.slice(-14));
    throw error;
  } finally {
    await context.close();
    await web.stop();
    await backend.close();
  }
}
try {
  for (const pair of [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ])
    await runPair(...pair);
  await writeFile(join(out, 'matrix.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser.close();
}
