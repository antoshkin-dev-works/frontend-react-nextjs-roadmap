/*
  Блок 1.12 · Тема 3: fetch и переменные окружения — практика

  Как решать: пишите на местах // YOUR CODE HERE и YOUR ANSWER HERE.
  Задание решено, когда на странице у него ✓ И npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «04_fetch_basics.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 03_fetch_basics.demo.tsx. После правки
  .env.development перезапустите npm run dev: Vite читает .env при старте.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 2 и 3; з.6 ← п. 5; з.7 ← п. 1, 2 и demo 01, п. 7;
  з.8 ← п. 5.
  Ярусы: задания 1–6 — база; 7 — (сложнее), необязательное;
  8 — (ревью-вопрос).

  Проверки — из check-fetch.tsx: задание вызывается при загрузке страницы,
  ответ сравнивается с ожидаемым, а запрос — с тем, что должен уйти на
  учебный API. Поэтому подставить ответ строкой не выйдет: fetch должен
  действительно уйти. Правка задания отправляет запрос заново; повторить
  тот же — F5.
*/
import { checkAnswers } from './check-http';
import { checkFetch, checkFetchError } from './check-fetch';

// Адрес сервера — из .env.development, как в demo 03, п. 4
const API_URL: string = import.meta.env.VITE_API_URL;

interface Product {
  id: number;
  title: string;
  price: number;
}

// ============================================================
// ЗАДАНИЕ 1 (GET + json, п. 1): Получите товары и верните их названия
// одной строкой через запятую: «Тостер, Свеча».
// ✓ — когда ответ совпал и запрос ушёл на /products.
// ============================================================
async function loadTitles(): Promise<string> {
  const response = await fetch(`${API_URL}/products`);
  const products = (await response.json()) as Product[];

  const titles = products.map((p) => p.title);
  return titles.join(', ');
}
const task1 = checkFetch('Задание 1', loadTitles, 'Тостер, Свеча', {
  path: '/products',
  method: 'GET',
});

// ============================================================
// ЗАДАНИЕ 2 (res.ok, п. 2): Товара с id 99 нет. Запросите /products/99 и,
// если response.ok === false, бросьте new Error(`HTTP ${response.status}`);
// иначе верните название товара.
// ✓ — когда проверка получит ошибку с текстом «HTTP 404».
// ============================================================
async function loadMissingTitle(): Promise<string> {
  const response = await fetch(`${API_URL}/products/99`);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const product = (await response.json()) as Product;

  return product.title;
}
const task2 = checkFetchError('Задание 2', loadMissingTitle, 'HTTP 404', {
  path: '/products/99',
  method: 'GET',
});

// ============================================================
// ЗАДАНИЕ 3 (POST JSON, п. 3): Оставьте отзыв «Свеча пахнет ванилью»:
// POST /reviews, тело — JSON, верните код ответа строкой.
// ✓ — когда ответ 201, а запрос ушёл с Content-Type: application/json.
// ============================================================
async function createReview(): Promise<string> {
  const response = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Свеча пахнет ванилью' }),
  });
  return `${response.status}`;
}
const task3 = checkFetch('Задание 3', createReview, '201', {
  path: '/reviews',
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{"text":"Свеча пахнет ванилью"}',
});

// ============================================================
// ЗАДАНИЕ 4 (имена env, п. 4): Впишите true, если имя попадёт в
// клиентский код при сборке Vite, и false, если нет:
//   а) VITE_API_URL; б) API_URL; в) VITE_MODE; г) DB_PASSWORD.
// Проверка не показывает верные ответы — только сколько совпало.
// ============================================================
const answer4: boolean[] = [true, false, true, false];
const task4 = checkAnswers('Задание 4', answer4);

// ============================================================
// ЗАДАНИЕ 5 (predict, п. 2 и 3): Впишите ответы по порядку:
//   а) response.ok у GET /products/99 — true или false;
//   б) код ответа POST /reviews без заголовка Content-Type — числом;
//   в) попадёт ли ответ 404 в catch, если не проверять response.ok —
//      true или false.
// Проверка не показывает верные ответы — только сколько совпало.
// ============================================================
const answer5: (boolean | number)[] = [
  false, // а) response.ok для 404
  415, // б) код ошибки без Content-Type
  false, // в) 404 не попадает в catch
];
const task5 = checkAnswers('Задание 5', answer5);

// ============================================================
// ЗАДАНИЕ 6 (письменное, п. 5): Значение VITE_DEMO_KEY лежит в
// .env.development и попадает в бандл. Одной-двумя фразами: почему его
// увидит любой посетитель и где хранить настоящий секрет?
// ============================================================
/*
  Ответ (почему значение из VITE_* видит любой и где хранить секрет):

  Значения переменных с префиксом VITE_ при сборке намертво вшиваются в JS-код и видны любому в исходниках страницы, поэтому настоящие секреты нужно хранить только на бэкенде (в серверном .env) и обращаться к ним через API.
*/

// ============================================================
// ЗАДАНИЕ 7 (сложнее; заголовок и токен — demo 01, п. 7 и demo 03, п. 1–2):
// Заказы сервер отдаёт только с токеном demo-token. Запросите /orders с
// заголовком Authorization, проверьте response.ok и верните название
// первого заказа.
// ✓ — когда ответ «Тостер» и запрос ушёл с Bearer demo-token.
// ============================================================
async function loadOrderTitle(): Promise<string> {
  const response = await fetch(`${API_URL}/orders`, {
    headers: { Authorization: 'Bearer demo-token' },
  });

  const orders = await response.json();

  if (!response.ok) {
    return '';
  }
  return orders[0].title;
}
const task7 = checkFetch('Задание 7', loadOrderTitle, 'Тостер', {
  path: '/orders',
  method: 'GET',
  headers: { Authorization: 'Bearer demo-token' },
});

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, без кода): В PR коллега предлагает положить
// ключ платёжного API в VITE_PAYMENT_KEY, чтобы фронт обращался к
// платёжному сервису напрямую. Что ответить и как сделать правильно?
// ============================================================
/*
  Ответ (почему ключ не во фронтенде и как сделать правильно):

  Отвечу, что это небезопасно: значение попадает в бандл и видно любому.
  Секрет хранят только на бэкенде — фронт отправляет запрос своему
  серверу, а сервер уже вызывает платёжный API с ключом.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function FetchBasicsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">
        04 · fetch и переменные окружения — задания
      </h1>
      <p className="lesson__lead">
        ✓ — ответ и запрос совпали, ✗ — под заданием видно, чем отличается.
        Задания 6 и 8 — письменные, в файле. Держите открытыми F12 → Network и
        Console.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task7}
    </article>
  );
}
