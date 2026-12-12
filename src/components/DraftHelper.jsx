import { useEffect, useRef, useState } from 'react';
import { requestId } from '../api/ycs/transport.js';
import { useDesk } from '../api/ycs/desk.js';
import { expense, factRef } from '../lib/editorial.js';
import { Confirm } from './DeskFields.jsx';

const statuses = {
  pending: 'Идёт подготовка',
  completed: 'Черновик готов',
  invalid: 'Текст не прошёл проверку',
  stale: 'Источники изменились',
  uncertain: 'Расход требует сверки',
  settled: 'Расход сверён',
  expired: 'Срок хранения истёк',
};
const reasons = {
  'cfg-ai': 'Интеграция отключена · CFG-AI',
  'no-provider': 'Поставщик недоступен',
  'operation-limit': 'Превышен лимит запроса',
  exhausted: 'Недостаточно свободного остатка',
  'billing-changed': 'Требуется сверка единиц оплаты',
};

export default function DraftHelper({ token, onExpire, item, facts, insert, disabled }) {
  const budget = useDesk(token, onExpire);
  const draft = useDesk(token, onExpire);
  const [funds, set] = useState(null),
    [result, receive] = useState(null),
    [pending, track] = useState(null);
  const [ack, approve] = useState(false);
  const started = useRef(false);
  const refresh = () => budget.load((read) => read('draftBudget'), set);
  useEffect(() => {
    refresh();
  }, [budget.load]);
  const ready = funds?.available && facts.length && facts.every((f) => funds.permitted.includes(f.kind));
  const submit = async (statusOnly = false) => {
    if (started.current || (!statusOnly && (!ready || pending))) return;
    const key = statusOnly ? pending : requestId();
    if (!key) return;
    started.current = true;
    approve(false);
    track(key);
    if (!statusOnly) receive(null);
    const payload = {
      requestId: key,
      kind: facts[0]?.kind,
      facts: facts.map(factRef),
      editionId: item?.id || null,
      expectedRevision: item?.revision || 0,
    };
    try {
      await draft.load(
        async (read) => {
          try {
            return statusOnly
              ? await read('draftStatus', { params: { requestId: key } })
              : await read('generateDraft', { body: payload });
          } catch (error) {
            if (!statusOnly && error.status && error.status < 500 && error.status !== 429) track(null);
            throw error;
          }
        },
        (value) => {
          receive(value);
          if (value.status !== 'pending') track(null);
        },
      );
    } finally {
      started.current = false;
      refresh();
    }
  };
  return (
    <section className="editor-note">
      <h3>Помощник редактора</h3>
      {funds?.units && (
        <p>
          {funds.model} · {funds.units.period} · остаток {expense(funds.remaining, funds.units)} из{' '}
          {expense(funds.limit, funds.units)}. Резерв {expense(funds.reserved, funds.units)}. На запрос до{' '}
          {expense(funds.maxRequest, funds.units)}.
        </p>
      )}
      {funds && !ready && (
        <p>{reasons[funds.reason] || 'Выбранный набор не разрешён для подготовки.'} Ручной ввод доступен.</p>
      )}
      {budget.error && <p role="alert">{budget.error}</p>}
      <div className="desk-actions">
        {ready && !pending ? (
          <button
            type="button"
            disabled={disabled || budget.reading || draft.reading}
            onClick={() => submit()}
          >
            Подготовить черновик
          </button>
        ) : null}
        {pending && (
          <button type="button" disabled={draft.reading} onClick={() => submit(true)}>
            Проверить операцию
          </button>
        )}
        <button type="button" disabled={budget.reading || draft.reading} onClick={refresh}>
          Проверить остаток
        </button>
      </div>
      {draft.reading && <p role="status">Получаем ответ…</p>}
      {draft.error && (
        <p role="alert">
          {draft.error}{' '}
          {pending ? 'Сначала проверьте состояние операции, чтобы исключить повторный расход.' : ''}
        </p>
      )}
      {pending && (
        <p>
          <small>Ключ операции · {pending}</small>
        </p>
      )}
      {result && (
        <div role="status">
          <strong>{statuses[result.status]}</strong>
          <p>
            Расход · {expense(result.paid, result.units)}. В резерве · {expense(result.held, result.units)}.
          </p>
          <small>Операция · {result.requestId}</small>
          {result.issues.map((warning, i) => (
            <p key={i}>{warning}</p>
          ))}
          {result.draft && (
            <>
              <h3>{result.draft.title}</h3>
              <p>{result.draft.lead}</p>
              <p className="desk-readonly">{result.draft.body}</p>
              {result.draft.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
              <p>Проверьте факты и формулировки. Публикация выполняется отдельно.</p>
              <Confirm label="Заменить текст в форме этим черновиком" value={ack} onChange={approve} />
              <button
                disabled={!ack || disabled}
                type="button"
                onClick={() => {
                  const { title, lead, body } = result.draft;
                  insert({ title, lead, body });
                  approve(false);
                }}
              >
                Перенести текст
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
