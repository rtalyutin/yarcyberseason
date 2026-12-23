import { volumeTable } from '../api/ycs/volumes.js';
import { projectContent } from '../data/project-content.js';
export const { games, sizes, modes, broadcasts, version } = volumeTable;
// In a rollback the full dictionary still decodes shared links and messages.
const legacyGames = new Set(['cs2-5', 'cs2-2', 'dota2-5', 'dota2-mid', 'tanks-3', 'fc', 'tekken']);
export const availableGames =
  typeof __YCS_EXTENDED_GAMES__ !== 'undefined' && !__YCS_EXTENDED_GAMES__
    ? Object.fromEntries(Object.entries(games).filter(([id]) => legacyGames.has(id)))
    : games;
export const gameLabel = (game) => game.title + ' · ' + game.platform;
export const exclusions = 'Призовой фонд, командировки и эксклюзивная аренда площадки оплачиваются отдельно';
export const services = {
  staff: {
    title: 'Турнир для сотрудников',
    short: 'Для сотрудников',
    body: 'Сверим участников и правила замен с вашей компанией. Организуем приём заявок, отборы, жеребьёвку, игры по группам, судейство и финал. Подготовим расписание и результаты.',
    hint: 'Желаемые даты, часовой пояс, город и особенности участия коллег',
  },
  expo: {
    title: 'Стенд на конференции',
    short: 'На конференции',
    body: 'Подберём игру для коротких матчей и дуэлей. Организуем очередь и смену участников, привезём игровые места, экраны и периферию. Заранее согласуем размеры зоны, электропитание и подключение к сети.',
    hint: 'Место и часы работы, площадь стенда, желаемая дисциплина и ожидаемый поток гостей',
  },
  mall: {
    title: 'Мероприятие в ТРЦ',
    short: 'В торговом центре',
    body: 'Подготовим игровую зону для гостей, проведём отборы и финал. Согласуем оформление и размещение техники, соберём команду судей, администраторов и ведущих.',
    hint: 'Город, площадка, доступное время и число игровых мест или ожидаемый поток',
  },
  stream: {
    title: 'Освещение турнира',
    short: 'Трансляция',
    body: 'Соберём комментаторскую команду, подготовим игровые сцены, титры, счёт и эфирную графику. Для студийного формата добавим ведущего и аналитика. Запись и монтаж обсудим отдельно.',
    hint: 'Дисциплина, расписание, число параллельных эфиров, графика и нужные элементы студии',
  },
  training: { title: 'Подготовка к турниру', short: 'Подготовка' },
  support: { title: 'Поддержка турнира', short: 'Партнёрство' },
};
export const initialOrder = {
  service: 'staff',
  game: 'cs2-5',
  count: '8',
  mode: 'online',
  broadcast: 'stream',
  example: '',
};
const valid = (map, value, fallback) => (Object.hasOwn(map, value) ? value : fallback);
export const validCount = (value) => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
export function readOrder(search, examples = []) {
  const q = new URLSearchParams(search);
  // Only an absent parameter means "use the default". Keep errors across reloads.
  function single(name, accepts) {
    const values = q.getAll(name);
    if (!values.length) return initialOrder[name];
    return values.length === 1 && accepts(values[0]) ? values[0] : '';
  }
  return {
    service: valid(services, q.get('service'), initialOrder.service),
    game: single('game', (id) => Object.hasOwn(games, id)),
    count: single('count', validCount),
    mode: valid(modes, q.get('mode'), initialOrder.mode),
    broadcast: valid(broadcasts, q.get('broadcast'), initialOrder.broadcast),
    example: examples.find((item) => item.id === q.get('example'))?.id || '',
  };
}
export function orderHref({ service, game, count, mode, broadcast, example }) {
  const params = new URLSearchParams();
  if (Object.hasOwn(services, service)) params.set('service', service);
  if (service === 'staff') {
    params.set('game', valid(games, game, ''));
    params.set('count', validCount(count) ? count : '');
    if (Object.hasOwn(modes, mode)) params.set('mode', mode);
    if (Object.hasOwn(broadcasts, broadcast)) params.set('broadcast', broadcast);
    if (example && /^[a-z0-9-]+$/.test(example)) params.set('example', example);
  }
  return '/corporate' + (params.size ? '?' + params : '') + '#order';
}
export function selection(order) {
  const { game, count, mode, broadcast } = order;
  if (
    order.service !== 'staff' ||
    !Object.hasOwn(games, game) ||
    !Object.hasOwn(modes, mode) ||
    !Object.hasOwn(broadcasts, broadcast) ||
    !validCount(count)
  )
    return null;
  return { game, count: Number(count), mode, broadcast, version };
}
export function estimate(choice) {
  if (
    !choice ||
    choice.version !== version ||
    !Object.hasOwn(sizes, choice.count) ||
    !Object.hasOwn(availableGames, choice.game) ||
    !Object.hasOwn(modes, choice.mode) ||
    !Object.hasOwn(broadcasts, choice.broadcast)
  )
    return null;
  const { game, count, broadcast, mode } = choice;
  const { roster, platform } = games[game],
    size = sizes[count];
  return {
    people: roster * count,
    platform,
    matches: size.matches,
    days: size.days,
    onsiteDays: mode === 'online' ? 0 : mode === 'playoffs' ? size.playoffDays : size.days,
    streamed: broadcast === 'none' ? 0 : size.streamed,
    preliminary: count === 32,
  };
}
export const coverage = (choice) =>
  choice.broadcast === 'none'
    ? 'Трансляция не требуется.'
    : 'В эфире один матч каждого тура группы и весь плей-офф.' +
      (choice.broadcast === 'studio' ? ' В студии работают ведущий и аналитик.' : '');
export function permittedQuote(quote, now = Date.now()) {
  const amount = (s) => typeof s === 'string' && /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(s) && /[1-9]/.test(s);
  if (
    !quote ||
    quote.currency !== 'RUB' ||
    quote.preliminary !== true ||
    typeof quote.validUntil !== 'string' ||
    !(Date.parse(quote.validUntil) > now) ||
    typeof quote.terms !== 'string' ||
    !quote.terms.trim() ||
    typeof quote.version !== 'string' ||
    !/^[a-z0-9][a-z0-9-]{0,127}$/.test(quote.version)
  )
    return null;
  const fields = [
    'status',
    'version',
    'currency',
    'terms',
    'preliminary',
    'validUntil',
    ...(quote.status === 'amount' ? ['amount'] : ['lower', 'upper']),
  ];
  if (Object.keys(quote).some((key) => !fields.includes(key))) return null;
  if (quote.status === 'amount' && amount(quote.amount)) return quote;
  const minor = (s) => BigInt(s.split('.')[0]) * 100n + BigInt((s.split('.')[1] || '').padEnd(2, '0'));
  if (
    quote.status === 'range' &&
    amount(quote.lower) &&
    amount(quote.upper) &&
    minor(quote.lower) <= minor(quote.upper)
  )
    return quote;
  return null;
}
export function rubles(amount) {
  const [whole, fraction = ''] = amount.split('.');
  return (
    BigInt(whole).toLocaleString('ru-RU') +
    (fraction && !/^0+$/.test(fraction) ? ',' + fraction.padEnd(2, '0') : '')
  );
}
export const priceLabel = (quote) =>
  (quote.status === 'amount' ? rubles(quote.amount) : rubles(quote.lower) + '–' + rubles(quote.upper)) + ' ₽';
export function priceTerms(quote) {
  const until = new Date(quote.validUntil).toLocaleString('ru-RU', {
    timeZone: 'Europe/Moscow',
    dateStyle: 'short',
    timeStyle: 'short',
  });
  return (
    'Предварительная стоимость ' +
    priceLabel(quote) +
    '. ' +
    quote.terms +
    ' Версия ' +
    quote.version +
    ' действует до ' +
    until +
    ' МСК.'
  );
}
export function brief(order, note = '', offer = null, example = null, now = Date.now()) {
  const service = services[order.service];
  if (!service || !service.body) return '';
  const lines = ['Здравствуйте! Меня интересует услуга ЯКС «' + service.title + '».'];
  const c = selection(order);
  if (c) {
    const game = games[c.game],
      volume = estimate(c);
    if (example) lines.push('Ориентир — ' + example.title + ' (' + example.dates.display + ').');
    lines.push(
      gameLabel(game) + ' · ' + (game.roster === 1 ? 'Участников' : 'Команд') + ' — ' + c.count + '.',
      modes[c.mode] + ' · ' + broadcasts[c.broadcast] + '.',
    );
    if (volume) {
      if (game.roster > 1) lines.push('Игроков без запасных — ' + volume.people + '.');
      lines.push(
        'Матчей — ' +
          volume.matches +
          ', игровых дней — ' +
          volume.days +
          ', на площадке — ' +
          volume.onsiteDays +
          ', матчей в эфире — ' +
          volume.streamed +
          '.',
        coverage(c),
      );
      if (volume.preliminary) lines.push('Сетка предварительная.');
      const current = permittedQuote(offer, now);
      lines.push(current ? priceTerms(current) : 'Прошу уточнить стоимость.');
    } else lines.push('Нужен индивидуальный сценарий и расчёт стоимости.');
    lines.push(exclusions + '.');
  } else {
    if (order.service === 'staff' && Object.hasOwn(games, order.game))
      lines.push(gameLabel(games[order.game]) + '.');
    lines.push('Прошу предложить индивидуальный сценарий и стоимость.');
  }
  if (note.trim()) lines.push('', note.trim());
  return lines.join('\n');
}
// Limit the prefilled deep link, never truncate the original text.
// A browser never transmits these strings to the site's backend.
export function outgoing(message, subject = 'Заказ турнира ЯКС', max = 4096) {
  const text = message.toWellFormed ? message.toWellFormed() : message;
  const encoded = encodeURIComponent(text);
  const telegram = projectContent.contactTelegramUrl;
  const mail = 'mailto:' + projectContent.contactEmail;
  const prefix = mail + '?subject=' + encodeURIComponent(subject);
  const telegramUrl = telegram + '?text=' + encoded,
    mailUrl = prefix + '&body=' + encoded;
  return {
    telegram: telegramUrl.length <= max ? telegramUrl : telegram,
    mail: mailUrl.length <= max ? mailUrl : prefix,
    copy: telegramUrl.length > max || mailUrl.length > max,
  };
}
