/*
  Блок 1.12 · Тема 1: HTTP и браузер, CORS — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «01_http_and_cors.demo». Страница — строго
                  http://localhost:5173 (не 127.0.0.1)
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: запрос пункта здесь, на странице — он же текстом и кнопка
  «отправить». Ответ появляется под кнопкой. Держите открытыми F12 →
  Network (фильтр All, Блок 1.7) и Console: половина этой темы видна
  только там. Сервер — учебный API из api-server.ts, его запускает сам
  npm run dev; каждый его ответ — строкой [API :5174] в терминале, где
  запущен npm run dev.
  Отправку делает пульт (lab.tsx), потому что fetch — следующая тема (03).
  Здесь важно, что уходит по сети и что приходит в ответ.
  Слова темы:
    запрос (request)  — метод + адрес + заголовки + тело (не всегда);
    ответ (response)  — статус + заголовки + тело;
    origin            — схема + хост + порт: http://localhost:5173.
*/
import { SHOP, Try } from './lab';
import type { HttpRequest } from './lab';

// ------------------------------------------------------------
// 1. От адреса до страницы
// ------------------------------------------------------------
// Проблема: «страница открывается 3 секунды». Где теряется время — в сети,
// на сервере или в браузере? Без этапов не видно, где искать.
// Решение: путь от адреса до пикселей — шесть этапов:
//   1. DNS          — имя shop.ru → IP-адрес сервера;
//   2. TCP + TLS    — соединение с сервером и шифрование (для https);
//   3. HTTP         — запрос GET / и ответ: HTML;
//   4. разбор       — HTML → DOM, CSS → CSSOM;
//   5. раскладка    — layout: размер и место каждого элемента;
//   6. рисование    — paint: пиксели на экране.
// Разбор:
//   этапы 1–3 — сеть и сервер: их время видно в Network → Timing;
//   этапы 4–6 — работа браузера. Раскладку вы уже встречали: reflow из
//     Блока 1.6 — это повтор этапа 5 после изменения DOM.
// Посмотреть: Network → перезагрузить страницу (F5) → первая строка (сам
//   документ) → вкладка Timing:
//     DNS Lookup, Initial connection, SSL — этапы 1–2;
//     Waiting for server response        — сервер думает;
//     Content Download                   — ответ скачивается.
//   На localhost DNS и SSL почти нулевые — откройте любой https-сайт.
// Для любопытных: этапы 4–6 по шагам показывает вкладка Performance.
// Запомнить: «медленно» — сначала Network → Timing: сеть, сервер (Waiting)
// или скачивание.

// ------------------------------------------------------------
// 2. Методы: что запрос делает
// ------------------------------------------------------------
// Проблема: на «Оформить заказ» нажали дважды — ушло два одинаковых POST:
const createOrder: HttpRequest = { method: 'POST', url: `${SHOP}/orders` };
// Отправьте его два раза: в ответах разные id (например, 1 и 2) — два
// заказа вместо одного. А PUT с тем же телом дважды — в корзине всё равно
// 2 штуки:
const setCartQty: HttpRequest = {
  method: 'PUT',
  url: `${SHOP}/cart/1`,
  headers: { 'Content-Type': 'application/json' },
  body: '{"qty":2}',
};
// Решение: метод говорит серверу, что сделать, и от него зависит, можно ли
// повторить запрос:
//   GET     — прочитать;            тела нет, ничего не меняет;
//   POST    — создать;              повтор создаёт ещё одну запись;
//   PUT     — заменить целиком;     повтор — тот же итог;
//   PATCH   — изменить часть;
//   DELETE  — удалить;              повтор — тот же итог.
// Разбор:
//   POST /orders  — «создай заказ»: каждый запрос — новый заказ;
//   PUT /cart/1   — «у товара 1 в корзине ровно 2»: сколько раз ни
//                   повтори, будет 2. Такой метод называют идемпотентным
//                   (GET, PUT, DELETE), POST — нет.
//   В терминале перед каждым PUT — строка OPTIONS: это preflight, п. 6.
// Запомнить: повтор POST создаёт новую запись, повтор GET, PUT, DELETE
// даёт тот же итог.

// ------------------------------------------------------------
// 3. Коды ответов: чья ошибка
// ------------------------------------------------------------
// Проблема: «запрос не работает». Пока не виден код ответа, непонятно,
// что чинить — запрос или сервер. Четыре запроса — четыре разных ответа:
const getToaster: HttpRequest = { method: 'GET', url: `${SHOP}/products/1` };
const getMissing: HttpRequest = { method: 'GET', url: `${SHOP}/products/99` };
const getOrders: HttpRequest = { method: 'GET', url: `${SHOP}/orders` };
const getBroken: HttpRequest = { method: 'GET', url: `${SHOP}/broken` };
// Решение: первая цифра кода — группа:
//   2xx — успех:          200 OK, 201 Created (создано),
//                         204 No Content (успех, тела нет);
//   3xx — перенаправление: 301 «адрес переехал», 304 «бери из кэша»;
//   4xx — ошибка запроса: 400 неверные данные, 401 не вошли,
//                         403 вошли, но нельзя, 404 нет такого;
//   5xx — ошибка сервера: 500 сервер упал, 503 сервер недоступен.
// Разбор:
//   /products/1   → 200 — товар есть;
//   /products/99  → 404 — товара 99 нет: запрос верный по форме, но
//                   просим несуществующее;
//   /orders       → 401 — заказы только для вошедших (вход — п. 7);
//   /broken       → 500 — запрос в порядке, сломался сервер.
// Запомнить: 4xx — менять запрос (адрес, данные, вход), 5xx — проблема на
// сервере.

// ------------------------------------------------------------
// 4. Заголовки: что сказано о запросе
// ------------------------------------------------------------
// Проблема: тело — JSON, а сервер отвечает 415 Unsupported Media Type:
const reviewAsText: HttpRequest = {
  method: 'POST',
  url: `${SHOP}/reviews`,
  headers: { 'Content-Type': 'text/plain' },
  body: '{"text":"Хороший тостер"}',
};
// Сервер видит строку, но заголовок говорит «это просто текст» — разбирать
// её как JSON он не станет.
// Решение: заголовок Content-Type: application/json — «в теле JSON»:
const reviewAsJson: HttpRequest = {
  method: 'POST',
  url: `${SHOP}/reviews`,
  headers: { 'Content-Type': 'application/json' },
  body: '{"text":"Хороший тостер"}',
};
// Разбор: заголовки — строки «имя: значение» о самом запросе или ответе.
// Главные:
//   Content-Type     — формат тела: и в запросе, и в ответе;
//   Accept           — какой формат ответа клиент ждёт;
//   Authorization    — кто я: токен (п. 7);
//   Cookie,
//   Set-Cookie       — кука: сервер ставит, браузер приносит (п. 7);
//   Cache-Control    — можно ли хранить ответ в кэше;
//   Origin,
//   Access-Control-* — CORS (п. 5–6).
// Часть заголовков браузер добавляет сам — Origin, Cookie, User-Agent: их
// нет в запросе на странице, но они видны в Network → Headers.
// Запомнить: тело JSON — вместе с Content-Type: application/json.

// ------------------------------------------------------------
// 5. CORS: ответ пришёл, а JS его не получил
// ------------------------------------------------------------
// Проблема: сервер магазина — на порту 5174, страница — на 5173:
const productsNoCors: HttpRequest = {
  method: 'GET',
  url: `${SHOP}/no-cors/products`,
};
// На странице — «JS ответа не получил: TypeError: Failed to fetch». В
// терминале npm run dev — «GET /no-cors/products → 200»: сервер запрос
// получил и ответил. В консоли — почему ответ не отдали странице:
//   Access to fetch at 'http://localhost:5174/no-cors/products' from origin
//   'http://localhost:5173' has been blocked by CORS policy: No
//   'Access-Control-Allow-Origin' header is present on the requested
//   resource.
// Ответ сервера (api-server.ts, /no-cors/products):
//   HTTP/1.1 200 OK
//   Content-Type: application/json; charset=utf-8
// Решение: сервер добавляет в ответ заголовок-разрешение:
//   HTTP/1.1 200 OK
//   Content-Type: application/json; charset=utf-8
//   Access-Control-Allow-Origin: http://localhost:5173
const products: HttpRequest = { method: 'GET', url: `${SHOP}/products` };
// Разбор:
//   origin = схема + хост + порт. http://localhost:5173 и
//     http://localhost:5174 — разные origin: порт другой;
//   браузер сам кладёт в запрос заголовок Origin: http://localhost:5173 —
//     откуда пришла страница;
//   правило браузера (same-origin policy): ответ с чужого origin странице
//     не отдаётся, пока сервер не разрешит заголовком
//     Access-Control-Allow-Origin. Так браузер защищает пользователя:
//     чужой сайт не прочитает его данные с сайта, где он вошёл;
//   запрос при этом ушёл и выполнился (это простой запрос; у остальных —
//     п. 6): CORS запрещает только прочитать ответ. В Network строка
//     красная — CORS error;
//   Postman и curl — не браузер, правила CORS у них нет: «в Postman
//     работает» ничего не говорит о CORS.
// Чинится на сервере: на фронтенде этот заголовок не добавить.
// Для любопытных: в разработке выручает прокси Vite (server.proxy) —
// страница ходит на свой origin, а Vite пересылает запрос на API.
// Запомнить: ошибка CORS — сервер не прислал Access-Control-Allow-Origin;
// чинят на сервере, а что пришло — смотрят в Network.

// ------------------------------------------------------------
// 6. Preflight: запрос «можно?» перед запросом
// ------------------------------------------------------------
// Проблема: PUT с JSON на сервер, который не отвечает на OPTIONS:
const cartNoPreflight: HttpRequest = {
  method: 'PUT',
  url: `${SHOP}/no-preflight/cart/1`,
  headers: { 'Content-Type': 'application/json' },
  body: '{"qty":2}',
};
// На странице — «JS ответа не получил». В терминале — только
// «OPTIONS /no-preflight/cart/1 → 405»: сам PUT на сервер не пришёл. В
// консоли:
//   Access to fetch at 'http://localhost:5174/no-preflight/cart/1' from
//   origin 'http://localhost:5173' has been blocked by CORS policy:
//   Response to preflight request doesn't pass access control check: No
//   'Access-Control-Allow-Origin' header is present on the requested
//   resource.
// Решение: сервер отвечает на OPTIONS, что разрешено:
//   HTTP/1.1 204 No Content
//   Access-Control-Allow-Origin: http://localhost:5173
//   Access-Control-Allow-Methods: GET, POST, PUT, DELETE
//   Access-Control-Allow-Headers: Content-Type, Authorization
// Тот же запрос на маршрут, где сервер это умеет, — setCartQty из п. 2:
// в терминале две строки — OPTIONS → 204, потом PUT → 200.
// Разбор:
//   «простой» запрос браузер отправляет сразу: метод GET, HEAD или POST,
//     без своих заголовков, Content-Type — только text/plain или формат
//     HTML-формы. Так ушли запросы п. 3 и reviewAsText из п. 4;
//   остальные — PUT, PATCH, DELETE, Content-Type: application/json,
//     заголовок Authorization — сначала идут запросом OPTIONS (preflight):
//     «можно с origin 5173 метод PUT с заголовком Content-Type?»;
//   ответ preflight без разрешения — основной запрос не уходит вовсе.
// Запомнить: PUT/DELETE, JSON или Authorization на чужой origin — сначала
// OPTIONS; сервер отвечает на него Allow-Origin, Allow-Methods и
// Allow-Headers.

// ------------------------------------------------------------
// 7. Кука или токен: как сказать серверу «это я»
// ------------------------------------------------------------
// Проблема: HTTP не помнит прошлых запросов. Вошли — а следующий запрос
// для сервера снова от незнакомца:
const meBefore: HttpRequest = { method: 'GET', url: '/api/me' };
const ordersNoToken: HttpRequest = { method: 'GET', url: `${SHOP}/orders` };
// Оба → 401. Способов «напомнить» два.
// Решение 1 — кука. Вход на своём сервере (тот же origin, что страница):
const loginCookie: HttpRequest = { method: 'POST', url: '/api/login' };
const meAfter: HttpRequest = { method: 'GET', url: '/api/me' };
const logoutCookie: HttpRequest = { method: 'POST', url: '/api/logout' };
// Ответ на вход — с заголовком
//   Set-Cookie: session=anna; HttpOnly; SameSite=Lax; Path=/
// Теперь /api/me → 200, хотя запрос тот же, что meBefore: заголовок
// Cookie: session=anna браузер добавил сам (Network → Headers → Request
// Headers).
// Решение 2 — токен. Сервер магазина выдаёт токен в теле ответа:
const loginToken: HttpRequest = { method: 'POST', url: `${SHOP}/login` };
// А дальше код сам кладёт его в каждый запрос:
const ordersWithToken: HttpRequest = {
  method: 'GET',
  url: `${SHOP}/orders`,
  headers: { Authorization: 'Bearer demo-token' },
};
// Разбор:
//                   кука                         токен
//   кто приносит    браузер — сам, в каждый      ваш код — в каждый запрос,
//                   запрос на этот сервер        Authorization: Bearer …
//   виден ли JS     с HttpOnly — нет:            да: код его хранит
//                   document.cookie пустой       и подставляет
//                   (Блок 1.6)
//   чужой origin    нужна отдельная настройка    Authorization →
//                   (для любопытных)             preflight (п. 6)
// Где хранить токен и чем опасны оба способа (XSS, CSRF) — Блок 1.15.
// Для любопытных: на чужой origin куку браузер отправит, только если код
// попросит (credentials) и сервер ответит
// Access-Control-Allow-Credentials: true.
// Запомнить: куку в запрос кладёт браузер, токен — ваш код в заголовке
// Authorization.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function HttpAndCorsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · HTTP и браузер, CORS</h1>
      <p className="lesson__lead">
        Код и разбор пунктов — в файле 01_http_and_cors.demo.tsx. Здесь —
        запросы: отправляйте и сверяйте ответ с разбором. Держите открытыми F12
        → Network и Console, а терминал с npm run dev — рядом.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. От адреса до страницы</h2>
        <p className="lesson__text">
          Живого примера нет: откройте Network, обновите страницу и посмотрите
          вкладку Timing у первой строки. Этапы — в файле.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Методы</h2>
        <p className="lesson__text">
          Отправьте каждый запрос два раза и сравните ответы.
        </p>
        <div className="lesson__example">
          <Try label="Отправить POST" request={createOrder} />
        </div>
        <div className="lesson__example">
          <Try label="Отправить PUT" request={setCartQty} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Коды ответов</h2>
        <div className="lesson__example">
          <Try label="Товар 1" request={getToaster} />
        </div>
        <div className="lesson__example">
          <Try label="Товар 99" request={getMissing} />
        </div>
        <div className="lesson__example">
          <Try label="Заказы" request={getOrders} />
        </div>
        <div className="lesson__example">
          <Try label="Сломанный адрес" request={getBroken} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Заголовки</h2>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение»: тело одинаковое, заголовок
          разный.
        </p>
        <div className="lesson__example">
          <Try label="Отправить как текст" request={reviewAsText} />
        </div>
        <div className="lesson__example">
          <Try label="Отправить как JSON" request={reviewAsJson} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. CORS</h2>
        <p className="lesson__text">
          Сверху — «Проблема»: после отправки посмотрите консоль, Network и
          терминал. Снизу — «Решение»: тот же сервер, но с разрешением.
        </p>
        <div className="lesson__example">
          <Try label="Без разрешения" request={productsNoCors} />
        </div>
        <div className="lesson__example">
          <Try label="С разрешением" request={products} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. Preflight</h2>
        <p className="lesson__text">
          Сверху — «Проблема»: сервер не отвечает на OPTIONS. Снизу — «Решение»:
          в терминале перед PUT строка OPTIONS → 204.
        </p>
        <div className="lesson__example">
          <Try label="Без ответа на OPTIONS" request={cartNoPreflight} />
        </div>
        <div className="lesson__example">
          <Try label="С ответом на OPTIONS" request={setCartQty} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. Кука или токен</h2>
        <p className="lesson__text">
          Кука: «Кто я» → «Войти» → снова «Кто я» → «Выйти». В Network у второго
          «Кто я» — заголовок Cookie.
        </p>
        <div className="lesson__example">
          <Try label="Кто я" request={meBefore} />
        </div>
        <div className="lesson__example">
          <Try label="Войти (кука)" request={loginCookie} />
        </div>
        <div className="lesson__example">
          <Try label="Кто я — после входа" request={meAfter} />
        </div>
        <div className="lesson__example">
          <Try label="Выйти" request={logoutCookie} />
        </div>
        <p className="lesson__text">
          Токен: заказы без токена → вход → заказы с токеном.
        </p>
        <div className="lesson__example">
          <Try label="Заказы без токена" request={ordersNoToken} />
        </div>
        <div className="lesson__example">
          <Try label="Войти (токен)" request={loginToken} />
        </div>
        <div className="lesson__example">
          <Try label="Заказы с токеном" request={ordersWithToken} />
        </div>
      </section>
    </article>
  );
}
