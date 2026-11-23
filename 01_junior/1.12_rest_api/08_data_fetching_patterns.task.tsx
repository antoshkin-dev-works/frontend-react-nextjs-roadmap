/*
  Блок 1.12 · Тема 4: отмена запросов и паттерны data fetching — практика

  Как решать: пишите на местах // YOUR CODE HERE и // YOUR ANSWER HERE.
  Задание решено, когда на странице у него ✓ И npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «08_data_fetching_patterns.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 07_data_fetching_patterns.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 1; з.3 ← п. 2;
  з.4 ← п. 3; з.5 ← п. 4; з.6 ← п. 5; з.7 ← п. 3 (и Блок 1.5, Promise.all);
  з.8 ← п. 2; з.9 ← п. 2 и п. 3 (Разбор); з.10 ← п. 5 (Разбор).
  Ярусы: задания 1–8 — база; 9 — (сложнее), необязательное;
  10 — (ревью-вопрос).

  Проверки — из check.tsx, check-http.tsx и check-fetch.tsx:
    checkLog      — рисует компонент в StrictMode, выполняет клики и
                    сравнивает журнал log('…') по порядку;
    checkAnswers  — для «предскажите»: верные ответы не показывает;
    checkFetch    — вызывает функцию, сравнивает ответ и запрос, который
                    действительно ушёл на учебный API.
  Ответы в заданиях 4, 5 и 7 строкой не подставить: запрос должен уйти.
  Правка задания отправляет запрос заново; повторить тот же — F5.
*/
import { useEffect, useState } from 'react';
import { checkLog, log } from './check';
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

// Товар с задержкой ответа — как в demo 07
const DELAY_MS = 300;

async function loadProduct(id: number): Promise<Product> {
  const response = await fetch(`${API_URL}/products/${id}/slow?ms=${DELAY_MS}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as Product;
}

function productText(product: Product): string {
  return `${product.title} — ${product.price} ₽`;
}

// Пара кнопок выбора товара для заданий 1 и 3
function ProductButtons({
  id,
  onSelect,
}: {
  id: number;
  onSelect: (id: number) => void;
}) {
  return (
    <div className="lab__row">
      <button
        className="lab__button"
        type="button"
        aria-pressed={id === 1}
        onClick={() => onSelect(1)}
      >
        Тостер
      </button>
      <button
        className="lab__button"
        type="button"
        aria-pressed={id === 2}
        onClick={() => onSelect(2)}
      >
        Свеча
      </button>
    </div>
  );
}

// ============================================================
// ЗАДАНИЕ 1 (запрос по выбранному товару, п. 1): Эффект выполняется один
// раз, хотя выбор меняется. Загрузите товар функцией loadProduct(id) и
// запишите ответ в setShown; поставьте зависимости так, чтобы на новый
// выбор уходил новый запрос. Строку log(...) не меняйте: по ней проверка
// видит, какие запросы ушли.
// ✓ — когда журнал совпал: запрос при появлении и ещё один — на «Свечу».
// ============================================================
function ProductSwitch() {
  const [id, setId] = useState(1);
  const [shown, setShown] = useState('ждём ответ…');

  useEffect(() => {
    log(`запрос ${id}`);
    async function load() {
      const product: Product = await loadProduct(id);
      setShown(product.title);
    }
    load();
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">На экране: {shown}</p>
    </div>
  );
}
const task1 = checkLog(
  'Задание 1',
  <ProductSwitch />,
  [{ click: 'Свеча' }],
  [
    'запрос 1',
    'запрос 1',
    '— клик «Свеча» —',
    'запрос 2',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 2 (predict, п. 1): Эффект зависит от id. Страница открылась
// с id = 1 — ушёл запрос; затем нажали «Свеча» (id = 2), затем
// «Тостер» (id = 1). Сколько GET уйдёт всего? StrictMode не учитываем.
// Впишите одно число.
// ============================================================
const answer2: number[] = [3];
const task2 = checkAnswers('Задание 2', answer2);

// ============================================================
// ЗАДАНИЕ 3 (cleanup и флаг, п. 2): Ответ прошлого товара перетирает
// экран. Напишите тело эффекта: флаг «эффект ещё жив», загрузка через
// loadProduct(id) и cleanup. В cleanup поставьте флаг и запишите в журнал
// log(`отказ ${id}`) — по журналу проверка видит, что cleanup сработал.
// ✓ — когда журнал совпал: отказ при смене товара и при уходе.
// ============================================================
function GuardedSwitch() {
  const [id, setId] = useState(2);
  const [shown, setShown] = useState('ждём ответ…');

  useEffect(() => {
    log(`запрос ${id}`);
    let cancelled = false;

    async function load() {
      const data = await loadProduct(id);

      if (!cancelled) setShown(data.title);
    }
    load();

    return () => {
      log(`отказ ${id}`);
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">На экране: {shown}</p>
    </div>
  );
}
const task3 = checkLog(
  'Задание 3',
  <GuardedSwitch />,
  [{ click: 'Тостер' }],
  [
    'запрос 2',
    'отказ 2',
    'запрос 2',
    '— клик «Тостер» —',
    'отказ 2',
    'запрос 1',
    '— уход со страницы —',
    'отказ 1',
  ],
);

// ============================================================
// ЗАДАНИЕ 4 (signal, п. 3): Напишите loadAbortable: GET
// `${API_URL}/products/${id}/slow?ms=300` с signal из аргумента.
// Верните название товара. Проверка запускает запрос и сразу отменяет:
// если signal передан в fetch, обещание отклонится с AbortError.
// ✓ — когда функция отклонилась с AbortError, а запрос ушёл на
// /products/2/slow.
// ============================================================
async function loadAbortable(id: number, signal: AbortSignal): Promise<string> {
  const response = await fetch(
    `${API_URL}/products/${id}/slow?ms=${DELAY_MS}`,
    {
      method: 'GET',
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return ((await response.json()) as Product).title;
}
const task4 = checkFetch(
  'Задание 4',
  async () => {
    const controller = new AbortController();
    const promise = loadAbortable(2, controller.signal);
    controller.abort();
    try {
      await promise;
      return 'ответ пришёл';
    } catch (err) {
      return err instanceof Error ? err.name : String(err);
    }
  },
  'AbortError',
  { path: '/products/2/slow', method: 'GET' },
);

// ============================================================
// ЗАДАНИЕ 5 (отмена — не ошибка, п. 4): Напишите loadOrCancel: как
// задание 4, но при отмене верните строку «отмена», а не ошибку.
// Остальные сбои пробрасывайте дальше (throw).
// ✓ — когда проверка получила «отмена» и запрос ушёл на /products/2/slow.
// ============================================================
async function loadOrCancel(id: number, signal: AbortSignal): Promise<string> {
  try {
    const response = await fetch(
      // `{API_URL}/products/${id}/slow?ms=${DELAY_MS}`,
      `${API_URL}/products/${id}/slow`,
      {
        method: 'GET',
        signal,
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const title = ((await response.json()) as Product).title;
    return title;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'отмена';
    }

    throw err;
  }
}
const task5 = checkFetch(
  'Задание 5',
  async () => {
    const controller = new AbortController();
    const promise = loadOrCancel(2, controller.signal);
    controller.abort();
    return await promise;
  },
  'отмена',
  { path: '/products/2/slow', method: 'GET' },
);

// ============================================================
// ЗАДАНИЕ 6 (повторный запрос, п. 5): Кнопка «Обновить» ничего не
// делает. Загрузите товар в эффекте и сделайте кнопку поводом для новой
// загрузки. Строку log(...) не меняйте.
// ✓ — когда журнал совпал: запрос при появлении и новый после клика.
// ============================================================
function ReloadByClick() {
  const [reload, setReload] = useState(0);
  const [shown, setShown] = useState('ждём ответ…');

  useEffect(() => {
    log(`запрос ${reload}`);
    let cancelled = false;
    async function load() {
      const data = await loadProduct(1);
      if (!cancelled) {
        // здесь можно сохранить data в state, если он нужен для отображения
        setShown(data.title);
      }
    }
    load();

    return () => {
      cancelled = true;
    };
  }, [reload]);

  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => {
          setReload((r) => r + 1);
        }}
      >
        Обновить
      </button>
      <p className="lab__message">Нажатий: {reload}</p>
      <p className="lab__message">{shown}</p>
    </div>
  );
}
const task6 = checkLog(
  'Задание 6',
  <ReloadByClick />,
  [{ click: 'Обновить' }],
  [
    'запрос 0',
    'запрос 0',
    '— клик «Обновить» —',
    'запрос 1',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 7 (два запроса и один signal, п. 3): Напишите loadTitles(ids,
// signal): загрузите все товары параллельно (Promise.all, Блок 1.5) с
// одним signal и верните названия через «, » в порядке ids.
// ✓ — когда ответ «Тостер, Свеча» и запросы ушли на /products/1/slow и
// /products/2/slow (проверка ищет хотя бы один — на /products/2/slow).
// ============================================================
async function loadTitles(ids: number[], signal: AbortSignal): Promise<string> {
  const titles = await Promise.all(
    ids.map(async (productId) => {
      const response = await fetch(
        `${API_URL}/products/${productId}/slow?ms=${DELAY_MS}`,
        {
          method: 'GET',
          signal,
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return ((await response.json()) as Product).title;
    }),
  );
  return titles.join(', ');
}
const task7 = checkFetch(
  'Задание 7',
  () => loadTitles([1, 2], new AbortController().signal),
  'Тостер, Свеча',
  { path: '/products/2/slow', method: 'GET' },
);

// ============================================================
// ЗАДАНИЕ 8 (predict, п. 2): Компонент из п. 2 без флага. Начали со
// Свечи (id = 2); нажали «Тостер» (этот запрос идёт 2 секунды), сразу —
// «Свеча» (0,3 секунды). Через 2,5 секунды на экране id какого товара?
// Впишите одно число — 1 или 2.
// ============================================================
const answer8: number[] = [1];
const task8 = checkAnswers('Задание 8', answer8);

// ============================================================
// ЗАДАНИЕ 9 (сложнее; письменное, п. 2 и п. 3 «Разбор»): В двух-трёх
// фразах: чем флаг из п. 2 отличается от abort из п. 3 и в каком случае
// достаточно флага.
// ============================================================
/*
  Ответ (флаг и abort — разница и когда хватает флага):
  Флаг cancelled только прячет результат: запрос всё равно летит, сеть и сервер заняты, в Network виден обычный ответ 200 — просто if (!cancelled) не даёт применить его к состоянию. AbortController.abort() обрывает сам запрос: fetch отклоняется с AbortError, ответа не будет вовсе, строка в Network становится (canceled). Флага достаточно, когда запрос дешёвый/короткий и важно лишь не обновлять UI после размонтирования или смены параметров; abort нужен, когда важно сэкономить сеть/ресурсы и реально прекратить работу (долгие запросы, частые переключения, уход со страницы)
*/

// ============================================================
// ЗАДАНИЕ 10 (ревью-вопрос, без кода): В PR кнопка «Обновить» сделана
// так: onClick={() => setReload(0)} — счётчик сбрасывается в ноль.
// Что не так и как поправить? (п. 5 «Разбор»)
// ============================================================
/*
  Ответ (что не так с setReload(0) и как поправить):
  Что не так. setReload(0) не меняет состояние, если reload уже равен 0, — React видит то же значение и пропускает ре-рендер. А эффект с зависимостью [reload] не запустится, потому что зависимость не изменилась. То есть первый клик (и все последующие, пока счётчик не сброшен) ничего не делает: запроса нет. Даже если бы ре-рендер случился, значение зависимости осталось бы прежним — эффект всё равно не перезапустился бы. Сброс в ноль — это не «повод для новой загрузки», а «ничего не поменялось
  Как поправить. Нужно каждый клик давать новое значение зависимости, например увеличивать счётчик: 
  onClick={() => setReload((r) => r + 1)}
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function DataFetchingPatternsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">08 · отмена запросов — задания</h1>
      <p className="lesson__lead">
        ✓ — ответ совпал, ✗ — под заданием видно, чем отличается. Задания 9 и 10
        — письменные, в файле. Держите открытыми F12 → Network и Console.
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
