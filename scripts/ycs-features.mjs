import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './server.mjs';
import { catalogInput } from './ycs-catalog.mjs';
import { watchPrivacy } from './ycs-privacy.mjs';
import { inspectPage, checkAudit, auditVersion } from './ycs-audit.mjs';

const apiRoot = resolve(process.argv[2] || '../Tg-mcp');
const output = resolve(process.argv[3] || 'dist/ui-features');
const groups = process.argv.slice(4);
const enabled = (key) => groups.length === 0 || groups.includes(key);
await mkdir(output, { recursive: true });
const load = (path) => import(pathToFileURL(join(apiRoot, path)).href);
const { demonstration } = await load('test/ycs-stand.ts');
const { features } = await load('test/ycs-demo-config.ts');
const origin = 'http://127.0.0.1:4173',
  api = 'http://127.0.0.1:4174';
const { report, lce } = await load('test/ycs-edit-fixture.ts');
const { generation, simulate } = await load('test/ycs-provider-fixture.ts');
const input = catalogInput(1);
const { isolatedMedia } = await load('test/ycs-fixture.ts');
const stand = await demonstration(input, {
  mediaStore: isolatedMedia(),
  origin,
  port: 4174,
  settings: { ...features(), ...(enabled('editorial') ? { generation: generation() } : {}) },
  provider: enabled('editorial') ? simulate : null,
  compiled: true,
});
const backend = await stand.start();
const web = await startApp({ directory: resolve('dist/client'), host: '127.0.0.1', port: 4173 });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 940 },
  reducedMotion: 'reduce',
  locale: 'ru-RU',
  timezoneId: 'Europe/Moscow',
});
context.setDefaultTimeout(7500);
const guest = await context.newPage(),
  org = await context.newPage();
const privacy = watchPrivacy({
  context,
  api,
  auth: backend.auth,
  httpServer: backend.httpServer,
  pages: [guest, org],
});
const errors = [],
  checks = [],
  accessibility = [];
const auditEnabled = process.env.YCS_TEST_ACCESSIBILITY === '1';
let lost = false;
const ids = [],
  external = [];
const synthetic = '@synthetic_demo';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const screenshot = async (page, key) => {
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  checks.push({ key, overflow });
  if (overflow > 1) errors.push([key, overflow]);
  await page.screenshot({ path: join(output, key + '.png'), animations: 'disabled' });
  if (auditEnabled && !key.startsWith('failure-')) accessibility.push(await inspectPage(page, key));
};
async function login() {
  await org.goto(origin + '/orgs');
  await org.getByLabel('Логин').fill(backend.auth.login);
  await org.getByLabel('Пароль').fill(backend.auth.password);
  await button(org, 'Войти').click();
  await org.locator('tbody a[href*="/matches/"]').first().waitFor();
}
const logout = async () => {
  await button(org, 'Выйти').click();
  await button(org, 'Войти').waitFor();
  assert.ok(!(await org.content()).includes(synthetic));
  await privacy.checkStorage(org);
};
const noLeak = async (page) => {
  assert.ok(!page.url().includes('synthetic_demo'));
  assert.ok(
    !JSON.stringify(await page.evaluate(() => [localStorage, sessionStorage, history.state])).includes(
      'synthetic_demo',
    ),
  );
};
async function testRequests() {
  const url = '/tournaments/mir-tankov-3x3-2026';
  await guest.goto(origin + '/tournaments');
  await guest
    .locator('a[href="' + url + '?section=info&lfg=player#team-request"]')
    .first()
    .click();
  const section = guest.locator('#team-request');
  await section.locator('form').waitFor();
  const send = button(guest, 'Отправить организатору');
  await send.click();
  await section.getByText('Проверьте поля', { exact: true }).waitFor();
  assert.equal(await guest.evaluate(() => document.activeElement.id), 'request-nick');
  assert.equal(await guest.locator('#request-consent').isChecked(), false);
  await screenshot(guest, 'request-errors');
  const fill = async (captain) => {
    if (captain) {
      await guest.locator('#request-team').fill('Ледокол');
      await guest.locator('#request-places').fill('1');
    }
    await guest.locator('#request-nick').fill(captain ? 'Лоцман' : 'Игрок Лис');
    await guest.locator('#request-contact').fill(synthetic);
    await guest.locator('#request-role').fill('Поддержка');
    await guest.locator('#request-availability').fill('После 18 часов');
    await guest.locator('#request-termsAccepted').check();
    await guest.locator('#request-consent').check();
  };
  await fill(false);
  await noLeak(guest);
  lost = true;
  await send.click();
  await button(guest, 'Повторить отправку').waitFor();
  assert.equal(await guest.locator('#request-contact').inputValue(), synthetic);
  await button(guest, 'Повторить отправку').focus();
  await guest.keyboard.press('Enter');
  await section.locator('.req-receipt').waitFor();
  assert.ok(ids[0] && ids[0] === ids[1]);
  await noLeak(guest);
  assert.ok(!(await guest.content()).includes(synthetic));
  await button(guest, 'Вернуться к условиям').click();
  await guest.setViewportSize({ width: 360, height: 800 });
  await button(guest, 'Ищем игрока').evaluate((el) =>
    el.scrollIntoView({ behavior: 'instant', block: 'center' }),
  );
  await button(guest, 'Ищем игрока').click();
  await fill(true);
  await guest
    .locator('#request-team')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await screenshot(guest, 'captain-360');
  await send.click();
  await section.locator('.req-receipt').waitFor();
  assert.equal(await section.locator('a[href*="forms.yandex.ru"]').count(), 1);
  await guest.setViewportSize({ width: 1440, height: 940 });
  assert.ok(!external.some((u) => u.includes('forms.yandex.ru')));
  await login();
  await button(org, 'Подбор').click();
  await org.getByLabel('Турнир для подбора').selectOption('mir-tankov-3x3-2026');
  const list = org.locator('.desk-list');
  const captain = list.getByText('Ледокол', { exact: false });
  await captain.waitFor();
  assert.ok(!(await list.innerText()).includes(synthetic));
  await org.getByLabel('Ник, команда или номер').fill('лЕДоко');
  assert.equal(await list.locator('li').count(), 1);
  await org.getByLabel('Ник, команда или номер').clear();
  await captain.click();
  await org.getByText(synthetic, { exact: true }).waitFor();
  await button(org, 'Отметить кандидата').click();
  await org.getByLabel('Проверенный код участника').fill('verified-synthetic');
  await org.getByLabel('Личность проверена', { exact: false }).check();
  await button(org, 'Подтвердить место').click();
  await org.getByText('Напомните капитану', { exact: false }).waitFor();
  await privacy.checkStorage(org);
  await screenshot(org, 'queue-confirmed');
  await org.getByLabel('Основание отмены').selectOption('changed_plans');
  await button(org, 'Отменить связь').click();
  await button(org, 'Отметить кандидата').waitFor();
  await list.getByText('Игрок Лис').click();
  await org.getByText('Исправить после проверки').click();
  await org.locator('#request-nick').fill('Игрок Лис 2');
  await org.getByLabel('Обращение проверено', { exact: false }).check();
  await button(org, 'Сохранить исправление').click();
  await list.getByText('Игрок Лис 2').waitFor();
  await org.getByText('Оформить отзыв').click();
  await org.getByLabel('Проверил заявителя', { exact: false }).check();
  await button(org, 'Отозвать обращение').click();
  await list.getByText('Обращение отозвано').waitFor();
  await noLeak(org);
  assert.ok(!(await org.content()).includes(synthetic));
  await org.setViewportSize({ width: 360, height: 800 });
  await screenshot(org, 'queue-360');
  await org.setViewportSize({ width: 1440, height: 940 });
  await logout();
  console.log(
    'LFG confirmed: lost reply, one receipt, no leak, proposal, confirmation, cancellation, correction, erasure and logout.',
  );
}
async function testOrder() {
  const priceFixture = (await load('test/ycs-price-fixture.ts')).priceFixture;
  const { checkPrices } = await load('src/ycs/price.ts');
  backend.catalog.prices = checkPrices(priceFixture()).source;
  const sensitive = 'Уточните + эфир & #афиша';
  const posts = [];
  const log = (r) => {
    if (r.method() === 'POST') {
      posts.push(r.url());
      if (r.url() === api + '/api/ycs/v1/quote') {
        assert.deepEqual(Object.keys(r.postDataJSON()).sort(), [
          'broadcast',
          'count',
          'game',
          'mode',
          'version',
        ]);
      }
    }
    if (decodeURI(r.url()).includes('афиша') || r.postData()?.includes('афиша'))
      errors.push('commercial text left the browser');
  };
  guest.on('request', log);
  await guest.goto(origin + '/');
  await guest.evaluate(() => localStorage.setItem('ycs-theme', 'dota2'));
  await guest.goto(origin + '/matches');
  await guest.locator('.site-shell[data-theme=dota2]').waitFor();
  await guest.getByRole('link', { name: 'Заказать турнир', exact: true }).click();
  await guest.locator('#order .order-price strong').filter({ hasText: '₽' }).waitFor();
  const stats = guest.locator('.order-stats dd');
  assert.deepEqual(await stats.allTextContents(), ['40', '23', '8', '0', '8']);
  await screenshot(guest, 'order-1440');
  await guest.goBack();
  await guest.locator('.site-shell[data-theme=dota2] .calendar-page').waitFor();
  await guest.goto(origin + '/corporate');
  const dialog = guest.getByRole('dialog', { name: 'Обсудить свой турнир' });
  await guest.getByRole('link', { name: 'Обсудить свой турнир' }).first().click();
  await dialog.waitFor();
  await guest.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  const trial = guest.locator('.operator-case').filter({ hasText: 'Лига цифровой экономики' });
  await trial.waitFor();
  assert.match(await trial.innerText(), /5 команд · 13 матчей/);
  assert.match(await trial.innerText(), /Финал BO5/);
  await trial.getByText('Провести похожий').click();
  await guest.getByText('Нужен индивидуальный сценарий', { exact: true }).waitFor();
  const count = guest.locator('#order-count');
  assert.equal(await count.inputValue(), '5');
  const text = guest.getByLabel('Текст обращения', { exact: true });
  assert.match(await text.inputValue(), /Лига цифровой экономики/);
  await count.fill('24');
  assert.doesNotMatch(await text.inputValue(), /₽|Матчей —|Дней на/);
  const game = guest.getByLabel('Игра и формат', { exact: true });
  const select = async (name) =>
    guest
      .locator('#order label')
      .filter({ has: guest.locator('input[type=radio]') })
      .filter({ hasText: name })
      .first()
      .click();
  await game.selectOption('tanks-3');
  await button(guest, '16').click();
  await select('Очный плей-офф');
  await select('Со студией');
  await guest.locator('.order-price strong').filter({ hasText: '₽' }).waitFor();
  assert.deepEqual(await stats.allTextContents(), ['48', '94', '24', '14', '24']);
  const amount = await guest.locator('.order-price strong').innerText();
  assert.ok((await text.inputValue()).includes(amount));
  await game.selectOption('tekken');
  await button(guest, '4').click();
  await select('Весь турнир очно');
  await select('Без эфира');
  assert.deepEqual(await stats.allTextContents(), ['4', '9', '6', '6', '0']);
  await game.selectOption('dota2-mid');
  await button(guest, '32').click();
  await select('Очный плей-офф');
  await select('С эфиром');
  assert.deepEqual(await stats.allTextContents(), ['32', '350', '50', '30', '50']);
  await guest.locator('.order-warning').waitFor();
  await guest.locator('.order-price strong').filter({ hasText: '₽' }).waitFor();
  await guest.locator('#order-note').fill(sensitive);
  const message = await text.inputValue();
  const telegram = guest.getByRole('link', { name: 'Открыть Telegram', exact: true });
  const email = guest.getByRole('link', { name: 'Написать на почту', exact: true });
  assert.equal(new URL(await email.getAttribute('href')).searchParams.get('body'), message);
  assert.equal(new URL(await telegram.getAttribute('href')).searchParams.get('text'), message);
  assert.ok(!decodeURI(guest.url()).includes('афиша'));
  await context.grantPermissions(['clipboard-write', 'clipboard-read'], { origin });
  await button(guest, 'Скопировать').click();
  await button(guest, 'Скопировано').waitFor();
  await guest.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('test');
        },
      },
      configurable: true,
    }),
  );
  await guest.locator('#order-note').fill(sensitive.repeat(130));
  await button(guest, 'Скопировать').click();
  await guest.getByText('Автоматическое копирование', { exact: false }).waitFor();
  assert.ok(!(await telegram.getAttribute('href')).includes('?text'));
  assert.ok((await text.inputValue()).includes(sensitive.repeat(130)));
  await button(guest, 'В торговом центре').click();
  assert.ok(!(await text.inputValue()).includes('₽'));
  await button(guest, 'Подготовка').click();
  assert.equal(await guest.locator('.order-programs a[href^="/training"]').count(), 4);
  await button(guest, 'Партнёрство').click();
  await guest.locator('.order-partnership a[href="/partners"]').waitFor();
  await button(guest, 'Для сотрудников').click();
  await guest.locator('#order-note').fill('');
  await guest.setViewportSize({ width: 360, height: 800 });
  await guest.locator('#order').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await screenshot(guest, 'order-360');
  await guest
    .locator('.order-format')
    .evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await screenshot(guest, 'comparison-360');
  await guest.setViewportSize({ width: 1440, height: 940 });
  assert.ok(posts.every((u) => u === api + '/api/ycs/v1/quote'));
  guest.off('request', log);
  backend.catalog.prices = null;
  console.log(
    'BIZ confirmed: 4 benchmark scenarios, 5 and 24 custom, direct contact preview, clipboard denied, long text and return with the same theme.',
  );
}
async function testCareer() {
  const id = 'dota2-autumn-2026',
    teamId = id + '-team-leto',
    match = 'dota-autumn-swiss-r1-02';
  const nickname = 'ИскательПобедИзЯрославля'.repeat(4);
  const internal = 'private-test-reference';
  const label = (name) => org.locator('.desk').getByLabel(name, { exact: true });
  await org.setViewportSize({ width: 1440, height: 940 });
  await login();
  await button(org, 'Игроки и команды').click();
  await button(org, 'Добавить запись').click();
  await label('Турнир').selectOption(id);
  await label('Спортивный источник').selectOption('test-report');
  await label('Ключ записи у источника').fill(internal);
  await label('Ник в протоколе').fill('Искатель');
  await label('Роль на турнире').fill('Поддержка');
  await label('Команда в источнике').selectOption(teamId);
  await button(org, 'В очередь на проверку').click();
  await label('Вид доказательства').selectOption('match');
  await label('Личность подтверждена').check();
  await label('Факт участия проверен').check();
  await org.getByLabel(new RegExp(match)).check();
  await label('Разрешён показ этого выступления').check();
  await screenshot(org, 'people-review');
  await button(org, 'Сохранить проверку').click();
  await label('Публичный ник').fill(nickname);
  await label('Есть разрешение на публикацию профиля').check();
  await button(org, 'Опубликовать профиль').click();
  const profile = await org.getByText('Проверить публичный профиль', { exact: true }).getAttribute('href');
  await guest.goto(origin + '/players');
  await guest.getByRole('link', { name: new RegExp(nickname) }).click();
  await guest.getByRole('heading', { name: nickname, exact: true }).waitFor();
  assert.equal(new URL(guest.url()).pathname, profile);
  assert.ok(!(await guest.content()).includes(internal));
  await guest.getByLabel('Сезон', { exact: true }).selectOption('autumn-2026');
  await guest.locator('.career-badge').first().waitFor();
  assert.ok(guest.url().includes('season=autumn-2026'));
  await screenshot(guest, 'public-profile');
  await guest.setViewportSize({ width: 360, height: 800 });
  await screenshot(guest, 'public-profile-small');
  await guest.locator('.career-badge').first().click();
  await button(guest, 'Скачать PNG').waitFor();
  const awardUrl = guest.url();
  await screenshot(guest, 'public-award-small');
  await guest.route('**/assets/fonts/DejaVuSans-Bold.ttf', (r) => r.abort());
  await guest.route('**/assets/ycs-logo.jpg', (r) => r.abort());
  await guest.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  );
  await button(guest, 'Текст для Telegram и VK').click();
  const text = await guest.getByLabel('Для копирования').inputValue();
  assert.ok(text.includes(awardUrl) && text.includes(nickname) && !text.includes(internal));
  const pending = guest.waitForEvent('download');
  await button(guest, 'Скачать PNG').click();
  const file = await pending;
  await file.saveAs(join(output, 'certificate.png'));
  const dimensions = await guest
    .evaluate(async (url) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      return [img.width, img.height];
    }, file.url())
    .catch(() => null);
  if (dimensions) assert.equal(dimensions[0], 1200);
  await guest.unroute('**/assets/fonts/DejaVuSans-Bold.ttf');
  await guest.unroute('**/assets/ycs-logo.jpg');
  await guest.goto(origin + '/teams/' + teamId);
  await guest.locator('.career-members a').first().waitFor();
  await screenshot(guest, 'team-season-small');
  await guest.goto(origin + '/tournaments/' + id + '/matches/' + match);
  await guest.locator('.match-people a').first().waitFor();
  await screenshot(guest, 'match-people-small');
  await button(org, 'Рейтинг').click();
  await label('Дисциплина').selectOption('dota2');
  await button(org, 'Подготовить снимок').click();
  await label('Проверены изменения, правила и причины исключений').check();
  await screenshot(org, 'ranking-preview');
  await button(org, 'Опубликовать снимок').click();
  await org.getByText('Текущая версия уже опубликована.').waitFor();
  await guest.goto(origin + '/rankings?type=player&discipline=dota2');
  await guest.locator('.rank-person').filter({ hasText: nickname }).waitFor();
  await guest.getByText('История начислений', { exact: true }).first().click();
  await guest.locator('.rank-history a').first().waitFor();
  assert.ok((await guest.locator('.rank-points').first().innerText()).includes('20'));
  await screenshot(guest, 'ranking-players-small');
  await guest.setViewportSize({ width: 1440, height: 940 });
  await button(guest, 'Команды').click();
  await guest.locator('.rank-points').filter({ hasText: 'Elo' }).first().waitFor();
  await screenshot(guest, 'ranking-teams');
  await button(org, 'Достижения').click();
  await button(org, 'Добавить награду').click();
  await label('Вид награды').selectOption('mvp');
  await label('Турнир').selectOption(id);
  await label('Игрок').selectOption(profile.split('/').pop());
  await label('Основание').selectOption(match);
  await label('Дата награды').fill('2026-10-25');
  await label('Условие и результат').fill('По протоколу серии');
  await label('Опубликованное основание').fill('https://example.org/results');
  await label('Проверены первоисточник, результат и право публикации').check();
  await button(org, 'Опубликовать достижение').click();
  await org.getByText('Достижение опубликовано.').waitFor();
  await guest.goto(origin + '/achievements?kind=mvp');
  await guest.locator('.career-badge').filter({ hasText: nickname }).waitFor();
  await screenshot(guest, 'award-mvp');
  await button(org, 'Снять достижение').click();
  await org.getByText(/Достижение снято/).waitFor();
  await guest.evaluate(() => window.dispatchEvent(new Event('ycs:refresh')));
  await guest.getByText('Достижений пока нет').waitFor();
  await guest.goto(awardUrl);
  await button(guest, 'Скачать PNG').waitFor();
  await button(org, 'Игроки и команды').click();
  await button(org, 'Профили').click();
  await label('Снять профиль и его выступления с показа').check();
  await button(org, 'Снять с публикации').click();
  await org.getByText(/Показ прекращён. Возврат/).waitFor();
  await button(guest, 'Скачать PNG').click();
  await guest.getByText('Достижение недоступно').waitFor();
  for (const path of [
    profile,
    '/rankings?type=player&discipline=dota2',
    '/players',
    '/teams/' + teamId,
    '/tournaments/' + id + '/matches/' + match,
  ]) {
    await guest.goto(origin + path, { waitUntil: 'networkidle' });
    const html = await guest.content();
    assert.ok(!html.includes(nickname) && !html.includes(internal) && !html.includes(profile), path);
  }
  await logout();
  assert.ok(!(await org.content()).includes(internal));
  console.log(
    'ID PRO RATE ACH • confirmed player, historical team and match, rating, PNG fallback, MVP, revalidation after revoke',
  );
}
async function approveRelease(target, name) {
  const root = target.locator('.desk');
  await root.getByLabel('Проверил на компьютере', { exact: true }).check();
  await button(root, 'Телефон').click();
  await root.getByLabel('Проверил на телефоне', { exact: true }).check();
  await root.getByLabel('Сверены числа, имена, единицы и источники').check();
  await root.getByLabel('Подтверждены права на публикацию').check();
  await button(root, name).click();
}
async function testEditorial() {
  const desk = org.locator('.desk');
  const label = (name) => desk.getByLabel(name, { exact: true });
  const title = 'Реванш команды «Нижний Интранет»';
  const slug = 'revenge-lce';
  const url = origin + '/stories/' + slug;
  await org.setViewportSize({ width: 1440, height: 940 });
  await login();
  await button(org, 'Редакция').click();
  await label('Турнир').selectOption(lce);
  await label('Тип факта').selectOption('revenge');
  await desk.locator('.desk-list button').filter({ hasText: title }).click();
  await button(org, 'Подготовить черновик').waitFor();
  await screenshot(org, 'edit-fact');
  assert.ok((await label('Текст истории').inputValue()).includes('19:15'));
  await label('Текст истории').fill('Материал перед проверкой');
  await button(org, 'Подготовить черновик').click();
  await label('Заменить текст в форме этим черновиком').waitFor();
  assert.equal(await label('Текст истории').inputValue(), 'Материал перед проверкой');
  await label('Заменить текст в форме этим черновиком').check();
  await button(org, 'Перенести текст').click();
  const confirmed = await label('Текст истории').inputValue();
  assert.ok(confirmed.includes('7:13 по раундам') && confirmed.includes('3:0 по картам'));
  await label('Адрес истории').fill(slug);
  await label('Текст истории').fill(confirmed.replace('7:13', '7:33'));
  await button(org, 'Сохранить черновик').click();
  await org.getByText('Число без источника · 7:33').waitFor();
  await privacy.checkStorage(org);
  assert.ok(await button(org, 'Опубликовать историю').isDisabled());
  await guest.goto(url);
  await guest.getByText('История недоступна').waitFor();
  assert.ok(!(await guest.content()).includes('7:33'));
  await label('Текст истории').fill(confirmed);
  await button(org, 'Сохранить черновик').click();
  await org.getByText(/Редакция · версия 2/).waitFor();
  await approveRelease(org, 'Опубликовать историю');
  await org.getByText('Открыть на сайте').waitFor();
  await guest.reload();
  await guest.locator('.story-page h1').waitFor();
  assert.equal(await guest.locator('.story-page h1').innerText(), title);
  assert.equal(await guest.locator('.story-sources a').count(), 2);
  const links = await guest.locator('.story-sources a').evaluateAll((nodes) => nodes.map((a) => a.pathname));
  assert.deepEqual(
    links,
    ['lce-group-09', 'lce-final'].map((m) => '/tournaments/' + lce + '/matches/' + m),
  );
  assert.ok(!(await guest.title()).includes('Интранет'));
  await screenshot(guest, 'story-desktop');
  const persisted = await guest.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    return document.querySelector('.story-page h1')?.textContent;
  });
  assert.notEqual(persisted, title);
  await guest.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await guest.locator('.story-page h1').waitFor();
  assert.equal(await guest.locator('.story-page h1').innerText(), title);
  await guest.setViewportSize({ width: 360, height: 800 });
  await screenshot(guest, 'story-small');
  await guest.goto(origin + '/');
  await guest
    .locator('a[href="/stories/' + slug + '"]')
    .first()
    .waitFor();
  await guest.goto(origin + links[1]);
  await guest
    .locator('a[href="/stories/' + slug + '"]')
    .first()
    .waitFor();
  await label('Заголовок').fill('Рабочая правка');
  await button(org, 'Сохранить черновик').click();
  await org.getByText(/На сайте остаётся предыдущая версия/).waitFor();
  await guest.goto(url);
  await guest.locator('.story-page h1').waitFor();
  assert.equal(await guest.locator('.story-page h1').innerText(), title);
  await button(org, 'Снять с публикации').click();
  await org.getByText('История снята с публикации.').waitFor();
  await guest.evaluate(() => window.dispatchEvent(new Event('ycs:refresh')));
  await guest.getByText('История недоступна').waitFor();
  await guest.goto(origin + '/stories');
  await guest.getByText('Здесь пока нет историй').waitFor();
  await logout();
  console.log(
    'EDIT AI • source verification, isolated simulator, human control, correction, release, feeds and withdrawal',
  );
}
async function testMedia() {
  const desk = org.locator('.desk');
  const label = (name) => desk.getByLabel(name, { exact: true });
  const title = 'Полная игра первого раунда',
    part = 'Выигранная драка';
  const tournament = 'dota2-autumn-2026',
    match = 'dota-autumn-swiss-r1-02';
  await org.setViewportSize({ width: 1440, height: 940 });
  await login();
  await button(org, 'Видеотека').click();
  async function prepare(kind, name) {
    await label('Турнир').selectOption(tournament);
    await label('Матч').selectOption(match);
    await label('Вид материала').selectOption(kind);
    await label('Название видео').fill(name);
    await label('Автор или канал').fill('Студия турнира');
    await label('Team Leto').check();
  }
  await prepare('recording', title);
  await label('Ссылка на видео').fill('https://example.org/stage/round-1');
  await label('Длительность').fill('02:05:00');
  await button(org, 'Сохранить материал').click();
  await approveRelease(org, 'Опубликовать видео');
  await desk.getByText('Видео опубликовано.').waitFor();
  await button(org, 'Добавить материал').click();
  await prepare('fragment', part);
  await label('Исходная запись').selectOption({ label: title });
  await label('Начало').fill('01:02:03');
  await label('Конец').fill('01:02:03');
  await button(org, 'Сохранить материал').click();
  await desk.getByText('Конец фрагмента должен быть позже начала.').waitFor();
  await label('Конец').fill('01:03:00');
  await button(org, 'Добавить кастера с источником').click();
  await label('Кастер 1').fill('Комментатор');
  await label('Источник кастера 1').fill('https://example.org/voices');
  await label('Предложить момент редакции').check();
  await button(org, 'Сохранить материал').click();
  await desk.getByLabel('Проверил на компьютере', { exact: true }).waitFor();
  await org.setViewportSize({ width: 360, height: 800 });
  await desk.locator('.video-card').scrollIntoViewIfNeeded();
  await screenshot(org, 'media-preview');
  await approveRelease(org, 'Опубликовать видео');
  await desk.getByText('Видео опубликовано.').waitFor();
  await guest.setViewportSize({ width: 1440, height: 960 });
  await guest.goto(origin + '/broadcasts');
  await guest.getByRole('heading', { name: part, exact: true }).waitFor();
  const area = guest.locator('#records');
  assert.equal(await area.locator('.video-card').count(), 2);
  const filter = (name) => area.getByLabel(name, { exact: true });
  await filter('Команда').selectOption({ label: 'Team Leto' });
  await filter('Кастер').selectOption({ label: 'Комментатор' });
  await area.scrollIntoViewIfNeeded();
  await screenshot(guest, 'videos');
  const location = guest.url();
  assert.ok(location.includes('caster=') && location.includes('teamId='));
  assert.equal(await area.locator('.video-card').count(), 1);
  assert.equal(
    await area.getByRole('link', { name: 'Смотреть', exact: true }).getAttribute('href'),
    'https://example.org/stage/round-1',
  );
  await context.grantPermissions(['clipboard-write', 'clipboard-read'], { origin });
  await button(area, 'Копировать таймкод').click();
  assert.equal(await guest.evaluate(() => navigator.clipboard.readText()), '01:02:03');
  await button(area, 'Поделиться').click();
  const link = await guest.evaluate(() => navigator.clipboard.readText());
  assert.ok(link.startsWith(origin + '/broadcasts?video='));
  await area.getByRole('link', { name: 'Результат матча' }).click();
  await guest.locator('.match-center .video-card').first().waitFor();
  assert.equal(await guest.locator('.match-center .video-card').count(), 2);
  await guest.goBack();
  await guest.getByText(part, { exact: true }).waitFor();
  assert.equal(guest.url(), location);
  assert.equal(await area.locator('.video-card').count(), 1);
  await guest.setViewportSize({ width: 360, height: 800 });
  await guest.goto(link);
  await guest.getByText(part, { exact: true }).waitFor();
  await guest.locator('.video-card').scrollIntoViewIfNeeded();
  await screenshot(guest, 'videos-small');
  await label('Причина снятия').fill('Ссылка недоступна на источнике');
  await button(org, 'Снять видео').click();
  await desk.getByText('Материал снят.').waitFor();
  await guest.evaluate(() => window.dispatchEvent(new Event('ycs:refresh')));
  await guest.getByText('Материал недоступен', { exact: true }).waitFor();
  assert.ok(!(await guest.content()).includes(part));
  await button(area, 'Все записи').click();
  await guest.getByText(title, { exact: true }).waitFor();
  assert.equal(await area.locator('.video-card').count(), 1);
  await logout();
  console.log(
    'VID • full game, interval validation, copy, entity filters, navigation, removal and old endpoints',
  );
}
async function testHall() {
  const desk = org.locator('.desk');
  const label = (name) => desk.getByLabel(name, { exact: true });
  const tournament = 'dota2-autumn-2026',
    match = 'dota-autumn-swiss-r1-02';
  await org.setViewportSize({ width: 1440, height: 940 });
  await guest.setViewportSize({ width: 1440, height: 960 });
  await guest.goto(origin + '/hall-of-fame');
  await guest.getByText('Зал пока пуст').waitFor();
  await login();
  await button(org, 'Зал славы').click();
  const first = 'Игра первого раунда',
    second = 'Голос за сценой';
  async function publish(title, kind) {
    await label('Раздел Зала').selectOption(kind);
    await label('Турнир').selectOption(tournament);
    await label('Матч').selectOption(match);
    await label('Заголовок Зала').fill(title);
    await label('Первоисточник').fill('https://example.org/stage/opening');
    await label('Краткая история').fill(
      'Соперники встретились в первом туре швейцарского этапа. Матч открыл для команды осенний сезон.',
    );
    await label('Team Leto').check();
    await button(org, 'Сохранить историю Зала').click();
    await approveRelease(org, 'Выпустить в Зал славы');
    await desk.getByText('История добавлена в Зал славы.').waitFor();
  }
  await publish(first, 'match');
  await button(org, 'Новая история Зала').click();
  await publish(second, 'story');
  await guest.reload();
  const lead = guest.locator('.hall-exhibit h2');
  await lead.waitFor();
  assert.equal(await lead.textContent(), first);
  await button(desk, 'Выше').last().click();
  await desk.getByText('Порядок сохранён.').waitFor();
  await guest.reload();
  await lead.waitFor();
  assert.equal(await lead.textContent(), second);
  await screenshot(guest, 'hall');
  await guest.locator('.hall-timeline a').filter({ hasText: first }).click();
  assert.equal(await lead.textContent(), first);
  assert.ok(guest.url().includes('story='));
  await guest.setViewportSize({ width: 360, height: 800 });
  await guest.locator('.hall-stage').scrollIntoViewIfNeeded();
  await screenshot(guest, 'hall-small');
  await guest.locator('.hall-exhibit').getByRole('link', { name: 'Открыть матч' }).click();
  const related = guest.locator('.hall-related a');
  await related.first().waitFor();
  assert.equal(await related.count(), 2);
  await related.filter({ hasText: second }).click();
  await lead.waitFor();
  assert.equal(await lead.textContent(), second);
  await button(org, 'Снять с витрины').click();
  await desk.getByText('История снята с витрины.').waitFor();
  await guest.evaluate(() => window.dispatchEvent(new Event('ycs:refresh')));
  await guest.getByText('История недоступна').waitFor();
  await button(guest, 'Открыть все истории').click();
  assert.equal(await lead.textContent(), first);
  assert.equal(await guest.locator('.hall-timeline li').count(), 1);
  await org.setViewportSize({ width: 360, height: 800 });
  await screenshot(org, 'hall-panel');
  await logout();
  console.log('HOF • empty, manual releases, order, related match, direct link, withdrawal and mobile');
}
async function testWebMcp() {
  if (!enabled('editorial')) await stand.advance(2);
  await guest.setViewportSize({ width: 360, height: 800 });
  await guest.addInitScript(() => {
    if (location.pathname !== '/webmcp') return;
    const tools = (window.testingTools = new Map());
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: {
        registerTool(tool, { signal }) {
          tools.set(tool.name, tool);
          if (tool.name === 'ycs_get_match') {
            tool.execute({ tournamentId: 'pilot', matchId: 'upper-1' }).then((result) => {
              if (!signal.aborted) window.testingResult = result;
            });
          }
          signal.addEventListener(
            'abort',
            () => {
              if (tools.get(tool.name) === tool) tools.delete(tool.name);
            },
            { once: true },
          );
        },
      },
    });
  });
  const read = async (version) => {
    await guest.evaluate(() => window.dispatchEvent(new Event('ycs:refresh')));
    await guest.waitForFunction((revision) => {
      const result = window.testingResult;
      return (
        window.testingTools?.size === 6 &&
        result?.freshness === 'current' &&
        result.catalogRevision === revision
      );
    }, version);
    const data = await guest.evaluate(() => {
      const tool = window.testingTools.get('ycs_get_match');
      window.previousTool ||= tool;
      return tool.execute({ tournamentId: 'pilot', matchId: 'upper-1' });
    });
    assert.equal(data.ok, true, JSON.stringify(data.error));
    return data.match;
  };
  await guest.goto(origin + '/webmcp');
  const first = await read(2);
  assert.deepEqual(Object.keys(first.broadcastLinks).sort(), ['twitch', 'vk']);
  for (const [off, on] of [
    ['offline', 'online'],
    ['pagehide', 'pageshow'],
  ]) {
    const trigger = (name) =>
      guest.evaluate(
        (key) =>
          window.dispatchEvent(
            key.startsWith('page') ? new PageTransitionEvent(key, { persisted: true }) : new Event(key),
          ),
        name,
      );
    await trigger(off);
    await guest.waitForFunction(() => window.testingResult?.freshness === 'archive');
    assert.deepEqual(await guest.evaluate(() => window.testingResult.match.broadcastLinks), {});
    await trigger(on);
    await guest.waitForFunction(() => window.testingResult?.freshness === 'current');
    assert.deepEqual(
      await guest.evaluate(() => Object.keys(window.testingResult.match.broadcastLinks).sort()),
      ['twitch', 'vk'],
    );
  }
  await stand.advance(3);
  assert.deepEqual((await read(3)).result.score, [2, 1]);
  const stale = await guest.evaluate(() =>
    window.previousTool.execute({ tournamentId: 'pilot', matchId: 'upper-1' }),
  );
  assert.equal(stale.error.code, 'SOURCE_CHANGED');
  assert.ok(!stale.match);
  await stand.advance(4);
  assert.deepEqual((await read(4)).broadcastLinks, {});
  await stand.restore(2);
  assert.deepEqual((await read(2)).broadcastLinks, {});
  await screenshot(guest, 'webmcp-rollback');
  console.log('WebMCP • 6 readers, revision, withdrawn links, detached reader and rollback.');
}
async function testSession() {
  const { entry } = await load('test/ycs-queue-scenario.ts');
  const sent = await backend.send('/api/ycs/v1/requests', undefined, entry());
  assert.equal(sent.status, 200);
  const marker = 'synthetic-contact@example.org';
  const open = async () => {
    const reply = org.waitForResponse(
      (r) => r.url() === api + '/api/orgs/login' && r.request().method() === 'POST',
    );
    await login();
    const token = (await (await reply).json()).token;
    await button(org, 'Подбор').click();
    await org.getByLabel('Турнир для подбора').selectOption('pilot');
    await org.locator('.desk-list').getByText('Лис', { exact: true }).first().click();
    await org.getByText(marker, { exact: true }).waitFor();
    await privacy.checkStorage(org);
    return token;
  };
  const clean = async () => {
    await button(org, 'Войти').waitFor();
    assert.ok(!(await org.content()).includes(marker), 'session data survived');
    await privacy.checkStorage(org);
  };
  const token = await open();
  const closed = org.waitForResponse(
    (r) => r.url() === api + '/api/orgs/logout' && r.request().method() === 'POST',
  );
  await org.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await closed;
  await org.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await clean();
  assert.equal((await backend.send('/api/orgs/matches', token)).status, 401);
  const revoked = await open();
  assert.equal((await backend.send('/api/orgs/logout', revoked, {})).status, 204);
  await org.evaluate(() => window.dispatchEvent(new Event('focus')));
  await clean();
  await open();
  await org.clock.setFixedTime(new Date('2026-12-12T18:00:00Z'));
  await org.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await clean();
  await org.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
  await login();
  await org.goto(origin + '/');
  await org.goBack();
  await clean();
  console.log(
    'Q11 • session cleared on pagehide, browser back, revocation and expiry without automatic replays.',
  );
}
try {
  await context.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (![origin, api].includes(url.origin)) {
      external.push(url.href);
      return route.abort();
    }
    if (url.href.includes('synthetic_demo')) errors.push('request contact leaked');
    if (url.pathname.startsWith('/api/ycs/') && req.headers().authorization)
      errors.push('private header in public request');
    if (url.pathname === '/api/ycs/v1/requests' && req.method() === 'POST') {
      ids.push(req.postDataJSON().requestId);
      if (lost) {
        lost = false;
        const response = await route.fetch({ timeout: 5000 });
        if (response.status() !== 200) errors.push(['save', response.status()]);
        return route.abort();
      }
    }
    return route.continue();
  });
  for (const page of [guest, org]) {
    page.on('response', (r) => {
      if (r.url().endsWith('/requests')) console.log('intake', r.status());
    });
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
    page.on('console', (m) => {
      if (/Minified React error/.test(m.text())) errors.push(m.text().slice(0, 150));
    });
    await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
  }
  if (enabled('lfg')) await testRequests();
  if (enabled('biz')) await testOrder();
  if (enabled('career')) await testCareer();
  if (enabled('editorial')) {
    // The operator case is the real 5-team programme. The two-match newsroom exercise
    // starts in a separate catalog revision and is imported through the same writer.
    input.events = input.events.map((e) => (e.tournament.id === lce ? report().events[0] : e));
    await stand.advance(2);
    await testEditorial();
  }
  if (enabled('media')) await testMedia();
  if (enabled('hall')) await testHall();
  if (enabled('privacy')) await testSession();
  if (enabled('webmcp')) await testWebMcp();
  for (const page of [guest, org]) {
    // A single group may only exercise one tab. Storage APIs require an origin.
    if (page.url() === 'about:blank') await page.goto(origin + '/');
  }
  const audit = await privacy.finish(resolve('dist/client'));
  console.log('Privacy checks', audit);
  await writeFile(join(output, 'privacy.json'), JSON.stringify(audit, null, 2) + '\n');
  assert.deepEqual(errors, []);
  if (auditEnabled) checkAudit(accessibility);
} catch (error) {
  console.log('Runtime errors', errors, ids.length, error.message.slice(0, 800));
  for (const [key, page] of Object.entries({ guest, org }))
    await screenshot(page, 'failure-' + key).catch(() => {});
  throw error;
} finally {
  await writeFile(
    join(output, 'features.json'),
    JSON.stringify(
      { checks, errors, ...(auditEnabled ? { axe: auditVersion, accessibility } : {}) },
      null,
      2,
    ) + '\n',
  );
  await browser.close();
  await web.stop();
  await backend.close();
}
