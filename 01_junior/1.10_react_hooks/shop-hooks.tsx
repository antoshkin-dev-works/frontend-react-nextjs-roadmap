/*
  Ассессмент Блока 1.10 · Часть 2 — практика: магазин на хуках

  Как решать: пишите код на местах // YOUR CODE HERE, шаг за шагом —
  шаг 6 собирает страницу из шагов 1–3. Шаг решён, когда у него на
  странице ✓ и npm run lint не показывает ни ошибок, ни предупреждений
  на строках шага (пока шаг не решён, предупреждение о неиспользуемом
  параметре заглушки — это нормально). any не использовать. Demo 01–11
  открывать можно — как документацию.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «shop-hooks»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но
  нарушено требование шага (например, сумма корзины в эффекте). Шаги
  1–6 — 6 баллов, шаг 7 (сложнее) в гейт не входит.

  Проверки (check, checkActions, checkTitle, checkLog, checkFocus — как
  в task-файлах) и готовый код с пометкой «не меняйте» — условие
  задачи. Разметка в условии шага — что должно получиться в HTML (в JSX
  атрибут — className). Перенос строки между тегами в условии — только
  для чтения: в HTML пробела между ними нет. Точная строка — в проверке
  шага; при ✗ под шагом видно, чем отличается.
*/
// Остальные импорты из react допишите сами, когда понадобятся, — как в
// demo.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import './01_useEffect.demo.css';
import './03_useRef.demo.css';
import {
  check,
  checkActions,
  checkFocus,
  checkLog,
  checkTitle,
  log,
} from './check';

// Данные — каталог магазина (не меняйте)
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
const catalog = [toaster, candle];

// ============================================================
// ШАГ 1 (useReducer): cartReducer — все изменения корзины.
// Действия — CartAction ниже. Что возвращает reducer:
//   add    — товар уже в корзине (тот же id) — корзина не меняется;
//            иначе — новый массив, товар в конце;
//   remove — новый массив без товара с этим id;
//   clear  — пустой массив.
// Массив items не меняйте — только возвращайте новый.
// ============================================================
type CartAction =
  | { type: 'add'; product: Product }
  | { type: 'remove'; id: number }
  | { type: 'clear' };

// YOUR CODE HERE — тело cartReducer
function cartReducer(items: Product[], action: CartAction): Product[] {
  switch (action.type) {
    case 'add':
      if (items.some((item) => item.id === action.product.id)) {
        return items;
      }
      return [...items, action.product];
    case 'remove':
      return items.filter((item) => item.id !== action.id);
    case 'clear':
      return [];
  }
  return items;
}

// Корзина для проверки шага 1 (не меняйте)
function CartCheck() {
  const [items, dispatch] = useReducer(cartReducer, [toaster]);
  const titles =
    items.length === 0 ? 'пусто' : items.map((item) => item.title).join(', ');
  return (
    <p className="shop-row">
      Корзина: {titles}
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'add', product: candle })}
      >
        + Свеча
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'remove', id: toaster.id })}
      >
        − Тостер
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'clear' })}
      >
        Очистить
      </button>
    </p>
  );
}
const step1a = checkActions(
  'Шаг 1 (а) — добавить и убрать',
  <CartCheck />,
  [{ click: '+ Свеча' }, { click: '+ Свеча' }, { click: '− Тостер' }],
  '<p class="shop-row">Корзина: Свеча<button class="shop-button" type="button">+ Свеча</button><button class="shop-button" type="button">− Тостер</button><button class="shop-button" type="button">Очистить</button></p>',
);
const step1b = checkActions(
  'Шаг 1 (б) — очистить',
  <CartCheck />,
  [{ click: 'Очистить' }],
  '<p class="shop-row">Корзина: пусто<button class="shop-button" type="button">+ Свеча</button><button class="shop-button" type="button">− Тостер</button><button class="shop-button" type="button">Очистить</button></p>',
);

// ============================================================
// ШАГ 2 (useContext): Price — ценник со скидкой по карте магазина.
// Скидка в процентах — в DiscountContext ниже. Price берёт её из
// контекста и показывает цену со скидкой: 2000 со скидкой 10 → 1800.
// Props — только price.
// Разметка:
//   <span class="price-tag">1800 ₽</span>
// ============================================================
// Скидка по карте магазина в процентах; по умолчанию — 0 (не меняйте)
const DiscountContext = createContext(0);

// YOUR CODE HERE — скидка из DiscountContext
function Price({ price }: { price: number }) {
  const discount = useContext(DiscountContext);
  return (
    <span className="price-tag">{price - (price * discount) / 100} ₽</span>
  );
}
const step2 = check(
  'Шаг 2',
  <>
    <DiscountContext value={10}>
      <Price price={2000} />
    </DiscountContext>
    <Price price={300} />
  </>,
  '<span class="price-tag">1800 ₽</span><span class="price-tag">300 ₽</span>',
);

// ============================================================
// ШАГ 3 (свой хук, useEffect): useDocumentTitle(title) — ставит
// заголовок вкладки: title. Заголовок обновляется, когда title другой.
// ============================================================
// YOUR CODE HERE — тело useDocumentTitle
function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

// Счётчик для проверки шага 3 (не меняйте)
function TitleCheck() {
  const [count, setCount] = useState(0);
  useDocumentTitle(`Корзина: ${count} шт.`);
  return (
    <button
      className="shop-button"
      type="button"
      onClick={() => setCount(count + 1)}
    >
      +1
    </button>
  );
}
const step3 = checkTitle(
  'Шаг 3',
  <TitleCheck />,
  [{ click: '+1' }, { click: '+1' }],
  'Корзина: 2 шт.',
);

// ============================================================
// ШАГ 4 (useEffect, cleanup): SaleBanner — баннер распродажи.
// Секунды — в state, сначала 300. Каждую секунду — на 1 меньше:
// setInterval. Баннер убрали со страницы — таймер остановлен.
// Разметка:
//   <p class="shop-row">Распродажа: осталось 300 с</p>
// Проверка смотрит журнал вызовов setInterval / clearInterval.
// ============================================================
// YOUR CODE HERE — таймер
function SaleBanner() {
  const [seconds, setSeconds] = useState(300);

  useEffect(() => {
    const timerId = setInterval(() => setSeconds((s) => s - 1), 1000);

    return () => clearInterval(timerId);
  }, []);

  return <p className="shop-row">Распродажа: осталось {seconds} с</p>;
}
const step4 = checkLog(
  'Шаг 4',
  <SaleBanner />,
  [],
  [
    'setInterval',
    'clearInterval',
    'setInterval',
    '— уход со страницы —',
    'clearInterval',
  ],
);

// ============================================================
// ШАГ 5 (useRef): SearchBox — «Найти» ставит курсор в поле поиска.
// getElementById не используйте: поле — элемент этого компонента.
// Разметка уже готова, допишите ref и обработчик.
// ============================================================
// YOUR CODE HERE — ref на поле и обработчик «Найти»
function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSearch() {
    inputRef.current?.focus();
  }

  return (
    <p className="shop-row">
      <label className="shop-field">
        Поиск
        <input ref={inputRef} className="shop-field__input" type="search" />
      </label>
      <button className="shop-button" type="button" onClick={handleSearch}>
        Найти
      </button>
    </p>
  );
}
const step5 = checkFocus('Шаг 5', <SearchBox />, [{ click: 'Найти' }], 'Поиск');

// ============================================================
// ШАГ 6 (где живёт state): ShopPage — страница магазина из шагов 1–3.
// 1. Корзина — useReducer с cartReducer из шага 1, сначала пустая.
// 2. Скидка — state, сначала 0. Кнопка переключает 0 ↔ 10:
//      <button class="shop-button" type="button">Карта магазина: нет
//      </button>  — при скидке 10 текст «Карта магазина: −10%».
// 3. Под кнопкой — каталог и итог внутри DiscountContext со скидкой из
//    п. 2: цены рисует Price из шага 2.
// 4. Каталог — <ul class="catalog">, строка на каждый товар catalog,
//    key — id; клик добавляет товар в корзину:
//      <li class="shop-row">Тостер<span class="price-tag">2000 ₽</span>
//        <button class="shop-button" type="button"
//          aria-label="Тостер: в корзину">В корзину</button></li>
// 5. Итог — сумма цен товаров корзины, ценник — тоже Price (скидка
//    действует и на итог). Вычислите при рендере: без useEffect и без
//    второго state.
//      <p class="shop-row">Товаров: 2, итого:
//        <span class="price-tag">2300 ₽</span></p>
//      (пробел после «итого:» в HTML есть)
//    Корзина пуста — вместо итога:
//      <p class="stock-note">Корзина пуста</p>
// 6. Заголовок вкладки — «Корзина: 2 шт.»: useDocumentTitle из шага 3.
// ============================================================
// YOUR CODE HERE — ShopPage
function ShopPage() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [discount, setDiscount] = useState(0);

  useDocumentTitle(`Корзина: ${cart.length} шт.`);

  const total = cart.reduce((sum, product) => sum + product.price, 0);

  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setDiscount(discount === 0 ? 10 : 0)}
      >
        {discount === 0 ? 'Карта магазина: нет' : 'Карта магазина: −10%'}
      </button>

      <DiscountContext value={discount}>
        <ul className="catalog">
          {catalog.map((product) => (
            <li className="shop-row" key={product.id}>
              {product.title}
              <Price price={product.price} />

              <button
                className="shop-button"
                type="button"
                aria-label={`${product.title}: в корзину`}
                onClick={() => dispatch({ type: 'add', product })}
              >
                В корзину
              </button>
            </li>
          ))}
        </ul>

        {cart.length === 0 ? (
          <p className="stock-note">Корзина пуста</p>
        ) : (
          <p className="shop-row">
            Товаров: {cart.length}, итого: <Price price={total} />
          </p>
        )}
      </DiscountContext>
    </>
  );
}
const step6a = checkActions(
  'Шаг 6 (а) — корзина и карта магазина',
  <ShopPage />,
  [
    { click: 'Тостер: в корзину' },
    { click: 'Свеча: в корзину' },
    { click: 'Свеча: в корзину' },
    { click: 'Карта магазина: нет' },
  ],
  '<button class="shop-button" type="button">Карта магазина: −10%</button><ul class="catalog"><li class="shop-row">Тостер<span class="price-tag">1800 ₽</span><button class="shop-button" type="button" aria-label="Тостер: в корзину">В корзину</button></li><li class="shop-row">Свеча<span class="price-tag">270 ₽</span><button class="shop-button" type="button" aria-label="Свеча: в корзину">В корзину</button></li></ul><p class="shop-row">Товаров: 2, итого: <span class="price-tag">2070 ₽</span></p>',
);
const step6b = checkActions(
  'Шаг 6 (б) — пустая корзина',
  <ShopPage />,
  [],
  '<button class="shop-button" type="button">Карта магазина: нет</button><ul class="catalog"><li class="shop-row">Тостер<span class="price-tag">2000 ₽</span><button class="shop-button" type="button" aria-label="Тостер: в корзину">В корзину</button></li><li class="shop-row">Свеча<span class="price-tag">300 ₽</span><button class="shop-button" type="button" aria-label="Свеча: в корзину">В корзину</button></li></ul><p class="stock-note">Корзина пуста</p>',
);
const step6c = checkTitle(
  'Шаг 6 (в) — заголовок вкладки',
  <ShopPage />,
  [
    { click: 'Тостер: в корзину' },
    { click: 'Свеча: в корзину' },
    { click: 'Свеча: в корзину' },
  ],
  'Корзина: 2 шт.',
);

// ============================================================
// ШАГ 7 (сложнее, в гейт не входит; useMemo): CatalogFilter — фильтр
// каталога по цене. Сейчас ♥ запускает фильтр заново, хотя maxPrice
// тот же. Сделайте так, чтобы фильтр работал только при другом
// maxPrice. filterByPrice пишет «фильтр» в журнал проверки — так видно,
// сколько раз он работал. Разметку и filterByPrice не меняйте.
// ============================================================
function filterByPrice(products: Product[], maxPrice: number) {
  log('фильтр');
  return products.filter((product) => product.price <= maxPrice);
}

// YOUR CODE HERE — фильтр только при другом maxPrice
function CatalogFilter() {
  const [maxPrice, setMaxPrice] = useState(1500);
  const [likes, setLikes] = useState(0);
  // const visible = filterByPrice(catalog, maxPrice);
  const visible = useMemo(() => filterByPrice(catalog, maxPrice), [maxPrice]);
  return (
    <p className="shop-row">
      {visible.map((product) => product.title).join(', ')} · ♥ {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setMaxPrice(2500)}
      >
        До 2500 ₽
      </button>
    </p>
  );
}
const step7 = checkLog(
  'Шаг 7 (сложнее)',
  <CatalogFilter />,
  [{ click: '♥' }, { click: 'До 2500 ₽' }],
  [
    'фильтр',
    'фильтр',
    '— клик «♥» —',
    '— клик «До 2500 ₽» —',
    'фильтр',
    'фильтр',
    '— уход со страницы —',
  ],
);

// ------------------------------------------------------------
// Страница: проверки всех шагов
// ------------------------------------------------------------
export default function ShopHooksAssessment() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">Ассессмент 1.10 · Магазин на хуках</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под шагом видно, чем он отличается. Условия
        шагов — в файле shop-hooks.tsx.
      </p>
      {step1a}
      {step1b}
      {step2}
      {step3}
      {step4}
      {step5}
      {step6a}
      {step6b}
      {step6c}
      {step7}
    </article>
  );
}
