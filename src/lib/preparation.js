import { PUBLIC_ORIGIN } from './public-origin.js';

export const preparationPath = '/training';
export const programs = [
  { id: 'first-tournament', title: 'Первый турнир', scope: '10 сотрудников · 2 часа', summary: 'Две учебные игры с разбором. Поможем собрать команды из коллег и передадим организатору список составов.', action: 'Организовать игру', prompt: 'Сколько коллег хотят участвовать и когда удобно сыграть?' },
  { id: 'individual', title: 'Персональная тренировка', scope: '1 игрок · 1 час', summary: 'Разберите свой матч с тренером, отработайте выбранный навык и получите упражнение для практики.', action: 'Разобрать матч', prompt: 'Какой эпизод или навык хотите разобрать?' },
  { id: 'team-start', title: 'Сборная к старту', scope: '1 команда · 3 встречи', summary: 'Разбор, тренировка и контрольный матч с подобранным соперником. Капитану — видеоэпизоды с комментариями и план на турнир.', action: 'Подготовить команду', prompt: 'К какому турниру и к какой дате готовится команда?' },
  { id: 'season', title: 'Тренер на сезон', scope: '1 команда · 4 недели', summary: 'Каждую неделю — разбор записи, тренировка и план на следующий тур. В конце цикла — задачи на следующий месяц.', action: 'Запросить тренера', prompt: 'Когда ближайшая игра и в какие дни удобно тренироваться?' },
];

export const gameChoices = ['CS2', 'Dota 2', 'Другая дисциплина'];

export function preparationHref(program, { discipline, source, map } = {}) {
  const params = new URLSearchParams();
  if (discipline) params.set('game', discipline === 'Counter-Strike 2' ? 'CS2' : discipline);
  if (source) params.set('from', source);
  if (map) params.set('map', String(map));
  return preparationPath + (params.size ? '?' + params : '') + (program ? '#' + program : '');
}

export function readPreparationContext(search, hash) {
  const params = new URLSearchParams(search);
  const from = params.get('from') || '';
  const game = params.get('game') || '';
  const match = /^\/tournaments\/[a-z0-9-]+\/matches\/[a-z0-9-]+$/.test(from);
  const team = /^\/teams\/[a-z0-9-]+$/.test(from);
  const tournament = /^\/tournaments\/[a-z0-9-]+\?section=(info|participants)$/.test(from);
  const calendar = /^\/tournaments\/[a-z0-9-]+\/matchday\?date=(?:\d{4}-\d{2}-\d{2}|undated)$/.test(from);
  const backLabel = [
    [match, 'Вернуться к матчу'],
    [team, 'Вернуться к команде'],
    [tournament, 'Вернуться к турниру'],
    [calendar, 'Вернуться к игровому дню'],
    [from === '/partners#cs2-case', 'Вернуться к кейсу'],
    [from === '/' || from === '/corporate', 'Вернуться на главную'],
  ].find(([matches]) => matches)?.[1] || '';
  const map = match && /^[1-9]\d?$/.test(params.get('map') || '') ? params.get('map') : '';
  const back = backLabel ? from + (map ? '?map=' + map + '#mc-stats-title' : '') : '';
  return {
    program: programs.find((item) => '#' + item.id === hash)?.id || '',
    game: gameChoices.includes(game) ? game : '',
    link: team || match ? new URL(back, PUBLIC_ORIGIN).href : '',
    back, backLabel,
  };
}

export function preparationMessage({ program, game, contact, link, details }) {
  const title = programs.find((item) => item.id === program)?.title || 'Помогите подобрать';
  return ['Здравствуйте! Хочу узнать стоимость и расписание подготовки к турниру.',
    'Программа: ' + title, 'Дисциплина: ' + game,
    link.trim() && 'Матч или команда: ' + link.trim(),
    details.trim() && 'Детали: ' + details.trim(),
    contact.trim() && 'Для связи: ' + contact.trim(),
  ].filter(Boolean).join('\n');
}
