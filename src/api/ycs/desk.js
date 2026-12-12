import { useState, useRef, useEffect, useCallback } from 'react';
import { client, requestId, failure } from './transport.js';

const messages = {
  invalid_exhibit:'Проверьте сезон, участников, источник и факты для выбранного раздела.',
  lineup_required:'Подтвердите исторический состав по источнику турнира.',
  quote_required:'Сверьте цитату и время с записью.',
  invalid_position:'Обновите порядок и выберите доступное место.',
  legacy_unavailable: 'Нет связи с источником клипов. Проверьте прежнюю версию перед отзывом.',
  invalid_video: 'Проверьте ссылку, таймкод, карту, участников и источник для каждого кастера.',
  duplicate_video: 'Этот адрес и интервал уже есть в видеотеке. Откройте запись и дополните её связи.',
  permanent_binding: 'Вид и игра закреплены за этим материалом. Создайте новую запись для другой игры.',
  unsafe_text: 'Уберите ссылки, контакты и разметку из текста. Источники связываются отдельно.',
  duplicate_story: 'Материал с таким адресом или набором фактов уже есть. Откройте его для правки.',
  permanent_slug: 'Опубликованный адрес сохраняется. Обновите редакцию материала.',
  unverified_claims: 'В тексте остались неподтверждённые утверждения. Сверьте материал с протоколом.',
  invalid_slug: 'Укажите постоянный адрес латиницей, цифрами и дефисами.',
  budget_exceeded: 'Стоимость превысила лимит одной операции. Сократите набор фактов.',
  budget_exhausted: 'Остаток бюджета не покрывает максимальные расходы. Можно продолжить вручную.',
  input_too_large: 'Выберите меньше фактов для подготовки.',
  generation_unavailable: 'Интеграция отключена. Ручной ввод доступен.',
  editorial_unavailable: 'Выпуск не согласован в CFG-EDIT.',
  facts_not_allowed: 'Выбранный тип фактов не разрешён для подготовки в CFG-AI.',
  identity_conflict: 'Проверьте основную запись и действующие связи.',
  duplicate_appearance: 'Выступления в этом турнире уже пересекаются. Сверьте обе истории.',
  overlapping_teams: 'Обе команды играли в одном событии. Объединение недоступно.',
  invalid_evidence: 'Не подтверждён источник. Проверьте ссылку, участника и результат матча.',
  identity_required: 'Подтвердите личность перед назначением выступления.',
  appearance_not_verified: 'Нужен подтверждённый факт игры. Проверьте матчи и тип источника.',
  no_eligible_appearance: 'У игрока нет проверенного и разрешённого к показу выступления.',
  unverified_team: 'Выберите подтверждённую команду турнира.',
  ranking_rules_unavailable: 'Для этой дисциплины ещё нет утверждённых правил CFG-ELO.',
  metric_not_allowed: 'Показатель не разрешён в CFG-ID.',
  photo_not_approved: 'Нет подтверждения прав на фотографию.',
  source_not_allowed: 'Этот источник не утверждён в CFG-ID.',
  revision_conflict: 'Данные изменились в другой вкладке. Сверьте версии перед продолжением.',
  related_changed: 'Изменились связанные обращения. Обновите список для сверки.',
  source_changed: 'Изменился источник. Загрузите актуальную версию.',
  wrong_cursor: 'Очередь обновилась. Загрузите её заново.',
  idempotency_conflict: 'Эта операция уже использована. Сначала обновите данные.',
  too_many_requests: 'Слишком много попыток. Повторите позже.',
  body_too_large: 'Превышен размер запроса. Сократите текст.',
  candidate_busy: 'Игрок уже участвует в подборе. Сначала проверьте текущее решение.',
  already_assigned: 'Участник с этим проверенным кодом уже в команде.',
  no_vacancies: 'Все места уже заняты.',
  pair_changed: 'Эту пару уже обработали. Проверьте обе заявки.',
  below_confirmations: 'Сначала отмените лишние подтверждения.',
  withdrawn: 'Обращение уже отозвано.',
  invalid_capacity: 'Число мест не подходит для формата турнира.',
  data_approval_required: 'Изменились условия обработки данных. Сверьте права доступа в CFG-DATA и CFG-LFG.',
  intake_closed: 'Приём закрыт. Новые назначения недоступны.',
  not_found: 'Запись больше недоступна.',
  invalid_body: 'Проверьте обязательные поля, ссылки и формат значений.',
  forbidden: 'У вас нет права на эту операцию.',
};
export const deskMessage = (error) =>
  (messages[error.code] ||
    (error.status === 409
      ? 'Конфликт версий. Проверьте актуальные данные.'
      : error.status === 422
        ? 'Проверьте обязательные поля и ограничения.'
        : error.status === 503
          ? 'Сервис временно недоступен. Повторите запрос.'
          : 'Не удалось получить ответ. Проверьте подключение.')) +
  (error.currentRevision != null ? ' Текущая версия ' + error.currentRevision + '.' : '') +
  (error.operationId ? ' Код операции ' + error.operationId + '.' : '');

export async function collect(read, operation, query = {}, field = 'items') {
  const items = [],
    seen = new Set();
  let revision, cursor, first;
  do {
    const page = await read(operation, { query: { ...query, revision, cursor } });
    first ||= page;
    if (!Array.isArray(page[field]) || seen.has(page.nextCursor)) throw failure('invalid_page');
    if (revision && revision !== page.revision) throw failure('source_changed', 409);
    revision = page.revision;
    cursor = page.nextCursor;
    seen.add(cursor);
    items.push(...page[field]);
  } while (cursor);
  return { ...first, [field]: items, nextCursor: null };
}
// No private cache. A new read tears down its predecessor and all session-local state
// is destroyed on navigation. A lost write keeps its operation ID only until resolved.
export function useDesk(token, onExpire) {
  const expire = useRef(onExpire),
    request = useRef(null),
    mutation = useRef(null),
    last = useRef(null);
  expire.current = onExpire;
  const [busy, setBusy] = useState(false),
    [reading, setReading] = useState(false);
  const [error, setError] = useState(''),
    [info, setInfo] = useState('');
  const [conflict, setConflict] = useState(false);
  useEffect(
    () => () => {
      request.current?.abort();
      mutation.current?.abort();
      last.current = null;
    },
    [token],
  );
  const handle = useCallback((error) => {
    if (error.status === 401) {
      expire.current();
      return;
    }
    setError(deskMessage(error));
    setConflict(error.status === 409);
  }, []);
  const load = useCallback(
    async (task, commit, keepMessage = false) => {
      request.current?.abort();
      const controller = (request.current = new AbortController());
      setReading(true);
      if (!keepMessage) {
        setError('');
        setInfo('');
        setConflict(false);
      }
      try {
        const data = await task((operation, opts) =>
          client.private(operation, { ...opts, token, signal: controller.signal }),
        );
        if (!controller.signal.aborted) commit(data);
      } catch (error) {
        if (!controller.signal.aborted) handle(error);
      } finally {
        if (!controller.signal.aborted) setReading(false);
      }
    },
    [token, handle],
  );
  const save = useCallback(
    async (operation, params, body, commit, success = 'Изменения сохранены.') => {
      if (mutation.current) return;
      const controller = (mutation.current = new AbortController());
      request.current?.abort();
      setReading(false);
      setBusy(true);
      setError('');
      setInfo('');
      setConflict(false);
      const signature = JSON.stringify([operation, params, body]);
      if (last.current?.signature !== signature) last.current = { signature, id: requestId() };
      try {
        const result = await client.private(operation, {
          params,
          token,
          body: { ...body, requestId: last.current.id },
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60000)]),
        });
        if (!controller.signal.aborted) {
          last.current = null;
          setInfo(success);
          commit(result);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          if (error.status && error.status < 500 && error.status !== 429) last.current = null;
          handle(error);
        }
      } finally {
        if (!controller.signal.aborted) setBusy(false);
        mutation.current = null;
      }
    },
    [token, handle],
  );
  return { load, save, busy, reading, error, info, conflict, setError, setInfo, setConflict };
}
