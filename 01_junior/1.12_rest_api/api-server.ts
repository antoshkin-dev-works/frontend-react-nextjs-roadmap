/*
  Учебный API магазина — инструмент, а не материал курса.

  Его запускает Vite вместе со страницей (плагин в vite.config.ts):
  отдельной команды нет, npm run dev — и API работает. Остановили Vite —
  остановился и API.

  Два сервера:
    http://localhost:5174     — сервер магазина. Порт другой, значит и
                                origin другой: на нём видно CORS и
                                preflight (demo 01, п. 5–6);
    http://localhost:5173/api — «свой» сервер на том же origin, что и
                                страница (его запросы обрабатывает сам
                                Vite): на нём вход по куке (demo 01, п. 7).
  Страницу открывайте по адресу http://localhost:5173: сервер магазина
  разрешает чтение только этому origin (127.0.0.1:5173 — уже другой).
  Данные — в памяти процесса: перезапуск npm run dev их сбрасывает.
*/
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect } from 'vite';

export const SHOP_PORT = 5174;
const PAGE_ORIGIN = 'http://localhost:5173';
const TOKEN = 'demo-token';

interface Product {
  id: number;
  title: string;
  price: number;
}
const products: Product[] = [
  { id: 1, title: 'Тостер', price: 2000 },
  { id: 2, title: 'Свеча', price: 300 },
];
let lastOrderId = 0;
let lastReviewId = 0;
const cart = new Map<number, number>();

type Headers = Record<string, string>;

function sendJson(
  res: ServerResponse,
  status: number,
  data: unknown,
  headers: Headers = {},
) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  });
  res.end(JSON.stringify(data));
}

function sendEmpty(res: ServerResponse, status: number, headers: Headers = {}) {
  res.writeHead(status, headers);
  res.end();
}

async function readBody(req: IncomingMessage): Promise<string> {
  let body = '';
  for await (const chunk of req) body += String(chunk);
  return body;
}

// JSON из тела или null, если тело — не JSON
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function readQty(data: unknown): number | null {
  if (typeof data !== 'object' || data === null) return null;
  const qty: unknown = Reflect.get(data, 'qty');
  return typeof qty === 'number' && qty >= 0 ? qty : null;
}

function readText(data: unknown): string {
  if (typeof data !== 'object' || data === null) return '';
  const text: unknown = Reflect.get(data, 'text');
  return typeof text === 'string' ? text.trim() : '';
}

// ---------- Сервер магазина: http://localhost:5174 ----------

// Разрешение читать ответ странице с PAGE_ORIGIN (demo 01, п. 5)
const cors: Headers = { 'Access-Control-Allow-Origin': PAGE_ORIGIN };

// Ответ на preflight (demo 01, п. 6): какие методы и заголовки можно.
// Max-Age 0 — браузер не запоминает разрешение, и OPTIONS виден в Network
// перед каждым запросом
const preflight: Headers = {
  ...cors,
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '0',
};

// Заголовки, которые задание написало за сервер (check-http.tsx,
// checkCors): JSON-объект «имя → значение» из адреса запроса. Строка —
// сообщение об ошибке, если объект не такой
function readMockHeaders(param: string | null): Headers | string {
  if (param === null || param === '') return {};
  const data = parseJson(param);
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return 'Заголовки — объект { "Имя": "значение" }';
  }
  const headers: Headers = {};
  for (const [name, value] of Object.entries(data)) {
    if (!/^[A-Za-z0-9-]+$/.test(name)) {
      return `Недопустимое имя заголовка: «${name}»`;
    }
    if (typeof value !== 'string' || !/^[\x20-\x7E]*$/.test(value)) {
      return `Значение заголовка ${name} — строка латиницей`;
    }
    headers[name] = value;
  }
  return headers;
}

function mockBody(path: string, body: string): unknown {
  if (path === '/mock/products') return products;
  if (path === '/mock/orders') return [{ id: 1, title: 'Тостер' }];
  const cartMatch = /^\/mock\/cart\/(\d+)$/.exec(path);
  if (cartMatch) {
    return { id: Number(cartMatch[1]), qty: readQty(parseJson(body)) };
  }
  return { ok: true };
}

// Задания «вы — бэкендер»: сервер отвечает ровно с заголовками из адреса
// (h — для ответа, p — для ответа на preflight) и ничего не добавляет от
// себя. Только ошибка в самих заголовках идёт с разрешением CORS, чтобы
// её текст дошёл до страницы
async function handleMock(req: IncomingMessage, res: ServerResponse, url: URL) {
  const response = readMockHeaders(url.searchParams.get('h'));
  const preflightHeaders = readMockHeaders(url.searchParams.get('p'));
  if (typeof response === 'string' || typeof preflightHeaders === 'string') {
    const error = typeof response === 'string' ? response : preflightHeaders;
    sendJson(res, 400, { error }, cors);
    return;
  }
  if (req.method === 'OPTIONS') {
    sendEmpty(res, 204, preflightHeaders);
    return;
  }
  const body = await readBody(req);
  sendJson(res, 200, mockBody(url.pathname, body), response);
}

async function handleShop(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', `http://localhost:${SHOP_PORT}`);
  const path = url.pathname;
  const method = req.method ?? 'GET';

  // Раньше общего ответа на OPTIONS: у /mock свой ответ на preflight
  if (path.startsWith('/mock/')) {
    await handleMock(req, res, url);
    return;
  }

  // demo 01, п. 5 «Проблема»: ответ без Access-Control-Allow-Origin
  if (path === '/no-cors/products' && method === 'GET') {
    sendJson(res, 200, products);
    return;
  }

  // demo 01, п. 6 «Проблема»: сервер не отвечает на preflight — на OPTIONS
  // 405 без CORS-заголовков, поэтому до PUT дело не доходит
  if (path.startsWith('/no-preflight/')) {
    if (method === 'OPTIONS') sendEmpty(res, 405);
    else sendJson(res, 200, { ok: true }, cors);
    return;
  }

  if (method === 'OPTIONS') {
    sendEmpty(res, 204, preflight);
    return;
  }

  if (path === '/products' && method === 'GET') {
    sendJson(res, 200, products, cors);
    return;
  }

  // demo 01, п. 1: сервер «думает» 2 секунды — в Timing это Waiting
  if (path === '/slow-products' && method === 'GET') {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    sendJson(res, 200, products, cors);
    return;
  }

  const productMatch = /^\/products\/(\d+)$/.exec(path);
  if (productMatch && method === 'GET') {
    const product = products.find((p) => p.id === Number(productMatch[1]));
    if (product) sendJson(res, 200, product, cors);
    else sendJson(res, 404, { error: 'Товар не найден' }, cors);
    return;
  }

  // demo 07: тот же товар, но ответ приходит через ms миллисекунд —
  // на нём видна гонка ответов и отмена запроса
  const slowProductMatch = /^\/products\/(\d+)\/slow$/.exec(path);
  if (slowProductMatch && method === 'GET') {
    const ms = Number(url.searchParams.get('ms') ?? 300);
    await new Promise((resolve) =>
      setTimeout(resolve, Number.isFinite(ms) && ms > 0 ? ms : 300),
    );
    const product = products.find((p) => p.id === Number(slowProductMatch[1]));
    if (product) sendJson(res, 200, product, cors);
    else sendJson(res, 404, { error: 'Товар не найден' }, cors);
    return;
  }

  if (path === '/orders' && method === 'POST') {
    lastOrderId += 1;
    sendJson(res, 201, { id: lastOrderId }, cors);
    return;
  }

  // demo 01, п. 7: заказы видны только с токеном в заголовке
  if (path === '/orders' && method === 'GET') {
    if (req.headers.authorization === `Bearer ${TOKEN}`) {
      sendJson(res, 200, [{ id: 1, title: 'Тостер' }], cors);
    } else {
      sendJson(res, 401, { error: 'Нужен токен' }, cors);
    }
    return;
  }

  if (path === '/login' && method === 'POST') {
    sendJson(res, 200, { token: TOKEN }, cors);
    return;
  }

  const cartMatch = /^\/cart\/(\d+)$/.exec(path);
  if (cartMatch && method === 'PUT') {
    const type = req.headers['content-type'] ?? '';
    const body = await readBody(req);
    if (!type.startsWith('application/json')) {
      sendJson(
        res,
        415,
        { error: 'Ждём JSON: Content-Type: application/json' },
        cors,
      );
      return;
    }
    const qty = readQty(parseJson(body));
    if (qty === null) {
      sendJson(res, 400, { error: 'Ждём { "qty": число }' }, cors);
      return;
    }
    const id = Number(cartMatch[1]);
    cart.set(id, qty);
    sendJson(res, 200, { id, qty }, cors);
    return;
  }
  if (cartMatch && method === 'DELETE') {
    cart.delete(Number(cartMatch[1]));
    sendEmpty(res, 204, cors);
    return;
  }

  // demo 01, п. 4: тело читается как JSON, только если так сказано в
  // Content-Type
  if (path === '/reviews' && method === 'POST') {
    const type = req.headers['content-type'] ?? '';
    const body = await readBody(req);
    if (!type.startsWith('application/json')) {
      sendJson(
        res,
        415,
        { error: 'Ждём JSON: Content-Type: application/json' },
        cors,
      );
      return;
    }
    const text = readText(parseJson(body));
    if (text === '') {
      sendJson(res, 400, { error: 'Пустой отзыв' }, cors);
      return;
    }
    lastReviewId += 1;
    sendJson(res, 201, { id: lastReviewId, text }, cors);
    return;
  }

  if (path === '/broken') {
    sendJson(res, 500, { error: 'Ошибка на сервере' }, cors);
    return;
  }

  sendJson(res, 404, { error: 'Нет такого адреса' }, cors);
}

// Запуск сервера магазина. Каждый ответ — строкой в терминале npm run dev:
// там видно, что сервер получил запрос и ответил, даже когда браузер не
// отдал ответ странице (CORS). Vite при перезапуске (правка конфига)
// закрывает старый сервер и сразу запускает новый: если порт ещё занят,
// пробуем снова через 200 мс
export function startShopServer() {
  const server = createServer((req, res) => {
    res.on('finish', () => {
      console.log(`[API :5174] ${req.method} ${req.url} → ${res.statusCode}`);
    });
    // Сбой — тоже с разрешением CORS: иначе он выглядел бы ошибкой CORS
    handleShop(req, res).catch(() => {
      if (!res.headersSent) sendJson(res, 500, { error: 'Сбой' }, cors);
    });
  });
  let attempts = 0;
  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE' && attempts < 10) {
      attempts += 1;
      setTimeout(() => server.listen(SHOP_PORT), 200);
      return;
    }
    console.error(`Учебный API не запустился: ${error.message}`);
  });
  server.listen(SHOP_PORT);
  return server;
}

// ---------- «Свой» сервер: http://localhost:5173/api ----------

// demo 01, п. 7: вход по куке. Set-Cookie ставит куку, дальше браузер сам
// прикладывает её к каждому запросу на этот origin. HttpOnly — JS её не
// видит (document.cookie, Блок 1.6)
export const sessionApi: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url ?? '/';
  const loggedIn = (req.headers.cookie ?? '').includes('session=anna');

  if (path === '/login' && req.method === 'POST') {
    sendJson(
      res,
      200,
      { name: 'Анна' },
      { 'Set-Cookie': 'session=anna; HttpOnly; SameSite=Lax; Path=/' },
    );
    return;
  }
  if (path === '/me' && req.method === 'GET') {
    if (loggedIn) sendJson(res, 200, { name: 'Анна' });
    else sendJson(res, 401, { error: 'Не вошли' });
    return;
  }
  if (path === '/logout' && req.method === 'POST') {
    sendEmpty(res, 204, { 'Set-Cookie': 'session=; Max-Age=0; Path=/' });
    return;
  }
  next();
};
