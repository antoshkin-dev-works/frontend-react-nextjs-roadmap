/*
  Ассессмент Блока 1.12 · Часть 2 — практика: каталог магазина

  Как решать: пишите код на местах // YOUR CODE HERE, шаг за шагом —
  шаги 5–7 используют функции и компонент из шагов 1 и 4. Шаг решён,
  когда у него на странице ✓ и npm run lint не показывает на строках
  шага ни ошибок, ни предупреждений (пока шаг не решён, предупреждение
  о неиспользуемом setX или параметре заглушки — это нормально).
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev →
                  в списке слева «catalog-fetch»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но
  нарушено требование шага. Шаги 1–6 — 6 баллов, шаг 7 (сложнее) в гейт
  не входит. Каждый шаг — отдельный коммит.

  Проверки (check, checkLog, checkFetch, checkFetchError — как в
  task-файлах) и код с пометкой «не меняйте» — условие задачи.
  Строки журнала пишет log('…') из check.tsx: во время проверки они
  идут в журнал, на странице — в консоль. Ответ 401 в консоли при
  проверке шага 3б — так и должно быть: проверка специально шлёт запрос
  с токеном-опечаткой.
*/
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { check, checkLog, log } from './check';
import { checkFetch, checkFetchError } from './check-fetch';
import './lab.css';

// Адрес сервера — из .env.development, как в demo 03, п. 4
const API_URL: string = import.meta.env.VITE_API_URL;

interface Product {
  id: number;
  title: string;
  price: number;
}

// Экран каталога: loading / error / success — как в demo 05, п. 2
type CatalogScreen =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; text: string };

// ============================================================
// ШАГ 1 (demo 03, п. 1–2): loadCatalog — GET `${API_URL}/products`
// с необязательным signal. Проверьте response.ok и верните названия
// товаров через «, »: «Тостер, Свеча».
// ============================================================
async function loadCatalog(signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${API_URL}/products`, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const products = (await response.json()) as Product[];
  return products.map((p) => p.title).join(', ');
}
const step1 = checkFetch('Шаг 1', () => loadCatalog(), 'Тостер, Свеча', {
  path: '/products',
  method: 'GET',
});

// ============================================================
// ШАГ 2 (demo 03, п. 3): sendReview — POST `${API_URL}/reviews`
// с JSON-телом { "text": text }. Сервер разбирает тело как JSON, только
// если так сказано в Content-Type. Верните из ответа text.
// ============================================================
async function sendReview(text: string, signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal,
  });

  const sentence = await response.json();

  return sentence.text;
}
const step2 = checkFetch(
  'Шаг 2',
  () => sendReview('Свеча пахнет ванилью'),
  'Свеча пахнет ванилью',
  {
    path: '/reviews',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"text":"Свеча пахнет ванилью"}',
  },
);

// ============================================================
// ШАГ 3 (demo 01, п. 3 и 7): loadOrders — GET `${API_URL}/orders`
// с токеном в заголовке Authorization. Сервер без токена отвечает 401 —
// на ошибку бросьте `HTTP ${status}`. Верните названия заказов через
// «, ». Токен учебного сервера — demo-token (demo 01, п. 7), к нему
// опечатка даёт ошибку 3б.
// ============================================================
async function loadOrders(token: string): Promise<string> {
  const response = await fetch(`${API_URL}/orders`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const orders = await response.json();
  return orders.map((o: { id: number; title: string }) => o.title).join(', ');
}
const step3a = checkFetch('Шаг 3а', () => loadOrders('demo-token'), 'Тостер', {
  path: '/orders',
  method: 'GET',
  headers: { Authorization: 'Bearer demo-token' },
});
const step3b = checkFetchError(
  'Шаг 3б',
  () => loadOrders('demo-tokem'),
  'HTTP 401',
  {
    path: '/orders',
    method: 'GET',
    headers: { Authorization: 'Bearer demo-tokem' },
  },
);

// ============================================================
// ШАГ 4 (demo 05, п. 2): CatalogView — рисует экран по состоянию.
//   loading → <p className="lab__message">Загружаем…</p>
//   error   → тот же <p> с дополнительным классом lab__message--failed
//             и текстом message;
//   success → <p className="lab__message">с названиями из text</p>.
// Разметку снимайте точь-в-точь: при ✗ под шагом видно, чем отличается.
// ============================================================
function CatalogView({ screen }: { screen: CatalogScreen }): ReactNode {
  if (screen.status === 'loading') {
    return <p className="lab__message">Загружаем…</p>;
  }

  if (screen.status === 'error') {
    return (
      <p className="lab__message lab__message--failed">{screen.message}</p>
    );
  }
  return <p className="lab__message">{screen.text}</p>;
}
const step4a = check(
  'Шаг 4а (loading)',
  <CatalogView screen={{ status: 'loading' }} />,
  '<p class="lab__message">Загружаем…</p>',
);
const step4b = check(
  'Шаг 4б (error)',
  <CatalogView screen={{ status: 'error', message: 'HTTP 500' }} />,
  '<p class="lab__message lab__message--failed">HTTP 500</p>',
);
const step4c = check(
  'Шаг 4в (success)',
  <CatalogView screen={{ status: 'success', text: 'Тостер, Свеча' }} />,
  '<p class="lab__message">Тостер, Свеча</p>',
);

// ============================================================
// ШАГ 5 (demo 05, п. 1–3): CatalogLoad — грузит каталог в эффекте
// через loadCatalog() и рисует экран через CatalogView.
// В начале эффекта — log('загрузка'), в cleanup — log('отмена').
// Ответ, пришедший после ухода со страницы, экран не трогает: флаг
// из cleanup (demo 05, п. 4). Строки журнала — как в проверке ниже.
// ============================================================
function CatalogLoad() {
  const [screen, setScreen] = useState<CatalogScreen>({ status: 'loading' });

  useEffect(() => {
    log('загрузка');
    let cancelled = false;
    async function load() {
      setScreen({ status: 'loading' });
      const text = await loadCatalog();

      if (!cancelled) {
        setScreen({
          status: 'success',
          text,
        });
      }
    }

    load();

    return () => {
      cancelled = true;
      log('отмена');
    };
  }, []);

  return <CatalogView screen={screen} />;
}
const step5 = checkLog(
  'Шаг 5',
  <CatalogLoad />,
  [],
  ['загрузка', 'отмена', 'загрузка', '— уход со страницы —', 'отмена'],
);

// ============================================================
// ШАГ 6 (demo 07, п. 3–5): CatalogReload — тот же CatalogLoad, но
// с кнопкой «Обновить»: каждый клик — новый запрос. Повод для запроса —
// изменение зависимости эффекта (demo 07, п. 5), а не вызов загрузки
// из обработчика. Запрос отменяйте в cleanup через AbortController:
// в начале эффекта — log(`загрузка ${reload}`), в cleanup —
// log(`отмена ${reload}`) и abort(). Отмена — не ошибка: на AbortError
// экран ошибки не показывайте (demo 07, п. 4).
// ============================================================
function CatalogReload() {
  const [reload, setReload] = useState(0);
  const [screen, setScreen] = useState<CatalogScreen>({ status: 'loading' });

  useEffect(() => {
    log(`загрузка ${reload}`);

    const controller = new AbortController();

    async function load() {
      setScreen({ status: 'loading' });
      try {
        const text = await loadCatalog(controller.signal);

        setScreen({ status: 'success', text });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        setScreen({
          status: 'error',
          message: err instanceof Error ? err.message : String(err),
        });
      }
    }

    load();

    return () => {
      log(`отмена ${reload}`);
      controller.abort();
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
      <CatalogView screen={screen} />
    </div>
  );
}
const step6 = checkLog(
  'Шаг 6',
  <CatalogReload />,
  [{ click: 'Обновить' }],
  [
    'загрузка 0',
    'отмена 0',
    'загрузка 0',
    '— клик «Обновить» —',
    'отмена 0',
    'загрузка 1',
    '— уход со страницы —',
    'отмена 1',
  ],
);

// ============================================================
// ШАГ 7 (сложнее, в гейт не входит; demo 07, п. 3): CatalogPick —
// две кнопки, «Тостер» (id = 1) и «Свеча» (id = 2). Запрос —
// GET `${API_URL}/products/${id}/slow?ms=300`, ответ — title товара.
// Смена товара отменяет прошлый запрос через AbortController.
// В начале эффекта — log(`загрузка ${id}`), в cleanup —
// log(`отмена ${id}`) и abort(). Отмена — не ошибка.
// ============================================================
function CatalogPick() {
  const [id, setId] = useState(1);
  const [screen, setScreen] = useState<CatalogScreen>({ status: 'loading' });

  useEffect(() => {
    log(`загрузка ${id}`);

    const controller = new AbortController();

    async function load() {
      try {
        setScreen({ status: 'loading' });
        const response = await fetch(`${API_URL}/products/${id}/slow?ms=300`, {
          signal: controller.signal,
        });

        const product = (await response.json()) as Product;
        setScreen({ status: 'success', text: product.title });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    load();

    return () => {
      log(`отмена ${id}`);
      controller.abort();
    };
  }, [id]);

  return (
    <div className="lab">
      <div className="lab__row">
        <button
          className="lab__button"
          type="button"
          aria-pressed={id === 1}
          onClick={() => setId(1)}
        >
          Тостер
        </button>
        <button
          className="lab__button"
          type="button"
          aria-pressed={id === 2}
          onClick={() => setId(2)}
        >
          Свеча
        </button>
      </div>
      <CatalogView screen={screen} />
    </div>
  );
}
const step7 = checkLog(
  'Шаг 7 (сложнее)',
  <CatalogPick />,
  [{ click: 'Свеча' }],
  [
    'загрузка 1',
    'отмена 1',
    'загрузка 1',
    '— клик «Свеча» —',
    'отмена 1',
    'загрузка 2',
    '— уход со страницы —',
    'отмена 2',
  ],
);

// ------------------------------------------------------------
// Страница: проверки всех шагов
// ------------------------------------------------------------
export default function CatalogFetchPractice() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">1.12 · практика ассессмента — каталог</h1>
      <p className="lesson__lead">
        ✓ — шаг решён. Под ✗ видно, чем отличается ответ или журнал. Шаги 5–7
        проверяют журнал log('…'): строки идут в консоль.
      </p>
      {step1}
      {step2}
      {step3a}
      {step3b}
      {step4a}
      {step4b}
      {step4c}
      {step5}
      {step6}
      {step7}
    </article>
  );
}
