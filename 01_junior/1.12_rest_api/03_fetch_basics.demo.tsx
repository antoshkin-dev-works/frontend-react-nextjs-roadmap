/*
  Блок 1.12 · Тема 3: fetch и переменные окружения Vite — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «03_fetch_basics.demo». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: код пункта здесь, результат — на странице в рамке с тем же
  номером. Кнопка отправляет запрос из кода страницы — это уже не пульт
  (demo 01), а ваш собственный fetch. Держите открытыми F12 → Network и
  Console. Код, который tsc не пропустит, лежит в typeChecks под
  @ts-expect-error.
  Слова темы:
    fetch           — встроенная функция браузера: отправляет HTTP-запрос
                      и возвращает Promise<Response>;
    Response        — ответ сервера: код, заголовки и тело; тело ещё не
                      прочитано;
    res.ok          — true, если код ответа 200–299;
    бандл           — собранные JS-файлы, которые браузер скачивает
                      целиком; всё, что в них попало, видит любой;
    import.meta.env — переменные окружения Vite: подставляются в код при
                      сборке, в клиент попадают только с префиксом VITE_.
*/
import { useState } from 'react';
import { SHOP } from './lab';
import './lab.css';

// Код внутри никогда не запускается: он только для tsc
function typeChecks(checks: () => void): void {
  void checks;
}

interface Product {
  id: number;
  title: string;
  price: number;
}

// Адрес сервера берём из .env.development — п. 4
const API_URL: string = import.meta.env.VITE_API_URL;

// ------------------------------------------------------------
// 1. fetch возвращает Response, а не данные
// ------------------------------------------------------------
// Проблема: после await fetch ждут массив товаров — а получают Response.
typeChecks(() => {
  async function loadBroken(): Promise<Product[]> {
    // Property 'map' does not exist on type 'Response'.
    // @ts-expect-error — fetch вернул Response, а не массив
    return (await fetch(`${API_URL}/products`)).map((p) => p);
  }
  void loadBroken;
});
// В браузере это не ошибка типов, а TypeError: response.map is not a
// function. Response — не данные: это ответ целиком, тело в нём ещё
// лежит необработанным.
// Решение: прочитать тело вторым шагом:
async function loadProducts(): Promise<Product[]> {
  // 1. fetch отправляет запрос; await ждёт ответа целиком (заголовки и
  //    тело). Это ещё не данные, а объект Response.
  const response = await fetch(`${API_URL}/products`);
  // 2. response.json() читает тело и разбирает JSON. Тоже Promise —
  //    тело приходит по сети, а не мгновенно.
  const products = (await response.json()) as Product[];
  // 3. Тип Product[] мы обещаем сами: json() не проверяет форму данных.
  return products;
}
// Ответ, который вернул fetch, до чтения тела: в нём нет товаров — есть
// код, заголовки и поток тела.
async function runResponseOnly(): Promise<string> {
  const response = await fetch(`${API_URL}/products`);
  return [
    `typeof: ${typeof response}`,
    `response instanceof Response: ${response instanceof Response}`,
    `response.status: ${response.status}`,
    `есть ли .map: ${'map' in response}`,
    '',
    'Это ответ, а не товары: сначала прочитайте тело — response.json().',
  ].join('\n');
}
async function runParsed(): Promise<string> {
  const products = await loadProducts();
  return products
    .map((product) => `${product.title} — ${product.price} ₽`)
    .join('\n');
}
// Запомнить: fetch даёт Response; данные — в response.json(), это второй
// await. Тело можно прочитать один раз.

// ------------------------------------------------------------
// 2. HTTP-ошибка — не исключение
// ------------------------------------------------------------
// Проблема: try/catch вокруг fetch для несуществующего товара ничего не
// ловит: fetch отклоняется только при сетевом сбое (нет сети, CORS), а
// ответ 404 — это состоявшийся ответ.
async function runNotFoundNoCheck(): Promise<string> {
  const response = await fetch(`${API_URL}/products/99`);
  const data: unknown = await response.json();
  const product = data as Product;
  return [
    `try/catch не сработал — fetch не упал`,
    `response.ok: ${response.ok}`,
    `response.status: ${response.status}`,
    `product.title: ${String(product.title)}`,
    '',
    `JSON: ${JSON.stringify(data)}`,
  ].join('\n');
}
// Решение: проверить код самому — response.ok это status 200–299.
async function runNotFoundChecked(): Promise<string> {
  const response = await fetch(`${API_URL}/products/99`);
  // 1. ok === false — сервер ответил ошибкой, хотя запрос дошёл.
  if (!response.ok) {
    // 2. Бросаем сами: дальше пойдёт обычный catch вызывающего кода.
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }
  // 3. Сюда попадём только при 2xx — данные есть.
  const product = (await response.json()) as Product;
  return product.title;
}
// Запомнить: fetch не падает на 404/500 — HTTP-ошибку проверяют по
// response.ok; catch ловит только сетевой сбой.

// ------------------------------------------------------------
// 3. POST с JSON: метод, заголовок, тело
// ------------------------------------------------------------
// Проблема: тело — строка JSON, но серверу не сказали, что это JSON.
// Браузер по умолчанию поставит Content-Type: text/plain, и сервер
// ответит 415 «Ждём JSON».
async function runPostWithoutType(): Promise<string> {
  const response = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    body: JSON.stringify({ text: 'Свеча пахнет ванилью' }),
  });
  return [
    `${response.status} ${response.statusText}`,
    await response.text(),
    '',
    'Браузер сам поставил Content-Type: text/plain — сервер не стал',
    'разбирать тело как JSON.',
  ].join('\n');
}
// Решение: JSON.stringify превращает объект в строку, а заголовок
// Content-Type говорит серверу, как эту строку читать.
async function runPostJson(): Promise<string> {
  const response = await fetch(`${API_URL}/reviews`, {
    // 1. Метод действия — в опциях fetch, вторым аргументом.
    method: 'POST',
    // 2. Тип тела: без него сервер считает тело текстом (п. 1 demo 01).
    headers: { 'Content-Type': 'application/json' },
    // 3. По сети уходит строка, поэтому объект сначала в JSON.
    body: JSON.stringify({ text: 'Свеча пахнет ванилью' }),
  });
  // 4. Тело ответа читаем так же, как у GET.
  return `${response.status} ${response.statusText}\n${await response.text()}`;
}
// Запомнить: JSON-тело — строкой JSON.stringify + заголовок
// Content-Type: application/json; иначе 415.

// ------------------------------------------------------------
// 4. Переменные окружения Vite
// ------------------------------------------------------------
// Проблема: адрес сервера захардкожен в каждом файле. Переехали на другой
// стенд — править везде, а забытая строка ломает запрос.
// Решение: значение в файле .env.development, в коде — import.meta.env:
//   VITE_API_URL=http://localhost:5174
//   const API_URL: string = import.meta.env.VITE_API_URL;
// Разбор:
//   - Vite читает .env* в корне проекта при старте; после правки .env
//     перезапустите npm run dev;
//   - в клиентский код попадают только имена с префиксом VITE_ — так
//     случайно не утащат серверную настройку;
//   - значение не читается в рантайме: Vite подставляет строку в код при
//     сборке. Поэтому в бандле оно есть у каждого посетителя.
// Запомнить: настройки — через VITE_* в .env; в клиенте это обычная
// строка из бандла, а не секрет.

// ------------------------------------------------------------
// 5. Почему API-ключ во фронтенде виден всем
// ------------------------------------------------------------
// Проблема: «положу ключ в VITE_API_KEY — в репозитории же его нет».
// Но браузер скачивает бандл целиком, и подставленное значение — его
// часть. Любой откроет DevTools → Sources → поиск и прочитает ключ.
// Решение: во фронтенде — только публичные настройки (адреса, флаги).
// Секреты (ключ платёжного API, приватный токен) живут на сервере:
// фронт обращается к своему бэкенду, а тот — к внешнему API с ключом.
// Запомнить: всё, что попало во фронтенд, публично; секрет во фронте —
// не секрет.

// ------------------------------------------------------------
// Для любопытных: axios
// ------------------------------------------------------------
// axios — библиотека для тех же запросов. Две разницы, которые чаще
// всего называют:
//   - на 4xx/5xx axios бросает ошибку сам, у fetch проверяют response.ok;
//   - ответ уже разобран: res.data вместо await res.json().
// В этом блоке пишем на fetch: он встроен в браузер и не требует
// зависимости.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
type Result =
  | { kind: 'idle' }
  | { kind: 'pending' }
  | { kind: 'done'; text: string; failed: boolean };

function Example({
  label,
  run,
}: {
  label: string;
  run: () => Promise<string>;
}) {
  const [result, setResult] = useState<Result>({ kind: 'idle' });

  async function handleClick() {
    setResult({ kind: 'pending' });
    try {
      setResult({ kind: 'done', text: await run(), failed: false });
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error);
      setResult({ kind: 'done', text, failed: true });
    }
  }

  return (
    <div className="lab">
      <button className="lab__button" type="button" onClick={handleClick}>
        {label}
      </button>
      {result.kind === 'pending' && (
        <pre className="lab__message">Ждём ответ…</pre>
      )}
      {result.kind === 'done' && (
        <pre
          className={
            result.failed
              ? 'lab__message lab__message--failed'
              : 'lab__message lab__message--response'
          }
        >
          {result.text}
        </pre>
      )}
    </div>
  );
}

export default function FetchBasicsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">03 · fetch и переменные окружения</h1>
      <p className="lesson__lead">
        Код и разбор пунктов — в файле 03_fetch_basics.demo.tsx. Здесь — кнопки:
        запрос отправляет код страницы, а не пульт. Держите открытыми F12 →
        Network и Console.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. fetch возвращает Response</h2>
        <p className="lesson__text">
          Сверху — сам ответ fetch, снизу — он же после response.json().
        </p>
        <div className="lesson__example">
          <Example label="fetch без json()" run={runResponseOnly} />
        </div>
        <div className="lesson__example">
          <Example label="fetch → json()" run={runParsed} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. HTTP-ошибка — не исключение</h2>
        <p className="lesson__text">
          Сверху — без проверки response.ok: ошибки нет, данные пустые. Снизу —
          с проверкой: catch получает нашу ошибку.
        </p>
        <div className="lesson__example">
          <Example label="404 без проверки" run={runNotFoundNoCheck} />
        </div>
        <div className="lesson__example">
          <Example label="404 с проверкой ok" run={runNotFoundChecked} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. POST с JSON</h2>
        <p className="lesson__text">
          Тело одинаковое. Сверху — без заголовка Content-Type (415), снизу — с
          ним (201).
        </p>
        <div className="lesson__example">
          <Example label="POST без Content-Type" run={runPostWithoutType} />
        </div>
        <div className="lesson__example">
          <Example label="POST с Content-Type" run={runPostJson} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Переменные окружения Vite</h2>
        <p className="lesson__text">
          Значения из .env.development. Поменяйте VITE_API_URL и перезапустите
          npm run dev — адрес в коде возьмётся новый.
        </p>
        <div className="lesson__example">
          <pre className="lab__message">
            {[
              `import.meta.env.MODE = ${import.meta.env.MODE}`,
              `import.meta.env.DEV = ${String(import.meta.env.DEV)}`,
              `import.meta.env.VITE_API_URL = ${API_URL}`,
              `адрес пульта (lab.tsx) = ${SHOP}`,
            ].join('\n')}
          </pre>
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Ключ во фронтенде виден всем</h2>
        <p className="lesson__text">
          Значение ниже — обычная строка из бандла. Откройте F12 → Sources и
          найдите его поиском (Ctrl+F) — оно там есть.
        </p>
        <div className="lesson__example">
          <pre className="lab__message">
            {[
              `import.meta.env.VITE_DEMO_KEY = ${import.meta.env.VITE_DEMO_KEY}`,
              '',
              'В репозитории этого значения нет — а в браузере оно есть.',
            ].join('\n')}
          </pre>
        </div>
      </section>
    </article>
  );
}
