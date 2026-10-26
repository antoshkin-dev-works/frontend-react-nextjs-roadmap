/*
  Блок 1.10 · Тема 3: useMemo и useCallback — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений. any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «06_useMemo_useCallback.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 05_useMemo_useCallback.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 1 (Разбор: забытая
  зависимость); з.3 ← п. 2; з.4 ← п. 2 (Разбор: функция нужна только
  эффекту); з.5 ← п. 1 (Разбор: нужен не везде) и п. 3 («Коротко»);
  з.6 ← п. 2 (Разбор: объект в зависимостях); з.7 ← п. 3.
  Ярусы: задания 1–5 — база; 6 — (сложнее), необязательное;
  7 — (ревью-вопрос).

  Проверки — из check.tsx. Рисуют компонент в StrictMode, выполняют
  действия и в конце убирают компонент со страницы (unmount).
    checkLog     — журнал прогона: строки log('…') и метки «— клик «…» —»
                   и «— уход со страницы —». Строки при появлении
                   компонента идут парами — это StrictMode, как в консоли
                   demo 05.
    checkActions — разметка сразу после действий, как в Блоке 1.9.
*/
import { useCallback, useEffect, useMemo, useState } from 'react';
import './01_useEffect.demo.css';
import { checkActions, checkLog, log } from './check';

// Данные заданий — товары, как в demo 05
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
const catalog = [toaster, blanket, candle];

// ============================================================
// ЗАДАНИЕ 1 (useMemo, п. 1): Каталог по кнопке «Только в наличии»
// показывает товары, которые есть на складе. Фильтр работает и после
// «В корзину», хотя от корзины он не зависит. Сделайте так, чтобы фильтр
// работал только при смене inStockOnly. Строка в журнале заменяет
// медленную работу, как в demo п. 1.
// ============================================================
function filterInStock(products: Product[], inStockOnly: boolean) {
  log(`фильтр: ${inStockOnly ? 'только в наличии' : 'все'}`);
  return inStockOnly
    ? products.filter((product) => product.stock > 0)
    : products;
}

function StockCatalog() {
  const [inStockOnly, setInStockOnly] = useState(false);
  const [inCart, setInCart] = useState(0);
  // фильтр через useMemo
  const visible = useMemo(
    () => filterInStock(catalog, inStockOnly),
    [inStockOnly],
  );
  return (
    <p className="shop-row">
      {visible.map((product) => product.title).join(', ')} · в корзине: {inCart}
      <button
        className="shop-button"
        type="button"
        onClick={() => setInCart(inCart + 1)}
      >
        В корзину
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setInStockOnly(!inStockOnly)}
      >
        Только в наличии
      </button>
    </p>
  );
}
const task1 = checkLog(
  'Задание 1',
  <StockCatalog />,
  [{ click: 'В корзину' }, { click: 'Только в наличии' }],
  [
    'фильтр: все',
    'фильтр: все',
    '— клик «В корзину» —',
    '— клик «Только в наличии» —',
    'фильтр: только в наличии',
    'фильтр: только в наличии',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 2 (забытая зависимость, п. 1 — Разбор): Поиск по каталогу
// уже в useMemo, но что ни введи — найдено всё. Найдите, почему, и
// исправьте одну строку. Предупреждение ESLint подскажет.
// ============================================================
function searchByTitle(products: Product[], query: string) {
  return products.filter((product) =>
    product.title.toLowerCase().includes(query.toLowerCase()),
  );
}

function CatalogSearch() {
  const [query, setQuery] = useState('');
  // зависимости useMemo
  const found = useMemo(() => searchByTitle(catalog, query), [query]);
  return (
    <p className="shop-row">
      <label className="shop-field">
        Поиск
        <input
          className="shop-field__input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      Найдено: {found.map((product) => product.title).join(', ')}
    </p>
  );
}
const task2 = checkActions(
  'Задание 2',
  <CatalogSearch />,
  [{ type: 'св', into: 'Поиск' }],
  '<p class="shop-row"><label class="shop-field">Поиск<input class="shop-field__input" type="search" value="св"></label>Найдено: Свеча</p>',
);

// ============================================================
// ЗАДАНИЕ 3 (useCallback, п. 2): Остаток товара нужно показать, когда
// карточка появилась, и по кнопке «Остаток сейчас» — функция showStock
// одна для эффекта и для кнопки. Но эффект запускается после каждого ♥.
// Сделайте так, чтобы эффект запускался только при смене товара.
// useCallback добавьте в import.
// ============================================================
function StockInfo({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  // showStock через useCallback
  const showStock = useCallback(() => {
    log(`остаток: ${product.title} — ${product.stock} шт.`);
  }, [product]);
  useEffect(() => {
    showStock();
  }, [showStock]);
  return (
    <p className="shop-row">
      ♥ {likes}
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button className="shop-button" type="button" onClick={showStock}>
        Остаток сейчас
      </button>
    </p>
  );
}
const task3 = checkLog(
  'Задание 3',
  <StockInfo product={blanket} />,
  [{ click: 'Нравится' }, { click: 'Остаток сейчас' }],
  [
    'остаток: Плед — 0 шт.',
    'остаток: Плед — 0 шт.',
    '— клик «Нравится» —',
    '— клик «Остаток сейчас» —',
    'остаток: Плед — 0 шт.',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 4 (функция нужна только эффекту, п. 2 — Разбор): Цену товара
// показывают, когда карточка появилась. Функция notifyPrice нужна только
// эффекту, а эффект снова запускается после каждого ♥. Исправьте так,
// как ESLint советует для функции, которая нужна только эффекту, — без
// useCallback.
// ============================================================
function PriceNotice({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  // функция внутри эффекта
  useEffect(() => {
    function notifyPrice() {
      log(`цена: ${product.title} — ${product.price} ₽`);
    }
    notifyPrice();
  }, [product.price, product.title]);
  return (
    <p className="shop-row">
      {product.title} · ♥ {likes}
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
    </p>
  );
}
const task4 = checkLog(
  'Задание 4',
  <PriceNotice product={toaster} />,
  [{ click: 'Нравится' }],
  [
    'цена: Тостер — 2000 ₽',
    'цена: Тостер — 2000 ₽',
    '— клик «Нравится» —',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 5 (мемоизировать или нет, п. 1 — Разбор и п. 3 — «Коротко»):
// Компилятор в проекте выключен, кроме пункта д. Для каждого случая
// напишите useMemo, useCallback или «ничего» и одно-два слова почему:
//   а) итог корзины из 3 товаров — items.reduce(…) в теле компонента;
//   б) 20 000 отзывов сортируются по дате в теле компонента, а рядом
//      поле ввода — каждый символ даёт рендер;
//   в) функция handleBuy — только в onClick кнопки «Купить»;
//   г) функция loadReviews нужна эффекту при появлении и кнопке
//      «Обновить»; эффект запускается после каждого рендера;
//   д) случай б, но в проекте включён React Compiler.
// ============================================================
/*
  Ответ (useMemo / useCallback / ничего для а–д и почему):

  а) ничего — потому что вычисления ничтожны
  б) useMemo — так как достаточно тяжёлые вычисления
  в) ничего не нужно — так как handleBuy используется только в onClick,
     не передаётся в мемоизированные дети и не является зависимостью
     эффекта — мемоизация не даёт выигрыша, useCallback бессмыслен
  г) useCallback — так как функция нужна ещё и эффекту, её нужно
     мемоизировать
  д) ничего не нужно писать руками, так как в проекте используется
     React Compiler
*/

// ============================================================
// ЗАДАНИЕ 6 (сложнее; объект в зависимостях — п. 2, Разбор): subscribe
// подписывает на цену по фильтру и ждёт объект фильтра целиком; filter
// нужен и эффекту, и разметке. После ♥ подписка отписывается и
// подписывается заново, хотя maxPrice тот же. Сделайте так, чтобы она
// переподписывалась только при смене maxPrice.
// ============================================================
interface PriceFilter {
  maxPrice: number;
}

function subscribe(filter: PriceFilter) {
  log(`подписка: до ${filter.maxPrice} ₽`);
  return () => log(`отписка: до ${filter.maxPrice} ₽`);
}

function FilterSubscription() {
  const [maxPrice, setMaxPrice] = useState(1000);
  const [likes, setLikes] = useState(0);
  // один и тот же объект filter, пока maxPrice тот же
  const filter = useMemo(() => ({ maxPrice }), [maxPrice]);
  useEffect(() => {
    const unsubscribe = subscribe(filter);
    return unsubscribe;
  }, [filter]);
  return (
    <p className="shop-row">
      Фильтр: до {filter.maxPrice} ₽ · ♥ {likes}
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setMaxPrice(2000)}
      >
        До 2000 ₽
      </button>
    </p>
  );
}
const task6 = checkLog(
  'Задание 6',
  <FilterSubscription />,
  [{ click: 'Нравится' }, { click: 'До 2000 ₽' }],
  [
    'подписка: до 1000 ₽',
    'отписка: до 1000 ₽',
    'подписка: до 1000 ₽',
    '— клик «Нравится» —',
    '— клик «До 2000 ₽» —',
    'отписка: до 1000 ₽',
    'подписка: до 2000 ₽',
    '— уход со страницы —',
    'отписка: до 2000 ₽',
  ],
);

// ============================================================
// ЗАДАНИЕ 7 (ревью-вопрос, без кода): В PR пришло: «Обернул все
// вычисления и функции в компонентах в useMemo и useCallback — для
// производительности». В проекте включён React Compiler. Одной-двумя
// фразами: что вы ответите?
// ============================================================
/*
  Ответ (что ответить):

  Это было зря, так как бессмысленно всё оборачивать в useMemo и
  useCallback. Это нужно делать только по необходимости.
  Компилятор мемоизирует сам. useMemo или useCallback — только если
  увидели, что эффект всё равно запускается лишний раз.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function UseMemoUseCallbackTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">06 · useMemo и useCallback — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задания
        5 и 7 — письменные, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task6}
    </article>
  );
}
