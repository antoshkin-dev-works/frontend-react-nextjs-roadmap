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
    HTTP              — правила обмена «запрос → ответ» между браузером и
                        сервером (HyperText Transfer Protocol); HTTPS —
                        то же, но зашифровано;
    API               — адреса сервера для программ (Application
                        Programming Interface): отдают данные (JSON),
                        а не страницы; REST API — где адрес называет
                        данные, а метод — действие (п. 2);
    запрос (request)  — метод + адрес + заголовки + тело (не всегда);
    ответ (response)  — код (п. 3) + заголовки + тело;
    origin            — схема + хост + порт: http://localhost:5173 —
                        схема http, хост localhost, порт 5173.
*/
import { SHOP, Try } from './lab';
import type { HttpRequest } from './lab';

// ------------------------------------------------------------
// 1. От адреса до страницы
// ------------------------------------------------------------
// Проблема: список товаров приходит через 2 секунды:
const slowProducts: HttpRequest = {
  method: 'GET',
  url: `${SHOP}/slow-products`,
};
// Где ушли эти 2 секунды — в сети, на сервере? Общее время «2 с» этого не
// говорит, а чинить надо разное.
// Решение: Network → щёлкнуть строку slow-products → вкладка Timing. Там
// время запроса по этапам: почти все 2 секунды — в строке «Waiting for
// server response». Значит, долго думал сервер, а сеть ни при чём.
// Разбор — строки Timing по порядку (имена — как в Chrome), справа — кого
// чинить, если строка долгая:
//   DNS Lookup          — поиск сервера по имени. DNS (Domain Name
//                         System) — «телефонная книга» интернета:
//                         shop.ru → IP-адрес, номер сервера в сети;  сеть
//   Initial connection  — браузер подключается к серверу;          сеть
//   SSL                 — договор о шифровании, только для https.
//                         SSL — старое имя, сейчас это TLS
//                         (Transport Layer Security);              сеть
//   Request sent        — запрос ушёл;
//   Waiting for server
//   response            — сервер готовит ответ;                    сервер
//   Content Download    — ответ скачивается: долго,
//                         если ответ большой;             тяжёлый ответ
// У нас всё на localhost по http, поэтому DNS и SSL — около нуля. На
// любом https-сайте они уже видны.
// Так идёт любой запрос, в том числе за самой страницей. Когда вводят
// адрес, браузер после ответа ещё строит страницу из HTML:
//   адрес → DNS → соединение и TLS → HTTP-запрос и ответ (HTML)
//         → DOM и CSSOM → раскладка (layout) → рисование (paint).
// Первые этапы видно в Timing. Последние три — работа браузера, их в
// Timing нет:
//   DOM     — дерево элементов из HTML (Блок 1.6);
//   CSSOM   — такое же дерево для CSS: какие стили к какому элементу
//             (CSS Object Model);
//   layout  — расчёт размеров и мест всех элементов; reflow из Блока 1.6 —
//             это его повтор после изменения DOM;
//   paint   — закрашивание пикселей на экране.
// Запомнить: «медленно» — смотреть Timing: долгий Waiting — сервер, долгие
// DNS и соединение — сеть, долгий Content Download — тяжёлый ответ.

// ------------------------------------------------------------
// 2. Методы и REST: что запрос делает
// ------------------------------------------------------------
// Проблема: запрос может уйти дважды — двойной клик, повтор после обрыва
// сети. Повторим «Оформить заказ»:
const createOrder: HttpRequest = { method: 'POST', url: `${SHOP}/orders` };
// Отправьте два раза: в ответах разные id (например, 1 и 2) — два заказа
// вместо одного. А этому запросу повтор не вредит:
const setCartQty: HttpRequest = {
  method: 'PUT', // «пусть будет так»: задать, а не добавить
  url: `${SHOP}/cart/1`, // позиция корзины: товар 1 (тостер)
  headers: { 'Content-Type': 'application/json' }, // тело — JSON (п. 4)
  body: '{"qty":2}', // каким быть: ровно 2 штуки
};
// Отправьте два раза: оба ответа {"id":1,"qty":2} — в корзине как было 2.
// Решение: перед повтором смотреть на метод. Он говорит серверу, что
// сделать, и от него зависит, что даст повтор:
//   метод    адрес          что делает          повтор
//   GET      /products/1    прочитать           ничего не меняет
//   POST     /orders        создать новое       ещё одна запись — дубль
//   PUT      /cart/1        заменить целиком    тот же итог
//   PATCH    (у нас нет)    изменить часть      как устроит сервер
//   DELETE   /cart/1        удалить             тот же итог
// Разбор:
//   адрес называет данные (ресурс): /products — все товары, /products/1 —
//     товар 1; метод — что с ними сделать. API, устроенный так, называют
//     REST API (REST — Representational State Transfer);
//   POST /orders — «создай заказ»: сервер не знает, что это тот же клик,
//     и каждый раз заводит новый;
//   PUT /cart/1 — «товара 1 в корзине — 2»: повтор записывает то же число
//     поверх того же;
//   идемпотентность — когда 1 и 5 одинаковых запросов оставляют на сервере
//     одно и то же: GET, PUT, DELETE идемпотентны, POST — нет;
//   в терминале перед PUT — строка OPTIONS: это preflight, п. 6.
// Запомнить: REST — адрес называет данные, метод — действие; POST —
// «создай ещё», повтор = дубль; PUT — «пусть будет так», повтор безвреден.

// ------------------------------------------------------------
// 3. Коды ответов: чья ошибка
// ------------------------------------------------------------
// Проблема: «запрос не работает». Пока не виден код ответа, непонятно,
// что чинить — запрос или сервер. Четыре запроса — четыре разных ответа:
const getToaster: HttpRequest = { method: 'GET', url: `${SHOP}/products/1` };
const getMissing: HttpRequest = { method: 'GET', url: `${SHOP}/products/99` };
const getOrders: HttpRequest = { method: 'GET', url: `${SHOP}/orders` };
const getBroken: HttpRequest = { method: 'GET', url: `${SHOP}/broken` };
// Решение: код — три цифры, первая — группа (2xx — любой код на 2):
//   2xx — успех:          200 OK (готово), 201 Created (создано),
//                         204 No Content (успех, тела нет);
//   3xx — перенаправление: 301 «адрес переехал», 304 «бери из кэша»;
//   4xx — ошибка запроса: 400 неверные данные;
//                         401 сервер не знает, кто вы: не вошли
//                             или токен неверный;
//                         403 вошли, но нельзя; 404 нет такого;
//                         405 этот метод здесь не принимают;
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
// Проблема: тело — JSON, а сервер отвечает 415 Unsupported Media Type —
// «такой формат тела не принимаю»:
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
//   Authorization    — кто я: токен (п. 7);
//   Cookie,
//   Set-Cookie       — кука: сервер ставит, браузер приносит (п. 7);
//   Origin,
//   Access-Control-* — CORS (п. 5–6).
// Часть заголовков браузер добавляет сам — Origin, Cookie: их нет в
// запросе на странице, но они видны в Network → Headers.
// Запомнить: тело JSON — вместе с Content-Type: application/json.

// ------------------------------------------------------------
// 5. CORS: ответ пришёл, а JS его не получил
// ------------------------------------------------------------
// Проблема: сервер магазина — на порту 5174, страница — на 5173:
const productsNoCors: HttpRequest = {
  method: 'GET',
  url: `${SHOP}/no-cors/products`,
};
// На странице — «JS ответа не получил: TypeError: Failed to fetch»
// («загрузить не удалось»: причину браузер JS не говорит). В терминале
// npm run dev — «GET /no-cors/products → 200»: сервер запрос получил и
// ответил. В консоли — почему ответ не отдали странице:
//   Access to fetch at 'http://localhost:5174/no-cors/products' from origin
//   'http://localhost:5173' has been blocked by CORS policy: No
//   'Access-Control-Allow-Origin' header is present on the requested
//   resource.
// Ответ сервера (api-server.ts, /no-cors/products):
//   HTTP/1.1 200 OK                                ← версия HTTP и код
//   Content-Type: application/json; charset=utf-8  ← заголовки
// Решение: сервер добавляет в ответ заголовок-разрешение. Это и есть CORS
// (Cross-Origin Resource Sharing — «доступ с чужого origin»):
//   HTTP/1.1 200 OK
//   Content-Type: application/json; charset=utf-8
//   Access-Control-Allow-Origin: http://localhost:5173
const products: HttpRequest = { method: 'GET', url: `${SHOP}/products` };
// Разбор:
//   origin = схема + хост + порт. http://localhost:5173 и
//     http://localhost:5174 — разные origin: порт другой;
//   браузер сам кладёт в запрос заголовок Origin: http://localhost:5173 —
//     откуда пришла страница;
//   правило браузера (same-origin policy — «правило одного origin»):
//     ответ с чужого origin странице не отдаётся, пока сервер не разрешит
//     заголовком Access-Control-Allow-Origin. Так браузер защищает
//     пользователя: чужой сайт не прочитает его данные с сайта, где он вошёл;
//   значение — origin точь-в-точь как в заголовке Origin: без пути и без
//     «/» в конце. http://localhost:5173/ уже не совпадёт;
//   запрос при этом ушёл и выполнился (это простой запрос; у остальных —
//     п. 6): CORS запрещает только прочитать ответ. В Network строка
//     красная — CORS error;
//   Postman (программа для ручной отправки запросов) и curl (то же в
//     терминале) — не браузер, правила CORS у них нет: «в Postman
//     работает» ничего не говорит о CORS.
// Чинится на сервере: на фронтенде этот заголовок не добавить.
// Для любопытных: в разработке выручает прокси Vite (server.proxy) —
// страница ходит на свой origin, а Vite пересылает запрос на API.
// Запомнить: ошибка CORS — сервер не прислал Access-Control-Allow-Origin;
// чинят на сервере, а что пришло — смотрят в Network.
// CORS-ошибка = сервер не прислал заголовок Access-Control-Allow-Origin,
// разрешающий именно вашему origin читать ответ. Запрос при этом дошёл и
//  выполнился, но браузер не показал результат JS. Чинится на сервере.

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
// «OPTIONS /no-preflight/cart/1 → 405» (метод не принимают, п. 3): сам
// PUT на сервер не пришёл. OPTIONS браузер отправил сам — это метод
// «что можно?». В консоли:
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
// Три строки отвечают: с какого origin, какими методами и с какими
// заголовками можно.
// Тот же запрос на маршрут, где сервер это умеет, — setCartQty из п. 2:
// в терминале две строки — OPTIONS → 204, потом PUT → 200.
// Разбор:
//   preflight («предполётная проверка») — запрос OPTIONS перед основным:
//     «можно с origin 5173 метод PUT с заголовком Content-Type?». Нужен
//     ли он, браузер решает по самому запросу:
//                     уходит сразу              сначала OPTIONS
//     метод           GET, POST                 PUT, PATCH, DELETE
//     Content-Type    нет, text/plain           application/json
//                     или формат <form> (Блок 1.1)
//     Authorization   нет                       есть
//     Хоть одно из правой колонки — будет preflight. Всё из левой —
//     «простой» запрос, как в п. 3 и reviewAsText из п. 4;
//   ответ preflight без разрешения — основной запрос не уходит вовсе;
//   preflight прошёл — уходит основной запрос, и его ответ тоже должен
//     нести Access-Control-Allow-Origin, как в п. 5. Нет его — PUT на
//     сервере выполнится, а JS ответа не получит.
// Запомнить: PUT/DELETE, JSON или Authorization на чужой origin — сначала
// OPTIONS; сервер отвечает на него Allow-Origin, Allow-Methods и
// Allow-Headers, а на сам запрос — снова Allow-Origin.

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
//     session=anna — сама кука: имя и значение;
//     HttpOnly     — JS её не прочитает: document.cookie пустой (Блок 1.6);
//     SameSite=Lax — запросам с чужих сайтов браузер её почти не даёт
//                    (защита, Блок 1.15);
//     Path=/       — приносить на все адреса этого сервера.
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
// Bearer («предъявитель») — тип токена, пишется перед самим токеном.
// Разбор:
//                   кука                         токен
//   кто приносит    браузер — сам, в каждый      ваш код — в каждый запрос,
//                   запрос на этот сервер        Authorization: Bearer …
//   виден ли JS     с HttpOnly — нет             да: код его хранит
//                                                и подставляет
//   чужой origin    нужна отдельная настройка    Authorization →
//                   (тема 03)                    preflight (п. 6)
// Где хранить токен и чем опасны оба способа — атаки XSS (чужой скрипт на
// вашей странице) и CSRF (запрос от вашего имени с чужого сайта) — Блок
// 1.15.
// Запомнить: куку в запрос кладёт браузер, токен — ваш код в заголовке
// Authorization.

// HTTP и CORS — мнемоника

// 1. TIMING — где ушли секунды
//    DNS / Connect / SSL   → сеть
//    Waiting for server    → сервер думает
//    Content Download      → ответ тяжёлый
//    DOM → CSSOM → layout → paint — это уже браузер, не Timing

// 2. МЕТОДЫ = действие, адрес = данные (REST)
//    GET     прочитать     повтор безопасен
//    POST    создать       повтор = ДУБЛЬ
//    PUT     заменить      повтор = тот же итог
//    DELETE  удалить       повтор = тот же итог
//    Идемпотентны: GET, PUT, DELETE. POST — НЕТ.

// 3. КОДЫ ОТВЕТОВ — чья ошибка
//    2xx — ок (200, 201, 204)
//    3xx — переехало / кэш
//    4xx — виноват ЗАПРОС (400, 401 не вошёл, 403 нельзя, 404 нет, 405 метод)
//    5xx — виноват СЕРВЕР (500, 503)

// 4. ЗАГОЛОВКИ
//    Тело JSON → Content-Type: application/json
//    Забыл → 415 Unsupported Media Type

// 5. CORS — ответ пришёл, но JS его не видит
//    origin = схема + хост + порт (5173 ≠ 5174)
//    Браузер шлёт Origin, сервер должен ответить Access-Control-Allow-Origin
//    Запрос ВЫПОЛНИЛСЯ, но результат JS не отдали
//    Чинится ТОЛЬКО на сервере
//    Postman/curl CORS не проверяют → «в Postman работает» ≠ ок

// 6. PREFLIGHT (OPTIONS «можно?»)
//    Срабатывает, если хоть одно:
//      - метод PUT / PATCH / DELETE
//      - Content-Type: application/json
//      - есть Authorization
//    Сервер отвечает на OPTIONS: Allow-Origin + Allow-Methods + Allow-Headers
//    И на сам запрос — СНОВА Allow-Origin
//    Нет ответа на OPTIONS → основной запрос вообще не уходит

// 7. КУКА vs ТОКЕН — «это я»
//                 кука                  токен
//    кто кладёт   браузер сам           ваш код: Authorization: Bearer …
//    видит JS     нет (если HttpOnly)   да
//    чужой origin нужна настройка       → preflight
//    HTTP не помнит → без куки/токена каждый запрос = незнакомец (401)

// СВЕРХКОРОТКО:
// Timing — где тормозит · POST = дубль, PUT = ок · 4xx = ты, 5xx = сервер ·
// JSON → Content-Type · CORS = сервер не разрешил, чини на сервере ·
// PUT/JSON/токен → сначала OPTIONS · куку даёт браузер, токен даёшь ты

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
          Отправьте запрос и откройте в Network строку slow-products → вкладка
          Timing.
        </p>
        <div className="lesson__example">
          <Try label="Медленный список" request={slowProducts} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Методы и REST</h2>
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
