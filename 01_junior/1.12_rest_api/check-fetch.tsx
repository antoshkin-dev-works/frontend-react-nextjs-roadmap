/*
  Проверка заданий «fetch» — инструмент, а не материал курса.

  checkFetch('Задание 1', run, 'ожидаемый ответ', запрос)
    — вызывает async run() при загрузке страницы, ждёт и сравнивает:
      ✓ — ответ совпал и запрос действительно ушёл;
      ✗ — под заданием причина и строки для сравнения.
    Пустой ответ — «не решено», как у checkRequest.
  checkFetchError('Задание 2', run, 'HTTP 404', запрос)
    — ждёт, что run() отклонится, и проверяет текст ошибки.

  Запрос сравнивается по пути, методу, указанным заголовкам и телу: так
  ответ нельзя подставить строкой — fetch должен уйти на учебный API.
  Прогоны идут по очереди: пока один run() работает, fetch записывает
  только его запросы (иначе соседние задания смешались бы).
  Запрос уходит один раз на загрузку: StrictMode вызывает эффект дважды,
  второй раз берётся готовый результат (как check-http.tsx).
*/
import { useEffect, useState } from 'react';

export interface FetchRequestInfo {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
}

// Что должно уйти по сети: путь, метод, перечисленные заголовки и тело
export interface ExpectedRequest {
  path: string;
  method: string;
  headers?: Record<string, string>;
  body?: string;
}

type Outcome =
  | { kind: 'pending' }
  | { kind: 'resolved'; value: unknown; requests: FetchRequestInfo[] }
  | { kind: 'rejected'; message: string; requests: FetchRequestInfo[] };

type Problem = { reason: string; rows: [string, string][] };

const outcomes = new Map<string, Promise<Outcome>>();

// Очередь: fetch подменяется только на время одного задания
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

function runOnce(title: string, run: () => Promise<string>): Promise<Outcome> {
  let outcome = outcomes.get(title);
  if (!outcome) {
    outcome = enqueue(async (): Promise<Outcome> => {
      const requests: FetchRequestInfo[] = [];
      const originalFetch = globalThis.fetch;

      // Записываем запрос, пока run() работает; сам запрос уходит
      // настоящий. Ошибка записи не должна ломать задание
      const recordingFetch: typeof fetch = async (input, init) => {
        try {
          const request = new Request(input, init);
          const headers: Record<string, string> = {};
          request.headers.forEach((value, name) => {
            headers[name] = value;
          });
          requests.push({
            url: request.url,
            method: request.method,
            headers,
            body: await request.clone().text(),
          });
        } catch {
          // Тело нельзя скопировать — сравнится ответ, а не запрос
        }
        return originalFetch(input, init);
      };

      globalThis.fetch = recordingFetch;
      try {
        return { kind: 'resolved', value: await run(), requests };
      } catch (error) {
        return {
          kind: 'rejected',
          message: error instanceof Error ? error.message : String(error),
          requests,
        };
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
    outcomes.set(title, outcome);
  }
  return outcome;
}

function requestMatches(
  actual: FetchRequestInfo,
  expected: ExpectedRequest,
): boolean {
  let path: string;
  try {
    path = new URL(actual.url).pathname;
  } catch {
    return false;
  }
  if (path !== expected.path || actual.method !== expected.method) return false;
  for (const [name, value] of Object.entries(expected.headers ?? {})) {
    const found = Object.entries(actual.headers).find(
      ([actualName]) => actualName.toLowerCase() === name.toLowerCase(),
    );
    if (found?.[1] !== value) return false;
  }
  return expected.body === undefined || actual.body === expected.body;
}

function expectedText(expected: ExpectedRequest): string {
  const headers = Object.entries(expected.headers ?? {})
    .map(([name, value]) => `\n${name}: ${value}`)
    .join('');
  const body = expected.body === undefined ? '' : `\n\n${expected.body}`;
  return `${expected.method} ${expected.path}${headers}${body}`;
}

function requestsText(requests: FetchRequestInfo[]): string {
  if (requests.length === 0) return '(ни одного запроса)';
  return requests
    .map((request) => {
      const headers = Object.entries(request.headers)
        .filter(([name]) => name.toLowerCase() !== 'host')
        .map(([name, value]) => `\n${name}: ${value}`)
        .join('');
      const body = request.body ? `\n\n${request.body}` : '';
      return `${request.method} ${request.url}${headers}${body}`;
    })
    .join('\n\n');
}

// Функция должна вернуть строку, но в нерешённом задании может вернуться
// что угодно (массив, объект). Тогда React не сможет нарисовать значение —
// переводим в текст, чтобы показать, что именно вернулось.
function toText(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function findProblem(
  outcome: Outcome,
  expected: string,
  request: ExpectedRequest,
  expectError: boolean,
): Problem | null {
  if (outcome.kind === 'pending') return null;

  if (expectError) {
    if (outcome.kind === 'resolved') {
      return {
        reason: `Ожидалась ошибка «${expected}», функция вернула «${toText(outcome.value)}».`,
        rows: [],
      };
    }
    if (!outcome.message.includes(expected)) {
      return {
        reason: 'Текст ошибки не совпал.',
        rows: [
          ['ожидается', expected],
          ['сейчас', outcome.message],
        ],
      };
    }
  } else {
    if (outcome.kind === 'rejected') {
      return { reason: `Функция упала: ${outcome.message}`, rows: [] };
    }
    const value = toText(outcome.value);
    if (value === '') {
      return { reason: 'Не решено: функция вернула пустую строку.', rows: [] };
    }
    if (value !== expected) {
      return {
        reason: 'Ответ не совпал.',
        rows: [
          ['ожидается', expected],
          ['сейчас', value],
        ],
      };
    }
  }

  const { requests } = outcome;
  if (!requests.some((actual) => requestMatches(actual, request))) {
    return {
      reason:
        'Ответ есть, а нужный запрос не ушёл (или ушёл не с теми данными).',
      rows: [
        ['ожидается', expectedText(request)],
        ['сейчас', requestsText(requests)],
      ],
    };
  }
  return null;
}

function Report({
  title,
  outcome,
  problem,
}: {
  title: string;
  outcome: Outcome;
  problem: Problem | null;
}) {
  const state = outcome.kind === 'pending' ? '…' : problem ? '✗' : '✓';
  const modifier =
    outcome.kind === 'pending' ? '' : problem ? ' check--fail' : ' check--ok';
  return (
    <section className={`check${modifier}`}>
      <h2 className="check__title">
        {state} {title}
      </h2>
      {problem && <p className="check__reason">{problem.reason}</p>}
      {problem && problem.rows.length > 0 && (
        <dl className="check__diff">
          {problem.rows.map(([label, value]) => (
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

function FetchCheck({
  title,
  run,
  expected,
  request,
  expectError,
}: {
  title: string;
  run: () => Promise<string>;
  expected: string;
  request: ExpectedRequest;
  expectError: boolean;
}) {
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'pending' });

  useEffect(() => {
    let alive = true;
    void runOnce(title, run).then((result) => {
      if (alive) setOutcome(result);
    });
    return () => {
      alive = false;
    };
  }, [title, run]);

  return (
    <Report
      title={title}
      outcome={outcome}
      problem={findProblem(outcome, expected, request, expectError)}
    />
  );
}

export function checkFetch(
  title: string,
  run: () => Promise<string>,
  expected: string,
  request: ExpectedRequest,
) {
  return (
    <FetchCheck
      title={title}
      run={run}
      expected={expected}
      request={request}
      expectError={false}
    />
  );
}

export function checkFetchError(
  title: string,
  run: () => Promise<string>,
  expected: string,
  request: ExpectedRequest,
) {
  return (
    <FetchCheck
      title={title}
      run={run}
      expected={expected}
      request={request}
      expectError
    />
  );
}
