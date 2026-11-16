/*
  Проверка заданий с запросами — инструмент, а не материал курса.

  checkRequest('Задание 2', запрос, { status: 200, body: '…' })
    — отправляет запрос на учебный API и сравнивает ответ: статус и, если
      указано, тело — посимвольно. null вместо запроса — «не решено»,
      запрос не уходит.

  checkCors('Задание 5', запрос, { response, preflight }, 200)
    — для заданий «вы — бэкендер». Запрос уходит на маршрут /mock
      учебного сервера, а заголовки, которые вы написали за сервер,
      передаются ему в адресе запроса (?h=…&p=…): response — заголовки
      ответа, preflight — ответа на OPTIONS. Сервер отвечает ровно с ними
      и ничего не добавляет от себя. Прочитает ли JS ответ, решает сам
      браузер, как с настоящим сервером. ✗ «JS ответа не получил» —
      причина в консоли (F12 → Console). null вместо заголовков — «не
      решено», запрос не уходит.

  checkAnswers('Задание 1', ответы, запросы)
    — для заданий «предскажите»: верные ответы не показывает, только
      сколько совпало. Запросы из условия (необязательно) — только
      текстом на странице, они не отправляются.

  Запрос уходит один раз на загрузку страницы: в StrictMode эффект
  запускается дважды, второй раз берётся готовый результат. Правка
  задания меняет запрос — он уходит заново. Повторить тот же запрос — F5.
*/
import { useEffect, useMemo, useState } from 'react';
import { SHOP, requestText, send } from './lab';
import type { Exchange, HttpRequest } from './lab';

// Заголовки, которые сервер добавит к ответу: { 'Имя': 'значение' }
export type ServerHeaders = Record<string, string>;

// Одна отправка на запрос: ключ — запрос текстом
const sent = new Map<string, Promise<Exchange>>();

function sendOnce(request: HttpRequest): Promise<Exchange> {
  const key = JSON.stringify(request);
  let promise = sent.get(key);
  if (!promise) {
    promise = send(request);
    sent.set(key, promise);
  }
  return promise;
}

interface Verdict {
  ok: boolean;
  reason: string;
  rows: [string, string][];
}

function Report({
  title,
  shown,
  verdict,
}: {
  title: string;
  shown: string;
  verdict: Verdict | null;
}) {
  const state = verdict === null ? '…' : verdict.ok ? '✓' : '✗';
  const modifier =
    verdict === null ? '' : verdict.ok ? ' check--ok' : ' check--fail';
  return (
    <section className={`check${modifier}`}>
      <h2 className="check__title">
        {state} {title}
      </h2>
      {shown !== '' && <pre className="lab__message">{shown}</pre>}
      {verdict === null && <p className="check__reason">Ждём ответ…</p>}
      {verdict !== null && verdict.reason !== '' && (
        <p className="check__reason">{verdict.reason}</p>
      )}
      {verdict !== null && verdict.rows.length > 0 && (
        <dl className="check__diff">
          {verdict.rows.map(([label, value]) => (
            <div className="check__row" key={label}>
              <dt className="check__label">{label}</dt>
              <dd className="check__value">
                <code className="check__code">{value}</code>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

const unsolved = (what: string): Verdict => ({
  ok: false,
  reason: `Не решено: ${what}.`,
  rows: [],
});

const notRead = (exchange: { message: string }): Verdict => ({
  ok: false,
  reason:
    `JS ответа не получил: ${exchange.message}. ` +
    'Причина — в консоли (F12 → Console) и в Network.',
  rows: [],
});

// Результат отправки, привязанный к запросу: после правки старый ответ
// не показывается
function useExchange(request: HttpRequest | null): Exchange | null {
  const key = request === null ? '' : JSON.stringify(request);
  const [done, setDone] = useState<{ key: string; exchange: Exchange }>();
  useEffect(() => {
    if (request === null) return;
    let active = true;
    sendOnce(request).then((exchange) => {
      if (active) setDone({ key, exchange });
    });
    return () => {
      active = false;
    };
  }, [key, request]);
  return done !== undefined && done.key === key ? done.exchange : null;
}

// ---------- checkRequest ----------

interface Expected {
  status: number;
  body?: string;
}

function judgeResponse(exchange: Exchange, expected: Expected): Verdict {
  if (exchange.kind === 'failed') return notRead(exchange);
  const sameStatus = exchange.code === expected.status;
  const sameBody =
    expected.body === undefined || exchange.body === expected.body;
  if (sameStatus && sameBody) return { ok: true, reason: '', rows: [] };
  const wanted =
    expected.body === undefined
      ? `${expected.status}`
      : `${expected.status} · ${expected.body}`;
  return {
    ok: false,
    reason: 'Ответ не совпал.',
    rows: [
      ['ожидается', wanted],
      ['сейчас', `${exchange.status} · ${exchange.body || '(тела нет)'}`],
    ],
  };
}

function RequestCheck({
  title,
  request,
  expected,
}: {
  title: string;
  request: HttpRequest | null;
  expected: Expected;
}) {
  const exchange = useExchange(request);
  let verdict: Verdict | null = null;
  if (request === null) verdict = unsolved('впишите запрос');
  else if (exchange !== null) verdict = judgeResponse(exchange, expected);
  return (
    <Report
      title={title}
      shown={request === null ? '' : requestText(request)}
      verdict={verdict}
    />
  );
}

export function checkRequest(
  title: string,
  request: HttpRequest | null,
  expected: Expected,
) {
  return <RequestCheck title={title} request={request} expected={expected} />;
}

// ---------- checkCors ----------

// Запрос к /mock без адреса сервера: метод, путь, заголовки, тело
export interface MockRequest {
  method: HttpRequest['method'];
  path: string;
  headers?: Record<string, string>;
  body?: string;
}

interface ServerSide {
  response: ServerHeaders | null;
  preflight?: ServerHeaders | null;
}

function toHttpRequest(mock: MockRequest, server: ServerSide): HttpRequest {
  const query = new URLSearchParams({
    h: JSON.stringify(server.response ?? {}),
    p: JSON.stringify(server.preflight ?? {}),
  });
  return {
    method: mock.method,
    url: `${SHOP}/mock${mock.path}?${query.toString()}`,
    headers: mock.headers,
    body: mock.body,
  };
}

function CorsCheck({
  title,
  mock,
  server,
  status,
}: {
  title: string;
  mock: MockRequest;
  server: ServerSide;
  status: number;
}) {
  const solved = server.response !== null && server.preflight !== null;
  // Один объект запроса на все отрисовки: иначе эффект в useExchange
  // видел бы новый запрос каждый раз
  const request = useMemo(
    () => (solved ? toHttpRequest(mock, server) : null),
    [solved, mock, server],
  );
  const exchange = useExchange(request);
  let verdict: Verdict | null = null;
  if (!solved) verdict = unsolved('впишите заголовки сервера');
  else if (exchange !== null) verdict = judgeResponse(exchange, { status });
  const shown = requestText({
    method: mock.method,
    url: `${SHOP}/mock${mock.path}`,
    headers: mock.headers,
    body: mock.body,
  });
  return <Report title={title} shown={shown} verdict={verdict} />;
}

export function checkCors(
  title: string,
  mock: MockRequest,
  server: ServerSide,
  status: number,
) {
  return (
    <CorsCheck title={title} mock={mock} server={server} status={status} />
  );
}

// ---------- checkAnswers ----------

// Верные ответы заданий «предскажите» — закодированы (base64 от JSON),
// чтобы не попадаться на глаза при решении
const ANSWERS = new Map<string, string>([
  [
    'Задание 1',
    'WyJcdTA0NDFcdTA0MzVcdTA0NDBcdTA0MzJcdTA0MzVcdTA0NDAiLCJcdTA0NDFcdTA0MzVcdTA0NDJcdTA0NGMiLCJcdTA0NDJcdTA0NGZcdTA0MzZcdTA0NTFcdTA0M2JcdTA0NGJcdTA0MzkgXHUwNDNlXHUwNDQyXHUwNDMyXHUwNDM1XHUwNDQyIl0=',
  ],
  ['Задание 3', 'WzQwNCw0MDEsNDAwLDQxNV0='],
  ['Задание 7', 'W2ZhbHNlLGZhbHNlLHRydWUsdHJ1ZSx0cnVlXQ=='],
  // Блок 1.12, тема 03 (04_fetch_basics.task.tsx)
  ['Задание 4', 'W3RydWUsZmFsc2UsdHJ1ZSxmYWxzZV0='],
  ['Задание 5', 'W2ZhbHNlLDQxNSxmYWxzZV0='],
  // Блок 1.12, тема 05 (06_loading_error_states.task.tsx)
  ['Задание 6', 'WzQsMV0='],
  // Блок 1.12, тема 04 (08_data_fetching_patterns.task.tsx)
  ['Задание 2', 'WzNd'],
  ['Задание 8', 'WzFd'],
]);

function expectedAnswers(title: string): unknown[] {
  const code = ANSWERS.get(title);
  if (code === undefined) return [];
  const data: unknown = JSON.parse(atob(code));
  return Array.isArray(data) ? data : [];
}

// shown — запросы из условия: только текстом на странице, не отправляются
export function checkAnswers(
  title: string,
  answers: unknown[],
  shown: HttpRequest[] = [],
) {
  const expected = expectedAnswers(title);
  let verdict: Verdict;
  if (answers.length === 0) {
    verdict = unsolved('впишите ответы');
  } else if (answers.length !== expected.length) {
    verdict = {
      ok: false,
      reason: `Ответов ${answers.length}, а нужно ${expected.length}.`,
      rows: [],
    };
  } else {
    const same = answers.filter((answer, i) => answer === expected[i]).length;
    verdict =
      same === expected.length
        ? { ok: true, reason: '', rows: [] }
        : {
            ok: false,
            reason: `Совпало ${same} из ${expected.length}.`,
            rows: [],
          };
  }
  const text = shown
    .map((request, i) => `${'абвгдеж'[i]})\n${requestText(request)}`)
    .join('\n\n');
  return <Report title={title} shown={text} verdict={verdict} />;
}
