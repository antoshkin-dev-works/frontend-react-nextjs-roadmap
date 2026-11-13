/*
  Блок 1.12 · Тема 5: useEffect + запросы, loading/error states, Error Boundary

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «05_loading_error_states.demo». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: код пункта здесь, результат — на странице в рамке с тем же
  номером. Держите открытыми F12 → Network и Console.

  Слова темы:
    эффект          — код, который выполняется после отрисовки:
                      useEffect (Блок 1.10, demo 01);
    состояние экрана — положение страницы: грузим, ошибка или данные;
                       хранится одной переменной с полем status;
    Error Boundary  — граница ошибок: классовый компонент, который ловит
                      ошибку отрисовки своих детей и рисует запасной экран.
*/
import { Component, useEffect, useReducer, useState } from 'react';
import type { ReactNode } from 'react';
import './lab.css';

// Адрес сервера — из .env.development, как в demo 03, п. 4
const API_URL: string = import.meta.env.VITE_API_URL;

// Сервер, которого нет: порт 5999 закрыт, запрос упадёт на соединении
const DEAD_URL = 'http://localhost:5999/products';

interface Product {
  id: number;
  title: string;
  price: number;
}

// Состояние экрана товаров: ровно одно из трёх положений
type ProductsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; products: Product[] };

// ------------------------------------------------------------
// 1. Запрос: в теле компонента или в эффекте
// ------------------------------------------------------------
// Проблема: запрос написан в теле компонента. Тело выполняется на каждой
// отрисовке: нажали кнопку, изменился state — в Network ещё один GET.
function ProductsInBody() {
  const [clicks, setClicks] = useState(0);
  // Запрос уходит прямо во время отрисовки — столько раз, сколько React
  // рисовал компонент. Ответ здесь не нужен: проблему видно в Network.
  fetch(`${API_URL}/products`);
  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setClicks((count) => count + 1)}
      >
        Нажатий: {clicks} — в Network новый GET
      </button>
    </div>
  );
}
// Решение: запрос — в эффекте. Эффект запускается после отрисовки, а
// пустой массив зависимостей — только когда компонент появился на
// странице.
function ProductsInEffect() {
  const [clicks, setClicks] = useState(0);
  useEffect(() => {
    // 1. fetch — в эффекте: отрисовка остаётся чистой.
    // 2. Пустой массив: эффект запустится один раз — при появлении
    //    компонента. (В разработке StrictMode запускает его дважды —
    //    это проверка, а не баг: Блок 1.10, demo 01, п. 4.)
    fetch(`${API_URL}/products`);
  }, []);
  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setClicks((count) => count + 1)}
      >
        Нажатий: {clicks} — запросов всё равно один
      </button>
    </div>
  );
}
// Запомнить: запрос — в useEffect; запрос в теле компонента уходит на
// каждой отрисовке.

// ------------------------------------------------------------
// 2. Три состояния экрана: loading / error / success
// ------------------------------------------------------------
// Проблема: данные лежат в массиве, пустой массив — это и «ещё грузим»,
// и «ничего нет», и «сервер упал». Пока идёт запрос (две секунды
// /slow-products), на экране — «Товаров нет». Это ложь.
function ProductsNaive() {
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    // Асинхронная функция внутри эффекта: сам эффект async быть не может
    async function load() {
      const response = await fetch(`${API_URL}/slow-products`);
      const data = (await response.json()) as Product[];
      setProducts(data);
    }
    load();
  }, []);
  if (products.length === 0) {
    return <p className="lab__message">Товаров нет</p>;
  }
  return <p className="lab__message">{titles(products)}</p>;
}
function titles(products: Product[]): string {
  return products.map((product) => product.title).join(', ');
}
// Решение: одно состояние с полем status — оно говорит, какое положение
// экрана показывать.
function ProductsWithScreen() {
  const [screen, setScreen] = useState<ProductsState>({ status: 'loading' });
  // Номер попытки: меняется по кнопке — эффект перезапускается
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function load() {
      // 1. Пока ответа нет — экран «Загружаем…».
      setScreen({ status: 'loading' });
      const response = await fetch(`${API_URL}/slow-products`);
      const products = (await response.json()) as Product[];
      // 2. Ответ пришёл — положение меняется на «данные».
      setScreen({ status: 'success', products });
    }
    load();
  }, [attempt]);

  if (screen.status === 'loading') {
    return (
      <div className="lab">
        <p className="lab__message">Загружаем…</p>
        <button
          className="lab__button"
          type="button"
          onClick={() => setAttempt((number) => number + 1)}
        >
          Загрузить снова (2 с)
        </button>
      </div>
    );
  }
  if (screen.status === 'error') {
    return (
      <p className="lab__message lab__message--failed">{screen.message}</p>
    );
  }
  return <p className="lab__message">{titles(screen.products)}</p>;
}
// Разбор:
//   - status — дискриминирующее поле: tsc по нему понимает, какие поля
//     есть. В ветке 'loading' нет products — прочитать его не даст;
//   - положение меняется целиком: setScreen({ status: 'success', … })
//     заменяет объект, а не правит поле, — как объект в state (Блок 1.9,
//     demo 05);
//   - три независимых useState (products, isLoading, error) разрешают
//     невозможные наборы: «грузим и ошибка сразу».
// Запомнить: состояние экрана — одна переменная с полем status; пустой
// массив не значит «грузим».

// ------------------------------------------------------------
// 3. Ошибка внутри эффекта: проверка ok и catch
// ------------------------------------------------------------
// Проблема: сервер недоступен — fetch отклоняется, а обработать это негде.
// Эффект кончился, экран остаётся на «Загружаем…» навсегда, в консоли —
// Uncaught (in promise) TypeError: Failed to fetch.
function DeadServerWithoutCatch() {
  const [screen, setScreen] = useState<ProductsState>({ status: 'loading' });
  useEffect(() => {
    async function load() {
      const response = await fetch(DEAD_URL);
      const products = (await response.json()) as Product[];
      setScreen({ status: 'success', products });
    }
    load();
  }, []);
  if (screen.status === 'loading') {
    return <p className="lab__message">Загружаем… (и будет грузить вечно)</p>;
  }
  return <p className="lab__message">Готово</p>;
}
// Решение: два источника ошибки закрываются в одном try:
async function loadProducts(
  url: string,
  setScreen: (state: ProductsState) => void,
): Promise<void> {
  try {
    const response = await fetch(url);
    // 1. HTTP-ошибка: fetch на 500 не падает (demo 03, п. 2) —
    //    проверяем сами и бросаем, чтобы сработал catch.
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }
    const products = (await response.json()) as Product[];
    setScreen({ status: 'success', products });
  } catch (error) {
    // 2. Сетевой сбой: fetch отклонился — сюда приходит TypeError.
    //    Оба случая дают одно положение экрана — «ошибка».
    const message = error instanceof Error ? error.message : String(error);
    setScreen({ status: 'error', message });
  }
}
function ErrorSourcesPanel() {
  const [screen, setScreen] = useState<ProductsState>({ status: 'loading' });
  useEffect(() => {
    loadProducts(DEAD_URL, setScreen);
  }, []);
  if (screen.status === 'error') {
    return (
      <p className="lab__message lab__message--failed">
        Экран ошибки: {screen.message}
      </p>
    );
  }
  return <p className="lab__message">Загружаем…</p>;
}
// Запомнить: в эффекте ошибку дают два разных отказа — 4xx/5xx
// (проверить response.ok) и сетевой сбой (catch); пользователю оба
// показывают одно — экран ошибки.

// ------------------------------------------------------------
// 4. Cleanup: ответ в уже снятый компонент
// ------------------------------------------------------------
// Проблема: пользователь ушёл со страницы, а запрос на две секунды ещё
// летит. Ответ приходит в компонент, которого на странице нет, и зовёт
// обработчик — данные записаны «в никуда».
function SlowProductsNoCleanup({
  onLoaded,
}: {
  onLoaded: (text: string) => void;
}) {
  useEffect(() => {
    async function load() {
      const response = await fetch(`${API_URL}/slow-products`);
      const products = (await response.json()) as Product[];
      onLoaded(`без cleanup: ответ пришёл (${titles(products)})`);
    }
    load();
  }, [onLoaded]);
  return <p className="lab__message">Грузим 2 с… нажмите «Снять»</p>;
}
// Решение: эффект возвращает функцию — она выполняется перед снятием
// компонента и говорит «ответ больше не нужен».
function SlowProductsWithCleanup({
  onLoaded,
}: {
  onLoaded: (text: string) => void;
}) {
  useEffect(() => {
    // 1. Флаг «компонент ещё на странице».
    let cancelled = false;
    async function load() {
      const response = await fetch(`${API_URL}/slow-products`);
      const products = (await response.json()) as Product[];
      // 2. Ответ пришёл — обновляем экран, только если нас не сняли.
      if (!cancelled) onLoaded(`с cleanup: ответ пришёл (${titles(products)})`);
    }
    load();
    // 3. Cleanup выполняется при снятии компонента: флаг переключается
    //    до того, как придёт ответ.
    return () => {
      cancelled = true;
    };
  }, [onLoaded]);
  return <p className="lab__message">Грузим 2 с… нажмите «Снять»</p>;
}
// Запомнить: запрос в эффекте — возвращать cleanup с флагом «отменено»;
// ответ для снятого компонента не нужен.

// ------------------------------------------------------------
// 5. Error Boundary: ошибка отрисовки не гасит всю страницу
// ------------------------------------------------------------
// Проблема: компонент бросил ошибку при отрисовке. React снимает всё
// дерево — страница становится пустой, и пользователь видит белый экран.
function ProductCard({ product }: { product: Product }) {
  if (product.price < 0) {
    throw new Error('Цена не может быть отрицательной');
  }
  return (
    <p className="lab__message">
      {product.title} — {product.price} ₽
    </p>
  );
}
// Решение: граница ошибок — классовый компонент (классы — Блок 1.4).
// getDerivedStateFromError ловит ошибку детей и переводит границу в
// запасной экран.
class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <p className="lab__message lab__message--failed">
          Страховка сработала: {this.state.error.message}
        </p>
      );
    }
    return this.props.children;
  }
}
// Разбор: что граница НЕ ловит —
//   - ошибки в обработчиках событий (onClick) — их ловят try/catch там же;
//   - ошибки в асинхронном коде: ответ fetch приходит уже после отрисовки,
//     это тоже не ошибка отрисовки (п. 3);
//   - себя саму: ошибка внутри самой границы её не ловит.
// Она про одно: «отрисовка упала — вместо всего приложения показать
// запасной экран». Поэтому границу ставят вокруг крупных частей страницы.
// Запомнить: граница ошибок ловит только ошибку отрисовки; обработчики и
// async-код — нет.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
function CleanupPanel() {
  const [isMounted, setIsMounted] = useState(false);
  const [log, addLog] = useReducer(
    (state: string[], text: string) => [...state, text],
    [],
  );

  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setIsMounted((mounted) => !mounted)}
      >
        {isMounted ? 'Снять компонент' : 'Поставить компонент'}
      </button>
      {isMounted && <SlowProductsNoCleanup onLoaded={addLog} />}
      {isMounted && <SlowProductsWithCleanup onLoaded={addLog} />}
      {log.map((text) => (
        <p className="lab__message" key={text}>
          {text}
        </p>
      ))}
    </div>
  );
}

function BoundaryPanel() {
  const [isBroken, setIsBroken] = useState(false);
  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setIsBroken(true)}
      >
        Сломать цену (−1 ₽)
      </button>
      <ErrorBoundary>
        <ProductCard
          product={{ id: 1, title: 'Тостер', price: isBroken ? -1 : 2000 }}
        />
      </ErrorBoundary>
    </div>
  );
}

export default function LoadingErrorStatesDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">
        05 · loading/error states и Error Boundary
      </h1>
      <p className="lesson__lead">
        Код и разбор пунктов — в файле 05_loading_error_states.demo.tsx. Держите
        открытыми F12 → Network и Console: запросы и ошибки видны там.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Запрос в теле или в эффекте</h2>
        <p className="lesson__text">
          Обе кнопки перерисовывают компонент. Сверху запрос в теле — в Network
          новый GET на каждое нажатие. Снизу запрос в эффекте — запрос один.
        </p>
        <div className="lesson__example">
          <ProductsInBody />
        </div>
        <div className="lesson__example">
          <ProductsInEffect />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Три состояния экрана</h2>
        <p className="lesson__text">
          Оба запроса идут две секунды. Сверху массив: пока грузим — «Товаров
          нет». Снизу состояние с полем status: «Загружаем…», потом данные.
        </p>
        <div className="lesson__example">
          <ProductsNaive />
        </div>
        <div className="lesson__example">
          <ProductsWithScreen />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Откуда берётся ошибка</h2>
        <p className="lesson__text">
          Оба запроса идут на закрытый порт 5999. Сверху без try/catch — экран
          висит на «Загружаем…», в консоли Uncaught. Снизу с catch — экран
          ошибки.
        </p>
        <div className="lesson__example">
          <DeadServerWithoutCatch />
        </div>
        <div className="lesson__example">
          <ErrorSourcesPanel />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Cleanup: ответ после снятия</h2>
        <p className="lesson__text">
          Поставьте компонент и сразу снимите, до истечения двух секунд. В
          журнале — какой обработчик всё-таки вызвался.
        </p>
        <div className="lesson__example">
          <CleanupPanel />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Error Boundary</h2>
        <p className="lesson__text">
          Кнопка отдаёт карточке отрицательную цену — компонент бросает ошибку
          при отрисовке. Граница вокруг карточки рисует запасной экран,
          остальная страница цела.
        </p>
        <div className="lesson__example">
          <BoundaryPanel />
        </div>
      </section>
    </article>
  );
}
