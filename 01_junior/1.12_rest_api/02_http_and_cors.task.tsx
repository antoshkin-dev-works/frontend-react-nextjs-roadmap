/*
  Блок 1.12 · Тема 1: HTTP и браузер, CORS — практика

  Как решать: пишите на местах // YOUR CODE HERE и YOUR ANSWER HERE.
  Задание решено, когда на странице у него ✓ И npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «02_http_and_cors.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 01_http_and_cors.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2 и 4; з.3 ← п. 3, 4
  и 7; з.4 ← п. 2 и 7; з.5 ← п. 5; з.6 ← п. 5 и 6; з.7 ← п. 6; з.8 ← п. 6 и 7;
  з.9 ← п. 5.
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).

  Запрос пишется так же, как в demo: объект HttpRequest — method, url,
  headers, body (тип и адрес сервера SHOP — из lab.tsx).
  Проверки — из check-http.tsx: запрос уходит на учебный API один раз на
  загрузку страницы, ответ сравнивается с ожидаемым. Правка задания —
  запрос уходит заново, повторить тот же — F5. В заданиях 5, 6 и 8 вы
  правите заголовки за сервер: проверка передаёт их учебному серверу, и
  тот отвечает ровно с ними. Прочитает ли JS ответ, решает браузер — ✗
  там пишет ошибку CORS в консоль, это и есть подсказка.
*/
import { SHOP } from './lab';
import type { HttpRequest } from './lab';
import { checkAnswers, checkCors, checkRequest } from './check-http';
import type { ServerHeaders } from './check-http';

// ============================================================
// ЗАДАНИЕ 1 (Timing, п. 1): Три медленных запроса, у каждого — вкладка
// Timing. Для каждого впишите, кого чинить:
//   а) Waiting for server response — 1,9 с, остальные строки —
//      единицы миллисекунд;
//   б) DNS Lookup — 1,1 с, Initial connection — 0,9 с, Waiting for
//      server response — 40 мс;
//   в) Content Download — 3 с, ответ весит 20 МБ; Waiting for server
//      response — 50 мс.
// Проверка не показывает верные ответы — только сколько совпало.
// ============================================================
type Culprit = 'сервер' | 'сеть' | 'тяжёлый ответ';

const answer1: Culprit[] = [
  // три ответа по порядку: а, б, в
  'сервер',
  'сеть',
  'тяжёлый ответ',
];
const task1 = checkAnswers('Задание 1', answer1);

// ============================================================
// ЗАДАНИЕ 2 (методы и заголовки, п. 2 и 4): В корзине должно стать ровно
// 3 свечи (у свечи id 2). Запрос уже написан, но в каждой строке —
// неверное значение. Исправьте в самом коде значения 'POST', 1 в адресе,
// 'text/plain' и 1 в body. Комментарии справа — подсказки, их не трогайте.
// ✓ — когда сервер ответит {"id":2,"qty":3}.
// ============================================================
const setCandles: HttpRequest = {
  // по одному исправлению в каждой строке ниже
  method: 'PUT', // какой метод «задаёт», а не «добавляет»? (таблица п. 2)
  url: `${SHOP}/cart/2`, // чей id в конце адреса — тостера или свечи?
  headers: { 'Content-Type': 'application/json' }, // тип JSON-тела (п. 4)
  body: '{"qty":3}', // сколько штук должно стать?
};
const task2 = checkRequest('Задание 2', setCandles, {
  status: 200,
  body: '{"id":2,"qty":3}',
});

// ============================================================
// ЗАДАНИЕ 3 (коды ответов, п. 3, 4 и 7): Не отправляя запросы, впишите
// код ответа для каждого — числом, по порядку (а, б, в, г). Сервер
// магазина не принимает пустой отзыв: текст из одних пробелов — пустой.
// Проверка не показывает верные ответы — только сколько совпало.
// ============================================================
// а) товара 7 в магазине нет:
const getProduct7: HttpRequest = { method: 'GET', url: `${SHOP}/products/7` };
// б) токен с опечаткой:
const ordersWrongToken: HttpRequest = {
  method: 'GET',
  url: `${SHOP}/orders`,
  headers: { Authorization: 'Bearer demo-tokem' },
};
// в) отзыв из пробелов:
const emptyReview: HttpRequest = {
  method: 'POST',
  url: `${SHOP}/reviews`,
  headers: { 'Content-Type': 'application/json' },
  body: '{"text":"   "}',
};
// г) отзыв с заголовком text/plain:
const reviewAsText: HttpRequest = {
  method: 'POST',
  url: `${SHOP}/reviews`,
  headers: { 'Content-Type': 'text/plain' },
  body: '{"text":"Свеча пахнет ванилью"}',
};
const answer3: number[] = [
  // четыре кода по порядку: а, б, в, г
  404, 401, 400, 415,
];
// Запросы проверка только показывает текстом — они никуда не уходят
const task3 = checkAnswers('Задание 3', answer3, [
  getProduct7,
  ordersWrongToken,
  emptyReview,
  reviewAsText,
]);

// ============================================================
// ЗАДАНИЕ 4 (адрес и токен, п. 2 и 7): Нужно получить заказы с сервера
// магазина. Сервер отдаёт их только с токеном (demo-token). Запрос уже
// написан, но в каждой строке — неверное значение. Исправьте в самом коде
// значения 'PUT', /products и 'demo-token'. Комментарии справа —
// подсказки, их не трогайте.
// ✓ — когда сервер ответит [{"id":1,"title":"Тостер"}].
// ============================================================
const myOrders: HttpRequest = {
  // по одному исправлению в каждой строке ниже
  method: 'GET', // какой метод «прочитать»? (таблица п. 2)
  url: `${SHOP}/orders`, // какой адрес у заказов? (REST, п. 2)
  headers: { Authorization: 'Bearer demo-token' }, // тип перед токеном (п. 7)
};
const task4 = checkRequest('Задание 4', myOrders, {
  status: 200,
  body: '[{"id":1,"title":"Тостер"}]',
});

// ============================================================
// ЗАДАНИЕ 5 (CORS, п. 5): Вы — бэкендер сервера магазина. Страница с
// http://localhost:5173 запрашивает GET /products, а JS ответа не
// получает. Заголовок ответа уже написан, но значение в нём неверное.
// Исправьте в самом коде значение 'http://localhost:5174'. Комментарии —
// подсказки, их не трогайте. ✓ — когда JS получит ответ; при ✗ причина —
// в консоли.
// ============================================================
const productsHeaders: ServerHeaders = {
  // чей origin пускаем: страницы или сервера магазина? (п. 5)
  'Access-Control-Allow-Origin': 'http://localhost:5173',
};
const task5 = checkCors(
  'Задание 5',
  { method: 'GET', path: '/products' },
  { response: productsHeaders },
  200,
);

// ============================================================
// ЗАДАНИЕ 6 (preflight, п. 5 и 6): Тот же сервер. Страница отправляет PUT
// /cart/1 с JSON-телом. Заголовки двух ответов сервера — на preflight
// (OPTIONS) и на сам PUT — уже написаны, но три значения в них неверные.
// Исправьте в самом коде значения 'GET, POST', 'Authorization' и
// 'http://localhost:5173/'. Комментарии — подсказки, их не трогайте.
// ✓ — когда JS получит ответ; при ✗ причина — в консоли.
// ============================================================
// Ответ на preflight: «можно ли PUT с заголовком Content-Type?»
const cartPreflight: ServerHeaders = {
  'Access-Control-Allow-Origin': 'http://localhost:5173',
  // каким методам можно? Страница шлёт PUT
  'Access-Control-Allow-Methods': 'GET, POST, PUT',
  // какой заголовок запроса разрешить? Тело — JSON (п. 4)
  'Access-Control-Allow-Headers': 'Content-Type',
};
// Ответ на сам PUT
const cartResponse: ServerHeaders = {
  // origin — точь-в-точь как в заголовке Origin (п. 5)
  'Access-Control-Allow-Origin': 'http://localhost:5173',
};
const task6 = checkCors(
  'Задание 6',
  {
    method: 'PUT',
    path: '/cart/1',
    headers: { 'Content-Type': 'application/json' },
    body: '{"qty":2}',
  },
  { response: cartResponse, preflight: cartPreflight },
  200,
);

// ============================================================
// ЗАДАНИЕ 7 (будет ли preflight, п. 6): Страница с http://localhost:5173
// отправляет запросы на http://localhost:5174. Для каждого впишите true,
// если перед ним уйдёт preflight (OPTIONS), и false, если нет:
//   а) GET /products;
//   б) POST /reviews с Content-Type: text/plain;
//   в) POST /reviews с Content-Type: application/json;
//   г) DELETE /cart/1;
//   д) GET /orders с заголовком Authorization.
// Проверка не показывает верные ответы — только сколько совпало.
// ============================================================
const answer7: boolean[] = [
  false, // а) GET
  false, // б) POST + text/plain
  true, // в) POST + application/json
  true, // г) DELETE
  true, // д) GET + Authorization
];
const task7 = checkAnswers('Задание 7', answer7);

// ============================================================
// ЗАДАНИЕ 8 (сложнее; токен и preflight — п. 6 и 7): Тот же сервер.
// Страница запрашивает GET /orders с токеном в заголовке Authorization.
// Метод GET, тела нет — а JS ответа не получает. Заголовки ответа на
// preflight и на сам GET уже написаны, но два значения неверные.
// Исправьте в самом коде значения 'Content-Type' и
// 'http://localhost:5174'. Комментарии — подсказки, их не трогайте.
// ✓ — когда JS получит ответ; при ✗ причина — в консоли.
// ============================================================
// Ответ на preflight
const ordersPreflight: ServerHeaders = {
  'Access-Control-Allow-Origin': 'http://localhost:5173',
  'Access-Control-Allow-Methods': 'GET',
  'Access-Control-Allow-Headers': 'Authorization', // Исправлено
};
// Ответ на сам GET
const ordersResponse: ServerHeaders = {
  'Access-Control-Allow-Origin': 'http://localhost:5173', // Исправлено
};
const task8 = checkCors(
  'Задание 8',
  {
    method: 'GET',
    path: '/orders',
    headers: { Authorization: 'Bearer demo-token' },
  },
  { response: ordersResponse, preflight: ordersPreflight },
  200,
);

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): В PR пришло: «Список товаров
// падает с ошибкой CORS. Бэкендер говорит, что в Postman всё работает,
// значит, баг на фронте. Добавил повтор запроса три раза при ошибке».
// Одной-двумя фразами: почему повтор не поможет и что попросить у
// бэкендера?
// ============================================================
/*
  YOUR ANSWER HERE (почему повтор не поможет и что попросить у бэкендера):

  Повтор не поможет, так как CORS — это блокировка браузера из-за отсутствия заголовка разрешения (в Postman его нет, поэтому работает). Попросите бэкендера добавить заголовок Access-Control-Allow-Origin для адреса фронта, а если есть preflight — настроить ответ на OPTIONS.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function HttpAndCorsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · HTTP и CORS — задания</h1>
      <p className="lesson__lead">
        ✓ — ответ совпал, ✗ — под заданием видно, чем он отличается. Задание 9 —
        письменное, в файле. Держите открытой консоль: в заданиях 5, 6 и 8
        причина ✗ — там.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
      {task8}
    </article>
  );
}
