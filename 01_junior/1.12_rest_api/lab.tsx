/*
  Пульт запросов — инструмент, а не материал курса.

  <Try label="…" request={…} /> рисует HTTP-запрос текстом, как он уходит
  по сети, и кнопку. По клику запрос уходит на учебный API
  (api-server.ts), а под кнопкой появляется ответ: статус и тело. Как
  отправить запрос из своего кода — тема 03 (fetch); здесь отправку
  делает пульт.

  Если браузер не отдал ответ странице (CORS, п. 5–6), под кнопкой —
  «JS ответа не получил», а причина — в консоли (F12 → Console) и в
  Network: там видно, что на самом деле ушло и пришло.
*/
import { useState } from 'react';
import './lab.css';

// Адрес сервера магазина — другой origin, чем у страницы
export const SHOP = 'http://localhost:5174';

export interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  // Полный адрес (SHOP + путь) или путь на своём сервере: /api/…
  url: string;
  headers?: Record<string, string>;
  body?: string;
}

// Итог отправки: ответ, который получил JS, или отказ (fetch упал)
export type Exchange =
  | {
      kind: 'response';
      code: number;
      status: string;
      type: string;
      body: string;
    }
  | { kind: 'failed'; message: string };

type Result = { kind: 'idle' } | { kind: 'pending' } | Exchange;

export async function send(request: HttpRequest): Promise<Exchange> {
  try {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
    });
    return {
      kind: 'response',
      code: response.status,
      status: `${response.status} ${response.statusText}`,
      type: response.headers.get('Content-Type') ?? '',
      body: await response.text(),
    };
  } catch (error) {
    return { kind: 'failed', message: String(error) };
  }
}

// Запрос текстом: строка запроса, Host, заголовки, пустая строка, тело
export function requestText(request: HttpRequest): string {
  const url = new URL(request.url, location.origin);
  const lines = [`${request.method} ${url.pathname} HTTP/1.1`];
  lines.push(`Host: ${url.host}`);
  for (const [name, value] of Object.entries(request.headers ?? {})) {
    lines.push(`${name}: ${value}`);
  }
  if (request.body !== undefined) lines.push('', request.body);
  return lines.join('\n');
}

function resultText(result: Result): string {
  if (result.kind === 'pending') return 'Ждём ответ…';
  if (result.kind === 'failed') {
    return `JS ответа не получил: ${result.message}\nПричина — в консоли и в Network.`;
  }
  if (result.kind === 'idle') return '';
  const head = `HTTP/1.1 ${result.status}`;
  const type = result.type ? `\nContent-Type: ${result.type}` : '';
  const body = result.body ? `\n\n${result.body}` : '';
  return head + type + body;
}

export function Try({
  label,
  request,
}: {
  label: string;
  request: HttpRequest;
}) {
  const [result, setResult] = useState<Result>({ kind: 'idle' });

  async function handleClick() {
    setResult({ kind: 'pending' });
    setResult(await send(request));
  }

  return (
    <div className="lab">
      <pre className="lab__message">{requestText(request)}</pre>
      <button className="lab__button" type="button" onClick={handleClick}>
        {label}
      </button>
      {result.kind !== 'idle' && (
        <pre
          className={
            result.kind === 'failed'
              ? 'lab__message lab__message--failed'
              : 'lab__message lab__message--response'
          }
        >
          {resultText(result)}
        </pre>
      )}
    </div>
  );
}
