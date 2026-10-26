/*
  Блок 1.10 · Тема 4: правила хуков — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений. any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «08_rules_of_hooks.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 07_rules_of_hooks.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 1 (Разбор: условие
  для эффекта); з.3 ← п. 2; з.4 ← п. 1 («Почему», таблица ячеек);
  з.5 ← п. 1 (Разбор: цикл) и подсказка в условии; з.6 ← п. 1 («Пока
  товар тот же…»).
  Ярусы: задания 1–4 — база; 5 — (сложнее), необязательное;
  6 — (ревью-вопрос).

  Проверки — из check.tsx. Рисуют компонент в StrictMode, выполняют
  действия и в конце убирают компонент со страницы (unmount).
    checkActions — разметка сразу после действий, как в Блоке 1.9.
    checkLog     — журнал прогона: строки log('…') и метки «— клик «…» —»
                   и «— уход со страницы —».
  Ошибку React при рендере проверка показывает под ✗ — «Ошибка при
  отрисовке: …», как в demo п. 1. Компонент она рисует отдельно, поэтому
  остальная страница не падает.
  Нарушение правил хуков в этом файле ESLint показывает предупреждением, а
  не ошибкой: это стартовый код заданий.
*/
import { useEffect, useState } from 'react';
import './01_useEffect.demo.css';
import { checkActions, checkLog, log } from './check';

// Данные заданий — товары, как в demo 07
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };

// ============================================================
// ЗАДАНИЕ 1 (ранний return, п. 1): Карточка в корзине: количество и
// подарочная упаковка. Товара нет на складе — «ждём поставку». Проверка
// нажимает +1, «Плед», «Тостер» и «Упаковать» — и карточка падает на
// «Плед». Сделайте так, чтобы смена товара её не ломала.
// ============================================================
function CartCard({ product }: { product: Product }) {
  // хуки до раннего return
  const [count, setCount] = useState(1);
  const [gift, setGift] = useState(false);

  if (product.stock === 0) {
    return <p className="shop-row">{product.title}: ждём поставку</p>;
  }
  return (
    <p className="shop-row">
      {product.title}: {count} шт.{gift && ' · в подарок'}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setGift(true)}
      >
        Упаковать
      </button>
    </p>
  );
}

function CartCardSwitch() {
  const [product, setProduct] = useState(toaster);
  return (
    <div>
      <CartCard product={product} />
      <p className="shop-row">
        Товар:
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(toaster)}
        >
          Тостер
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(blanket)}
        >
          Плед
        </button>
      </p>
    </div>
  );
}
const task1 = checkActions(
  'Задание 1',
  <CartCardSwitch />,
  [
    { click: '+1' },
    { click: 'Плед' },
    { click: 'Тостер' },
    { click: 'Упаковать' },
  ],
  '<div><p class="shop-row">Тостер: 2 шт. · в подарок<button class="shop-button" type="button">+1</button><button class="shop-button" type="button">Упаковать</button></p><p class="shop-row">Товар:<button class="shop-button" type="button">Тостер</button><button class="shop-button" type="button">Плед</button></p></div>',
);

// ============================================================
// ЗАДАНИЕ 2 (условие для эффекта, п. 1 — Разбор): Карточка пишет в
// журнал «в наличии: …», когда товар есть на складе, — эффект обернули в
// if. Проверка нажимает «Плед» и «Свеча» — карточка падает на «Плед».
// Сделайте так, чтобы она не падала, а строка в журнале по-прежнему
// появлялась только для товара в наличии.
// ============================================================
function StockNotice({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  // условие внутрь эффекта
  useEffect(() => {
    if (product.stock > 0) {
      log(`в наличии: ${product.title}`);
    }
  }, [product]);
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

function StockNoticeSwitch() {
  const [product, setProduct] = useState(toaster);
  return (
    <div>
      <StockNotice product={product} />
      <p className="shop-row">
        Товар:
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(blanket)}
        >
          Плед
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(candle)}
        >
          Свеча
        </button>
      </p>
    </div>
  );
}
const task2 = checkLog(
  'Задание 2',
  <StockNoticeSwitch />,
  [{ click: 'Плед' }, { click: 'Свеча' }],
  [
    'в наличии: Тостер',
    'в наличии: Тостер',
    '— клик «Плед» —',
    '— клик «Свеча» —',
    'в наличии: Свеча',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 3 (хук в обработчике, п. 2): Кнопка «Добавить открытку» должна
// увеличивать число открыток на странице. Сейчас state заведён в
// обработчике: по клику в консоли ошибка, число не меняется. Проверка
// кликает сама, поэтому ошибки «Invalid hook call» в консоли — сразу при
// открытии страницы, пока задание не решено. Исправьте и покажите число из
// state вместо 0.
// ============================================================
function GiftCards() {
  // useState наверху компонента
  const [cards, setCards] = useState(0);
  function handleAdd() {
    setCards(cards + 1);
  }
  return (
    <p className="shop-row">
      Открыток: {cards}
      <button className="shop-button" type="button" onClick={handleAdd}>
        Добавить открытку
      </button>
    </p>
  );
}
const task3 = checkActions(
  'Задание 3',
  <GiftCards />,
  [{ click: 'Добавить открытку' }, { click: 'Добавить открытку' }],
  '<p class="shop-row">Открыток: 2<button class="shop-button" type="button">Добавить открытку</button></p>',
);

// ============================================================
// ЗАДАНИЕ 4 (почему падает, п. 1 — «Почему»): Одной-двумя фразами: почему
// CartCard из задания 1 (до исправления) падала при переходе Тостер →
// Плед? Что React делает с хуками и что поменял ранний return?
// ============================================================
/*
  Ответ (почему падала CartCard):

  React сопоставляет хуки по порядку вызова, поэтому их число и порядок должны совпадать в каждом рендере. Ранний return стоял между хуками: у Тостера (stock = 2) вызывались оба useState, а у Пледа (stock === 0) — только useState(count), так что при переходе Тостер → Плед React увидел меньше хуков, чем в прошлом рендере → ошибка «Rendered fewer hooks than expected».
*/

// ============================================================
// ЗАДАНИЕ 5 (сложнее; хук в цикле, п. 1 — Разбор): Список желаний: у
// каждого товара свой счётчик ♥. useState вызван в map — это тот же
// цикл: товаров стало три — хуков стало больше, и список падает.
// Проверка нажимает ♥ у Тостера, «Добавить свечу» и ♥ у Свечи. Сделайте
// так, чтобы список не падал.
// Подсказка: ячейки хуков у каждого компонента свои. Вынесите строку в
// компонент WishItem со своим useState — как CartLine в Блоке 1.9
// (task 08, з.6).
// ============================================================
function WishItem({ product }: { product: Product }) {
  const [count, setCount] = useState(0);
  return (
    <li className="shop-row">
      {product.title} · ♥ {count}
      <button
        className="shop-button"
        type="button"
        aria-label={`Нравится: ${product.title}`}
        onClick={() => setCount(count + 1)}
      >
        ♥
      </button>
    </li>
  );
}

function WishList() {
  const [products, setProducts] = useState([toaster, blanket]);
  // строка списка — свой компонент со своим useState
  return (
    <div>
      <ul>
        {products.map((product) => {
          return <WishItem key={product.id} product={product} />;
        })}
      </ul>
      <button
        className="shop-button"
        type="button"
        onClick={() => setProducts([...products, candle])}
      >
        Добавить свечу
      </button>
    </div>
  );
}
const task5 = checkActions(
  'Задание 5',
  <WishList />,
  [
    { click: 'Нравится: Тостер' },
    { click: 'Добавить свечу' },
    { click: 'Нравится: Свеча' },
  ],
  '<div><ul><li class="shop-row">Тостер · ♥ 1<button class="shop-button" type="button" aria-label="Нравится: Тостер">♥</button></li><li class="shop-row">Плед · ♥ 0<button class="shop-button" type="button" aria-label="Нравится: Плед">♥</button></li><li class="shop-row">Свеча · ♥ 1<button class="shop-button" type="button" aria-label="Нравится: Свеча">♥</button></li></ul><button class="shop-button" type="button">Добавить свечу</button></div>',
);

// ============================================================
// ЗАДАНИЕ 6 (ревью-вопрос, без кода): В PR — CartCard из задания 1 до
// исправления. Над вторым useState стоит
// // eslint-disable-next-line react-hooks/rules-of-hooks и комментарий
// «у меня всё работает, проверял на Тостере». Одной-двумя фразами: что
// вы ответите?
// ============================================================
/*
  Ответ (что ответить):

  Пока товар тот же, всё будет работать: на Тостере в каждом рендере два хука. Как только результат условия меняется между рендерами (Тостер → Плед), хуков становится меньше — React упадёт с ошибкой порядка хуков и ничего не отрендерит на странице. Директиву убрать, второй useState перенести выше раннего return — тогда ESLint не ругается и disable не нужен.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function RulesOfHooksTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">08 · Правила хуков — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задания
        4 и 6 — письменные, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task5}
    </article>
  );
}
