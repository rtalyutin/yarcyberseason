import { legacyServer, previousAuth } from './ycs-legacy.mjs';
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
import { getTournamentModel, matchPhaseLabel } from '../src/lib/tournament.js';
import { flattenMatches, matchKey } from '../src/lib/community.js';
import { getMatchdayModel } from '../src/lib/matchday.js';

const [apiRoot, oldApi, oldWeb, out, dir] = process.argv.slice(2).map((p) => resolve(p));
assert.ok(
  out,
  'Specify API root, previous compiled API and WEB client, results directory and optionally current WEB client.',
);
const load = (root, name) => import(pathToFileURL(join(root, name)).href);
const { demonstration } = await load(apiRoot, 'test/ycs-stand.ts');
const origin = 'http://127.0.0.1:4173',
  api = 'http://127.0.0.1:4174';
const dota = 'dota2-autumn-2026',
  target = '/tournaments/pilot/matches/upper-1';
const expected = JSON.parse(await readFile(join(apiRoot, 'docs/ycs/baseline.json'))).client;
const report = [];
const settings =
  process.env.YCS_TEST_FEATURES === '1' ? (await load(apiRoot, 'test/ycs-demo-config.ts')).features() : {};
async function prepare() {
  const local = structuredClone(catalogInput(1));
  const stand = await demonstration(local, { origin, port: 4174, compiled: true, settings });
  return {
    ...stand,
    async closeRegistration() {
      // Only a copy of the input is changed. The external form is never requested.
      const event = local.events.find((e) => e.tournament.id === 'mir-tankov-3x3-2026').tournament;
      event.status = 'registration_closed';
      event.statusLabel = 'Регистрация закрыта';
      delete event.primaryAction;
      await stand.advance(5);
    },
  };
}
const capture = async (page, name) =>
  page.screenshot({ path: join(out, name + '.png'), animations: 'disabled' });
await mkdir(out, { recursive: true });
async function inspectRendered(page, fixtures) {
  // Read every pre-rendered card, including tours encoded inside a flat stage.
  // Parse only the two text fragments, keeping the HTML inert.
  const cards = [];
  for (const match of fixtures) {
    const file = join(
      dir || resolve('dist/client'),
      'tournaments',
      match.tournamentSlug,
      'matches',
      match.id,
      'index.html',
    );
    const html = await readFile(file, 'utf8');
    assert.match(html, /data-prerendered="true"/);
    const round = html.match(/<p class="mc-round">([\s\S]*?)<\/p>/)?.[1];
    const score = html.match(/<output class="mc-score"[^>]*>([\s\S]*?)<\/output>/)?.[1];
    assert.ok(round && score, file);
    cards.push([round, score]);
  }
  const visible = await page.evaluate(
    (parts) =>
      parts.map((pair) =>
        pair.map(
          (value) => new DOMParser().parseFromString('<p>' + value + '</p>', 'text/html').body.textContent,
        ),
      ),
    cards,
  );
  for (const [i, match] of fixtures.entries())
    assert.deepEqual(
      visible[i],
      [
        [match.roundTitle, match.bestOf].filter(Boolean).join(' · '),
        match.score ? match.score.join(' : ') : '— : —',
      ],
      matchKey(match.tournamentId, match.id),
    );

  await page.goto(origin + '/matches/');
  const rows = page.locator('.calendar-game');
  await rows.first().waitFor();
  await page.locator('.catalog-notice').waitFor({ state: 'detached' });
  const more = page.locator('.season-section > button.season-button');
  for (let i = 0; i < fixtures.length && (await more.count()); i++) await more.first().click();
  const phases = await rows.evaluateAll((items) =>
    items.map((e) => [e.dataset.match, e.querySelector('.calendar-source span').textContent]),
  );
  const labels = new Map(phases);
  assert.equal(labels.size, fixtures.length);
  assert.equal(labels.size, phases.length);
  for (const match of fixtures) {
    const key = matchKey(match.tournamentId, match.id);
    assert.equal(labels.get(key), matchPhaseLabel(match, true), key);
  }
  const first = 'dota2-main-2026/dota-main-group-01';
  assert.match(labels.get(first), /Тур 1 · Группа A/);
  await page.locator('[data-match="' + first + '"] a.calendar-teams').click();
  await page.locator('.mc-round').waitFor();
  assert.match(await page.locator('.mc-round').innerText(), /Тур 1 · Группа A/);
  await page.goto(origin + '/tournaments/');
  await page.locator('.directory-list').waitFor();
  return { cards: cards.length, calendar: labels.size };
}
async function inspectTechnicalDeciders(page) {
  const viewport = page.viewportSize();
  for (const [id, width] of [['dota-autumn-swiss-r3-02', 1440], ['lower-4', 390]]) {
    await page.setViewportSize({ width, height: 900 });
    const detail = '/api/ycs/v1/events/' + dota + '/matches/' + id;
    const [response] = await Promise.all([
      page.waitForResponse(r => r.request().method() === 'GET' && new URL(r.url()).pathname === detail),
      page.goto(origin + '/tournaments/' + dota + '/matches/' + id),
    ]);
    assert.equal(response.status(), 200);
    await page.locator('.catalog-notice').waitFor({ state: 'detached' });
    const tiles = page.locator('.mc-map-tile');
    await tiles.nth(2).click();
    await page.locator('.mc-map-tile.is-selected.is-unplayed').waitFor();
    assert.match(await tiles.nth(2).innerText(), /Техническое решение/i);
    assert.match(await page.locator('#mc-map-detail').innerText(), /MVP не начисляется/i);
    assert.equal(await page.locator('.mc-statistics').count(), 0);
    for (const tile of [tiles.nth(0), tiles.nth(1)]) {
      await tile.click();
      await page.locator('.mc-statistics').waitFor();
      assert.equal(await page.locator('.mc-map-numbers').count(), 1);
    }
  }
  await page.setViewportSize(viewport);
}

async function inspectClient(server, page, pair) {
  const transport = createClient({ base: api });
  const path = '/tournaments/' + dota + '/matches/dota-autumn-swiss-r1-04';
  const view = await readSnapshot(path, undefined, transport);
  const projected = projectSnapshot(view);
  const event = projected.find((e) => e.id === dota);
  const fixtures = flattenMatches(projected);
  const published = new Map(fixtures.map((m) => [matchKey(m.tournamentId, m.id), m]));
  assert.equal(published.size, view.matches.length);
  let matchday = 0;
  for (const tournament of projected) {
    for (const m of getMatchdayModel(tournament).matches) {
      const expectedRound = published.get(matchKey(tournament.id, m.id));
      for (const k of ['roundTitle', 'roundId', 'stageTitle', 'stageId'])
        assert.equal(m[k], expectedRound[k]);
      matchday++;
    }
  }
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
    const matchCard = published.get(row.key);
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
      'stageTitle',
      'roundTitle',
      'bestOf',
      'time',
      'date',
    ]) {
      assert.deepEqual(row[field], match[field], row.key + '.' + field);
      assert.deepEqual(matchCard[field], match[field], 'card.' + row.key + '.' + field);
    }
  }
  pair.rendered = { ...(await inspectRendered(page, fixtures)), matchday };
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
  const backend = newApi ? await stand.start() : await legacyServer(oldApi, origin);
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
      pair.public = await inspectClient(backend, guest, pair);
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
      assert.equal(await guest.locator('.mc-outcome-copy p').innerText(), 'Группа');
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
      // The visitor has the old page open during the entire sequence. A
      // rollback must replace its controls even if the catalog version matches.
      await guest.goto(origin + '/tournaments/mir-tankov-3x3-2026?section=info');
      const registration = guest.locator('.mt-tournament a.mt-register');
      await registration.first().waitFor();
      assert.equal(await registration.count(), 2);
      await stand.closeRegistration();
      await stand.restore(4);
      await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
      await guest.locator('.mt-brand').getByText('Регистрация недоступна', { exact: true }).waitFor();
      assert.equal(await guest.locator('a[href*="forms.yandex.ru"]').count(), 0);
      assert.equal(await guest.locator('a[href*="lfg="]').count(), 0);
      assert.equal((await backend.catalog.read()).catalogRevision, 4);
      await stand.advance(5);
      await guest.reload();
      await guest.locator('.mt-brand').getByText('Регистрация закрыта', { exact: true }).waitFor();
      assert.equal(await registration.count(), 0);
      pair.registrationStayedClosed = true;
      await inspectTechnicalDeciders(guest);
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
