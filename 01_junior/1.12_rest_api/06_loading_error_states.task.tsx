/*
  Блок 1.12 · Тема 5: useEffect + запросы, loading/error states, Error Boundary — практика

  Как решать: пишите на местах // YOUR CODE HERE и YOUR ANSWER HERE.
  Задание решено, когда на странице у него ✓ И npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «06_loading_error_states.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 05_loading_error_states.demo.tsx (плюс demo 03,
  п. 1–2 — там fetch и response.ok).
  Карта (задание ← пункт demo): з.1 ← demo 05, п. 2; з.2 ← demo 05, п. 3
  и demo 03, п. 1–2; з.3 ← demo 05, п. 3; з.4 ← demo 05, п. 5;
  з.5 ← demo 05, п. 3 и п. 5 (Разбор); з.6 ← demo 05, п. 1;
  з.7 ← demo 05, п. 4; з.8 ← demo 05, п. 5 (Разбор).
  Ярусы: задания 1–6 — база; 7 — (сложнее), необязательное;
  8 — (ревью-вопрос).

  Проверки — из check.tsx, check-http.tsx и check-fetch.tsx:
    check         — рисует компонент вне страницы и сравнивает разметку;
    checkActions  — то же, но после кликов;
    checkAnswers  — для «предскажите»: верные ответы не показывает;
    checkFetch    — вызывает функцию, сравнивает ответ и запрос, который
                    действительно ушёл на учебный API.
  Ответ в заданиях 2 и 3 строкой не подставить: запрос должен уйти.
  Правка задания отправляет запрос заново; повторить тот же — F5.
*/
import { Component, useState } from 'react';
import type { ReactNode } from 'react';
import { check, checkActions } from './check';
import { checkAnswers } from './check-http';
import { checkFetch } from './check-fetch';
import './lab.css';

// Адрес сервера — из .env.development, как в demo 03, п. 4
const API_URL: string = import.meta.env.VITE_API_URL;

interface Product {
  id: number;
  title: string;
  price: number;
}

// Состояние экрана — как в demo 05, п. 2
type ProductsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; products: Product[] };

// ============================================================
// ЗАДАНИЕ 1 (три состояния, п. 2): Напишите ProductScreen — по полю
// screen.status он рисует одно из трёх:
//   loading — <p className="lab__message">Загружаем…</p>
//   error   — тот же тег, классы «lab__message lab__message--failed»,
//             текст — screen.message;
//   success — <p className="lab__message"> с названиями товаров через
//             «, »: «Тостер, Свеча».
// ✓ — когда все три состояния нарисованы так, как описано.
// ============================================================
function ProductScreen({ screen }: { screen: ProductsState }) {
  if (screen.status === 'loading') {
    return <p className="lab__message">Загружаем…</p>;
  }

  if (screen.status === 'error') {
    return (
      <p className="lab__message lab__message--failed">{screen.message}</p>
    );
  }
  const titles = screen.products.map((p) => p.title).join(', ');

  return <p className="lab__message">{titles}</p>;
}
const task1 = check(
  'Задание 1',
  <div className="lab">
    <ProductScreen screen={{ status: 'loading' }} />
    <ProductScreen screen={{ status: 'error', message: 'HTTP 500' }} />
    <ProductScreen
      screen={{
        status: 'success',
        products: [
          { id: 1, title: 'Тостер', price: 2000 },
          { id: 2, title: 'Свеча', price: 300 },
        ],
      }}
    />
  </div>,
  '<div class="lab"><p class="lab__message">Загружаем…</p><p class="lab__message lab__message--failed">HTTP 500</p><p class="lab__message">Тостер, Свеча</p></div>',
);

// ============================================================
// ЗАДАНИЕ 2 (загрузка с проверкой ok, п. 3): Напишите loadTitles: GET
// `${API_URL}/products`, прочитайте JSON, проверьте response.ok — при
// ошибке бросьте new Error(`HTTP ${код}`). Верните названия товаров
// через «, »: «Тостер, Свеча».
// ✓ — когда ответ совпал и запрос ушёл на /products.
// ============================================================
async function loadTitles(): Promise<string> {
  const response = await fetch(`${API_URL}/products`);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const products = (await response.json()) as Product[];
  return products.map((p) => p.title).join(', ');
}
const task2 = checkFetch('Задание 2', loadTitles, 'Тостер, Свеча', {
  path: '/products',
  method: 'GET',
});

// ============================================================
// ЗАДАНИЕ 3 (ошибка — в строку, п. 3): Напишите loadError: GET
// `${API_URL}/broken`. Если response.ok === false — верните
// «Ошибка: 500»: код берите у ответа (response.status), числом не
// вписывайте. Если ok — верните «ок».
// ✓ — когда ответ «Ошибка: 500» и запрос ушёл на /broken.
// ============================================================
async function loadError(): Promise<string> {
  const response = await fetch(`${API_URL}/broken`);

  if (!response.ok) {
    return `Ошибка: ${response.status}`;
  }
  return 'ок';
}
const task3 = checkFetch('Задание 3', loadError, 'Ошибка: 500', {
  path: '/broken',
  method: 'GET',
});

// ---------- Для заданий 4 и 5: цена с проверкой ----------
// Отрисовка с отрицательной ценой — ошибка отрисовки (demo 05, п. 5)
function Price({ value }: { value: number }) {
  if (value < 0) throw new Error('Цена не может быть отрицательной');
  return <p className="lab__message">Тостер — {value} ₽</p>;
}

function PricePanel() {
  const [isBroken, setIsBroken] = useState(false);
  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setIsBroken(true)}
      >
        Сломать цену
      </button>
      <Price value={isBroken ? -1 : 2000} />
    </div>
  );
}

// ============================================================
// ЗАДАНИЕ 4 (Error Boundary, п. 5): Допишите CardBoundary — границу
// ошибок: getDerivedStateFromError запоминает ошибку, а render в этом
// случае рисует вместо детей
//   <p className="lab__message lab__message--failed">Страховка: {текст}</p>
// ✓ — когда после клика «Сломать цену» остаётся только текст страховки.
// ============================================================
class CardBoundary extends Component<{ children: ReactNode }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <p className="lab__message lab__message--failed">
          Страховка: {this.state.error.message}
        </p>
      );
    }
    return this.props.children;
  }
}
const task4 = checkActions(
  'Задание 4',
  <CardBoundary>
    <PricePanel />
  </CardBoundary>,
  [{ click: 'Сломать цену' }],
  '<p class="lab__message lab__message--failed">Страховка: Цена не может быть отрицательной</p>',
);

// ---------- Для задания 5: та же цена, но внутри обработчика ----------
function price(value: number): number {
  if (value < 0) throw new Error('Цена не может быть отрицательной');
  return value;
}

// ============================================================
// ЗАДАНИЕ 5 (ошибка обработчика, п. 5 «Разбор»): граница ошибок onClick
// не ловит. В handleBreak вызовите price(-1) внутри try/catch и запишите
// текст ошибки в setError — строка ниже нарисуется сама.
// ✓ — когда после клика «Сломать в обработчике» видна строка
// «Ошибка: Цена не может быть отрицательной».
// ============================================================
function HandlerPanel() {
  const [error, setError] = useState('');
  function handleBreak() {
    try {
      price(-1);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
    }
  }
  return (
    <div className="lab">
      <button className="lab__button" type="button" onClick={handleBreak}>
        Сломать в обработчике
      </button>
      {error !== '' && (
        <p className="lab__message lab__message--failed">Ошибка: {error}</p>
      )}
    </div>
  );
}
const task5 = checkActions(
  'Задание 5',
  <HandlerPanel />,
  [{ click: 'Сломать в обработчике' }],
  '<div class="lab"><button class="lab__button" type="button">Сломать в обработчике</button><p class="lab__message lab__message--failed">Ошибка: Цена не может быть отрицательной</p></div>',
);

// ============================================================
// ЗАДАНИЕ 6 (predict, п. 1): Компонент отрисовался 4 раза — первый раз и
// три раза после кликов. Сколько GET уйдёт, если fetch стоит:
//   а) в теле компонента;
//   б) в useEffect с пустым массивом зависимостей (StrictMode не
//      учитываем)?
// Впишите два числа по порядку.
// Проверка не показывает верные ответы — только сколько совпало.
// ============================================================
const answer6: number[] = [4, 1];
const task6 = checkAnswers('Задание 6', answer6);

// ============================================================
// ЗАДАНИЕ 7 (сложнее; cleanup, п. 4): В demo п. 4 «без cleanup» даёт в
// журнале две строки, «с cleanup» — одну. Объясните в двух-трёх фразах:
// откуда две строки без cleanup и что случится с настоящим компонентом,
// если обработчик ответа сработает после снятия со страницы.
// ============================================================
/*
  Ответ (почему без cleanup две строки и что случится после снятия):

  Без cleanup StrictMode монтирует компонент, снимает и монтирует снова —
  уходят два запроса, и оба ответа дописывают строку в журнал: ответ
  первой загрузки приходит уже после её снятия, но обработчик всё равно
  зовётся. С cleanup флаг cancelled первой загрузки переключился при
  снятии, и её ответ в журнал не попадает — строка одна. С настоящим
  компонентом без cleanup то же самое: ответ приходит после ухода со
  страницы, пишет «в никуда» и может перетереть данные новой загрузки.
*/

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, без кода): В PR коллега обернул всё
// приложение в ErrorBoundary и пишет: «теперь пойманы и ошибки запросов,
// и ошибки в onClick». Что ответить: что граница ловит на самом деле и по
// одному способу закрыть два остальных случая?
// ============================================================
/*
  Ответ (что ловит граница и как закрыть остальные два случая):

  Граница ловит только ошибки во время рендера/жизненного цикла дочерних
  компонентов. Ошибки в onClick и в асинхронных запросах она не видит —
  они происходят вне рендера. Закрыть оба случая одним способом — 
  try/catch: в обработчике и в загрузке; пойманную ошибку записать в
  state и показать экран ошибки.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function LoadingErrorStatesTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">06 · loading/error states — задания</h1>
      <p className="lesson__lead">
        ✓ — ответ совпал, ✗ — под заданием видно, чем отличается. Задания 7 и 8
        — письменные, в файле. Держите открытыми F12 → Network и Console.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
    </article>
  );
}
