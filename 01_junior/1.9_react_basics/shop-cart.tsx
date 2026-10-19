/*
  Ассессмент Блока 1.9 · Часть 2 — практика: каталог и корзина

  Как решать: пишите код на местах // YOUR CODE HERE, шаг за шагом —
  каждый следующий шаг берёт компоненты предыдущих. Шаг решён, когда у
  него на странице ✓ И npm run typecheck не показывает ошибок в этом
  файле на строках шага. any не использовать. Demo 01–09 открывать
  можно — как документацию.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «shop-cart»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но
  нарушено требование шага (например, копии товаров в state). Шаги
  1–6 — 6 баллов, шаг 7 (сложнее) в гейт не входит. Пока шаг не решён,
  tsc ругается на его проверку — это нормально.

  Проверки (check / checkActions, как в task-файлах) — условие задачи,
  их не меняйте. Разметка в условии шага — что должно получиться в
  HTML (в JSX атрибут — className). Перенос строки между тегами в
  условии — только для чтения: в HTML пробела между ними нет. Точная
  строка — в проверке шага; при ✗ под шагом видно, чем отличается.
*/
// Импорты из react (useState, тип события) допишите сами, когда
// понадобятся, — как в demo 05.
import { useState } from 'react';
import type { ChangeEvent } from 'react';
import './01_jsx_and_components.demo.css';
import './05_state_basics.demo.css';
import './07_lists_and_keys.demo.css';
import { check, checkActions } from './check';

// Данные — каталог магазина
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

// Пустой обработчик для проверок, где клик не нужен
const noop = () => {};

// ============================================================
// ШАГ 1 (props, необязательный prop): Price — ценник.
// Props: price — число; currency — строка, необязательная, по
// умолчанию '₽'. Тип props — interface PriceProps, props —
// деструктуризацией в параметре.
// Разметка:
//   <span class="price-tag">2000 ₽</span>
// ============================================================
// YOUR CODE HERE — interface PriceProps и Price

interface PriceProps {
  price: number;
  currency?: string;
}

function Price({ price, currency = '₽' }: PriceProps) {
  return (
    <span className="price-tag">
      {price} {currency}
    </span>
  );
}
const step1 = check(
  'Шаг 1',
  <>
    <Price price={2000} />
    <Price price={5} currency="$" />
  </>,
  '<span class="price-tag">2000 ₽</span><span class="price-tag">5 $</span>',
);

// ============================================================
// ШАГ 2 (условный рендеринг, функция в props с аргументом):
// ProductRow — строка каталога.
// Props: product — Product; inCart — лежит ли товар в корзине;
// onAdd — функция: получает id товара, ничего не возвращает.
// Разметка — три случая; ценник — Price из шага 1:
//   нет на складе (stock = 0):
//     <li class="shop-row">Плед
//       <span class="stock-note">нет в наличии</span></li>
//   уже в корзине:
//     <li class="shop-row">Тостер<span class="price-tag">2000 ₽</span>
//       <span class="stock-note">в корзине</span></li>
//   иначе — кнопка; клик вызывает onAdd с id товара:
//     <li class="shop-row">Свеча<span class="price-tag">300 ₽</span>
//       <button class="shop-button" type="button"
//         aria-label="Свеча: в корзину">В корзину</button></li>
// ============================================================
// YOUR CODE HERE — interface ProductRowProps и ProductRow
interface ProductRowProps {
  product: Product;
  inCart: boolean;
  onAdd: (id: number) => void;
}

function ProductRow({ product, inCart, onAdd }: ProductRowProps) {
  if (product.stock === 0) {
    return (
      <li className="shop-row">
        {product.title}
        <span className="stock-note">нет в наличии</span>
      </li>
    );
  }

  return (
    <li className="shop-row">
      {product.title}
      <span className="price-tag">{product.price} ₽</span>

      {inCart ? (
        <span className="stock-note">в корзине</span>
      ) : (
        <button
          className="shop-button"
          type="button"
          aria-label={`${product.title}: в корзину`}
          onClick={() => onAdd(product.id)}
        >
          В корзину
        </button>
      )}
    </li>
  );
}
const step2 = check(
  'Шаг 2',
  <ul className="catalog">
    <ProductRow product={blanket} inCart={false} onAdd={noop} />
    <ProductRow product={toaster} inCart={true} onAdd={noop} />
    <ProductRow product={candle} inCart={false} onAdd={noop} />
  </ul>,
  '<ul class="catalog"><li class="shop-row">Плед<span class="stock-note">нет в наличии</span></li><li class="shop-row">Тостер<span class="price-tag">2000 ₽</span><span class="stock-note">в корзине</span></li><li class="shop-row">Свеча<span class="price-tag">300 ₽</span><button class="shop-button" type="button" aria-label="Свеча: в корзину">В корзину</button></li></ul>',
);

// ============================================================
// ШАГ 3 (список и key, пустое состояние): Catalog — каталог.
// Props: products — массив товаров; cartIds — массив id товаров в
// корзине; onAdd — как в шаге 2.
// Разметка: <ul class="catalog"> со строкой ProductRow на каждый
// товар; key — id товара; inCart — есть ли id товара в cartIds
// (подсказка: cartIds.includes(id) → true или false).
// Товаров нет — вместо списка:
//   <p class="stock-note">Каталог пуст</p>
// ============================================================
// YOUR CODE HERE — interface CatalogProps и Catalog
interface CatalogProps {
  products: Product[];
  cartIds: number[];
  onAdd: (id: number) => void;
}

function Catalog({ products, cartIds, onAdd }: CatalogProps) {
  return products.length > 0 ? (
    <ul className="catalog">
      {products.map((product) => (
        <ProductRow
          key={product.id}
          product={product}
          inCart={cartIds.includes(product.id)}
          onAdd={onAdd}
        />
      ))}
    </ul>
  ) : (
    <p className="stock-note">Каталог пуст</p>
  );
}
const step3 = check(
  'Шаг 3',
  <>
    <Catalog products={catalog} cartIds={[toaster.id]} onAdd={noop} />
    <Catalog products={[]} cartIds={[]} onAdd={noop} />
  </>,
  '<ul class="catalog"><li class="shop-row">Тостер<span class="price-tag">2000 ₽</span><span class="stock-note">в корзине</span></li><li class="shop-row">Плед<span class="stock-note">нет в наличии</span></li><li class="shop-row">Свеча<span class="price-tag">300 ₽</span><button class="shop-button" type="button" aria-label="Свеча: в корзину">В корзину</button></li></ul><p class="stock-note">Каталог пуст</p>',
);

// ============================================================
// ШАГ 4 (вычислять, а не хранить): CartSummary — итог корзины.
// Props: products — товары в корзине. Итог — сумма их цен,
// вычисляется из products, без state.
// Разметка:
//   <p class="shop-row">Товаров: 2, итого:
//     <span class="price-tag">2300 ₽</span></p>
//   (пробел после «итого:» в HTML есть)
// Корзина пуста — вместо итога:
//   <p class="stock-note">Корзина пуста</p>
// ============================================================
// YOUR CODE HERE — CartSummary
interface CartSummaryProps {
  products: Product[];
}

function CartSummary({ products }: CartSummaryProps) {
  const outcome = products.reduce((sum, product) => sum + product.price, 0);

  return outcome > 0 ? (
    <p className="shop-row">
      Товаров: {products.length}, итого:{' '}
      <span className="price-tag">{outcome} ₽</span>
    </p>
  ) : (
    <p className="stock-note">Корзина пуста</p>
  );
}
const step4 = check(
  'Шаг 4',
  <>
    <CartSummary products={[toaster, candle]} />
    <CartSummary products={[]} />
  </>,
  '<p class="shop-row">Товаров: 2, итого: <span class="price-tag">2300 ₽</span></p><p class="stock-note">Корзина пуста</p>',
);

// ============================================================
// ШАГ 5 (state, функция в props с аргументом): CartLine — строка
// корзины.
// Props: product — Product; onRemove — функция: получает id товара,
// ничего не возвращает. Свой state — упакован ли товар в подарок
// (сначала — нет).
// Разметка:
//   <li class="shop-row">Свеча
//     <button class="shop-button" type="button"
//       aria-label="Свеча: в подарок">В подарок</button>
//     <button class="shop-button" type="button"
//       aria-label="Свеча: убрать">Убрать</button></li>
// После клика «В подарок» вместо этой кнопки:
//   <span class="stock-note">подарочная упаковка</span>
// «Убрать» вызывает onRemove с id товара.
// ============================================================
// YOUR CODE HERE — interface CartLineProps и CartLine
interface CartLineProps {
  product: Product;
  onRemove: (id: number) => void;
}

function CartLine({ product, onRemove }: CartLineProps) {
  const [isPacked, setIsPacked] = useState(false);

  return (
    <li className="shop-row">
      {product.title}
      {isPacked ? (
        <span className="stock-note">подарочная упаковка</span>
      ) : (
        <button
          className="shop-button"
          type="button"
          aria-label={`${product.title}: в подарок`}
          onClick={() => setIsPacked(!isPacked)}
        >
          В подарок
        </button>
      )}
      <button
        className="shop-button"
        type="button"
        aria-label={`${product.title}: убрать`}
        onClick={() => onRemove(product.id)}
      >
        Убрать
      </button>
    </li>
  );
}
const step5 = checkActions(
  'Шаг 5',
  <ul className="catalog">
    <CartLine product={candle} onRemove={noop} />
  </ul>,
  [{ click: 'Свеча: в подарок' }],
  '<ul class="catalog"><li class="shop-row">Свеча<span class="stock-note">подарочная упаковка</span><button class="shop-button" type="button" aria-label="Свеча: убрать">Убрать</button></li></ul>',
);

// ============================================================
// ШАГ 6 (где живёт состояние): ShopPage — страница магазина. Новой
// разметки нет: страница собирается из компонентов шагов 3–5, а сама
// хранит только то, что лежит в корзине.
// 1. State — id товаров в корзине (number[]), сначала пустой массив.
//    Сами товары в state не кладите — только id.
// 2. Товары корзины — вычислите из catalog: те, чей id есть в state
//    (includes, как в шаге 3).
// 3. Две функции: одна добавляет id в state, другая убирает. Первую
//    передайте в onAdd каталогу, вторую — в onRemove строкам корзины.
// 4. Разметка, сверху вниз:
//    Catalog — весь catalog, cartIds — state, onAdd — из п. 3;
//    CartSummary — товары корзины из п. 2;
//    только если корзина не пуста — <ul class="catalog"> с CartLine
//    на каждый товар корзины, key — id товара.
// Проверки: (а) Тостер и Свеча — в корзину, Свеча — в подарок, Тостер
// — убрать; (б) Свеча — в корзину, потом убрать.
// ============================================================
// YOUR CODE HERE — ShopPage
function ShopPage() {
  const [cartIds, setCartIds] = useState<number[]>([]);
  const cartItems = catalog.filter((p) => cartIds.includes(p.id));

  function handleAdd(id: number) {
    setCartIds((prev) => [...prev, id]);
  }

  function handleRemove(id: number) {
    setCartIds((prev) => prev.filter((p) => p != id));
  }

  return (
    <>
      <Catalog products={catalog} cartIds={cartIds} onAdd={handleAdd} />
      <CartSummary products={cartItems} />
      {cartItems.length > 0 && (
        <ul className="catalog">
          {cartItems.map((item) => (
            <CartLine key={item.id} product={item} onRemove={handleRemove} />
          ))}
        </ul>
      )}
    </>
  );
}
const step6a = checkActions(
  'Шаг 6 (а) — подарок и удаление',
  <ShopPage />,
  [
    { click: 'Тостер: в корзину' },
    { click: 'Свеча: в корзину' },
    { click: 'Свеча: в подарок' },
    { click: 'Тостер: убрать' },
  ],
  '<ul class="catalog"><li class="shop-row">Тостер<span class="price-tag">2000 ₽</span><button class="shop-button" type="button" aria-label="Тостер: в корзину">В корзину</button></li><li class="shop-row">Плед<span class="stock-note">нет в наличии</span></li><li class="shop-row">Свеча<span class="price-tag">300 ₽</span><span class="stock-note">в корзине</span></li></ul><p class="shop-row">Товаров: 1, итого: <span class="price-tag">300 ₽</span></p><ul class="catalog"><li class="shop-row">Свеча<span class="stock-note">подарочная упаковка</span><button class="shop-button" type="button" aria-label="Свеча: убрать">Убрать</button></li></ul>',
);
const step6b = checkActions(
  'Шаг 6 (б) — пустая корзина',
  <ShopPage />,
  [{ click: 'Свеча: в корзину' }, { click: 'Свеча: убрать' }],
  '<ul class="catalog"><li class="shop-row">Тостер<span class="price-tag">2000 ₽</span><button class="shop-button" type="button" aria-label="Тостер: в корзину">В корзину</button></li><li class="shop-row">Плед<span class="stock-note">нет в наличии</span></li><li class="shop-row">Свеча<span class="price-tag">300 ₽</span><button class="shop-button" type="button" aria-label="Свеча: в корзину">В корзину</button></li></ul><p class="stock-note">Корзина пуста</p>',
);

// ============================================================
// ШАГ 7 (сложнее, в гейт не входит; события): CatalogSearch — поиск
// по каталогу.
// - Поле поиска; обработчик onChange — отдельная функция с типом
//   события. Введённый текст — в state.
// - Под полем — Catalog с найденными товарами: в названии есть
//   введённый текст (title.includes(текст)); cartIds — пустой массив,
//   onAdd — noop. Найденные не храните в state — вычисляйте.
// Разметка:
//   <label class="shop-field">Поиск
//     <input class="shop-field__input" type="search"></label>
//   и под ним Catalog.
// ============================================================
// YOUR CODE HERE — CatalogSearch
function CatalogSearch() {
  const [query, setQuery] = useState('');
  const findedItems = catalog.filter((c) => c.title.includes(query));

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    console.log(e.target.value);
    setQuery(e.target.value);
  }
  return (
    <>
      <label className="shop-field">
        Поиск
        <input
          className="shop-field__input"
          type="search"
          onChange={handleSearch}
        />
      </label>
      <Catalog products={findedItems} cartIds={[]} onAdd={noop} />
    </>
  );
}
const step7a = checkActions(
  'Шаг 7 (а) — нашлось',
  <CatalogSearch />,
  [{ type: 'Св', into: 'Поиск' }],
  '<label class="shop-field">Поиск<input class="shop-field__input" type="search"></label><ul class="catalog"><li class="shop-row">Свеча<span class="price-tag">300 ₽</span><button class="shop-button" type="button" aria-label="Свеча: в корзину">В корзину</button></li></ul>',
);
const step7b = checkActions(
  'Шаг 7 (б) — не нашлось',
  <CatalogSearch />,
  [{ type: 'Зонт', into: 'Поиск' }],
  '<label class="shop-field">Поиск<input class="shop-field__input" type="search"></label><p class="stock-note">Каталог пуст</p>',
);

// ------------------------------------------------------------
// Страница: проверки всех шагов
// ------------------------------------------------------------
export default function ShopCartAssessment() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">Ассессмент 1.9 · Каталог и корзина</h1>
      <p className="lesson__lead">
        ✓ — разметка совпала посимвольно, ✗ — под шагом видно, чем она
        отличается. Условия шагов — в файле shop-cart.tsx.
      </p>
      {step1}
      {step2}
      {step3}
      {step4}
      {step5}
      {step6a}
      {step6b}
      {step7a}
      {step7b}
    </article>
  );
}
