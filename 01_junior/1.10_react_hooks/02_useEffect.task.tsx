/*
  Блок 1.10 · Тема 1: useEffect — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений. any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «02_useEffect.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 01_useEffect.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 3 и 4; з.6 ← п. 5; з.7 ← п. 6; з.8 ← п. 2
  (Разбор: сравнение как ===); з.9 ← п. 4.
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).

  Проверки — из check.tsx. Все рисуют компонент в StrictMode, как
  просмотрщик, выполняют действия и в конце убирают компонент со
  страницы (unmount). Шапка check.tsx — подробнее.
    checkTitle  — заголовок вкладки после действий (перед прогоном —
                  «Магазин»).
    checkLog    — журнал прогона: строки log('…'), метки «— клик «…» —»
                  и «— уход со страницы —», вызовы setInterval и
                  clearInterval. log — как console.log, но строки видит
                  проверка; на странице они идут в консоль.
    checkActions — разметка сразу после кликов, как в Блоке 1.9: первый
                  кадр после клика. state, который поменял эффект после
                  этого клика, в снимок ещё не попал (как в demo п. 5:
                  первый рендер — с прежней суммой). Если «сейчас»
                  отстаёт от стенда — этот state задаёт эффект.
*/
import { useEffect, useState } from 'react';
import './01_useEffect.demo.css';
import { checkActions, checkLog, checkTitle, log } from './check';

// Данные заданий — товары из demo 01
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
// ЗАДАНИЕ 1 (эффект, п. 1): Кнопка «В избранное» считает товары, а во
// вкладке должно быть «Избранное: N». Допишите эффект — запись в
// document.title.
// ============================================================
function FavoritesCounter() {
  const [count, setCount] = useState(0);
  // эффект: заголовок вкладки «Избранное: N»
  useEffect(() => {
    document.title = `Избранное: ${count}`;
  });
  return (
    <p className="shop-row">
      В избранном: {count}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        В избранное
      </button>
    </p>
  );
}
const task1 = checkTitle(
  'Задание 1',
  <FavoritesCounter />,
  [{ click: 'В избранное' }, { click: 'В избранное' }],
  'Избранное: 2',
);

// ============================================================
// ЗАДАНИЕ 2 (массив зависимостей, п. 2): Карточка пишет название товара
// во вкладку. Переключили на свечу — во вкладке всё ещё тостер.
// Исправьте массив зависимостей (массив оставьте). ESLint сейчас
// предупреждает об этой строке — после исправления предупреждения нет.
// ============================================================
function ProductTitle({ product }: { product: Product }) {
  useEffect(() => {
    document.title = `${product.title} — карточка товара`;
    // исправьте массив зависимостей
  }, [product.title]);
  return <p className="shop-row">Карточка: {product.title}</p>;
}

function ProductTabs() {
  const [product, setProduct] = useState(toaster);
  return (
    <>
      <p className="shop-row">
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
          onClick={() => setProduct(candle)}
        >
          Свеча
        </button>
      </p>
      <ProductTitle product={product} />
    </>
  );
}
const task2 = checkTitle(
  'Задание 2',
  <ProductTabs />,
  [{ click: 'Свеча' }],
  'Свеча — карточка товара',
);

// ============================================================
// ЗАДАНИЕ 3 (cleanup, п. 3): Таймер распродажи не останавливается: после
// ухода со страницы он тикает дальше, а в режиме разработки их два.
// Сохраните номер таймера и верните из эффекта cleanup.
// Проверка смотрит, какие таймеры запущены и остановлены: в StrictMode
// эффект при появлении — запуск, cleanup, снова запуск (п. 4).
// ============================================================
function SaleCountdown() {
  const [seconds, setSeconds] = useState(60);
  useEffect(() => {
    // номер таймера и cleanup
    const id = setInterval(() => setSeconds((s) => s - 1), 1000);

    return () => clearInterval(id);
  }, []);
  return <p className="shop-row">До конца распродажи: {seconds} с</p>;
}
const task3 = checkLog(
  'Задание 3',
  <SaleCountdown />,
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
// ЗАДАНИЕ 4 (жизненный цикл и StrictMode, п. 4): Не меняя StockAlert и
// StockAlertDemo, впишите в answer4 журнал прогона по порядку: компонент
// появился (в StrictMode), клик «Свеча», уход со страницы. Метки журнал
// ставит сам — впишите и их: '— клик «Свеча» —' и
// '— уход со страницы —'. Всего строк — 8. Компонент и журнал проверка
// не показывает — только сколько строк совпало с начала.
// ============================================================
function StockAlert({ product }: { product: Product }) {
  useEffect(() => {
    log(`слежу: ${product.title}`);
    return () => log(`не слежу: ${product.title}`);
  }, [product]);
  return (
    <p className="shop-row">
      Остаток: {product.title} — {product.stock} шт.
    </p>
  );
}

function StockAlertDemo() {
  const [product, setProduct] = useState(toaster);
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setProduct(candle)}
      >
        Свеча
      </button>
      <StockAlert product={product} />
    </>
  );
}

const answer4: string[] = [
  // строки журнала по порядку, как в checkLog ниже
  'слежу: Тостер',
  'не слежу: Тостер',
  'слежу: Тостер',
  '— клик «Свеча» —',
  'не слежу: Тостер',
  'слежу: Свеча',
  '— уход со страницы —',
  'не слежу: Свеча',
];
const task4 = checkLog(
  'Задание 4',
  <StockAlertDemo />,
  [{ click: 'Свеча' }],
  answer4,
  { hidden: true },
);

// ============================================================
// ЗАДАНИЕ 5 (cleanup и зависимости, п. 3 и 4): Подписка на цену
// выбранного товара. Напишите эффект в PriceAlert: когда компонент
// появился и когда сменился товар — log(`подписка: ${…}`) с названием
// товара; cleanup — log(`отписка: ${…}`). Журнал — в проверке ниже.
// ============================================================
function PriceAlert({ product }: { product: Product }) {
  // эффект с cleanup и массивом зависимостей
  useEffect(() => {
    log(`подписка: ${product.title}`);

    return () => log(`отписка: ${product.title}`);
  }, [product.title]);
  return (
    <p className="shop-row">
      Цена: {product.title} — {product.price} ₽
    </p>
  );
}

function PriceAlertDemo() {
  const [product, setProduct] = useState(toaster);
  return (
    <>
      <p className="shop-row">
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
          onClick={() => setProduct(candle)}
        >
          Свеча
        </button>
      </p>
      <PriceAlert product={product} />
    </>
  );
}
const task5 = checkLog(
  'Задание 5',
  <PriceAlertDemo />,
  [{ click: 'Свеча' }, { click: 'Свеча' }, { click: 'Тостер' }],
  [
    'подписка: Тостер',
    'отписка: Тостер',
    'подписка: Тостер',
    '— клик «Свеча» —',
    'отписка: Тостер',
    'подписка: Свеча',
    '— клик «Свеча» —',
    '— клик «Тостер» —',
    'отписка: Свеча',
    'подписка: Тостер',
    '— уход со страницы —',
    'отписка: Тостер',
  ],
);

// ============================================================
// ЗАДАНИЕ 6 (эффект не нужен: вычисление, п. 5): Сумма корзины
// считается в эффекте и лежит во втором state. Посчитайте её при
// рендере: уберите эффект, state total и директиву eslint-disable.
// ============================================================
function CartSum() {
  const [items, setItems] = useState([toaster, candle]);
  // total без эффекта и без state
  const total = items.reduce((sum, p) => sum + p.price, 0);
  return (
    <p className="shop-row">
      Итого: {total} ₽
      <button
        className="shop-button"
        type="button"
        onClick={() => setItems([...items, blanket])}
      >
        + Плед
      </button>
    </p>
  );
}
const task6 = checkActions(
  'Задание 6',
  <CartSum />,
  [{ click: '+ Плед' }],
  '<p class="shop-row">Итого: 3500 ₽<button class="shop-button" type="button">+ Плед</button></p>',
);

// ============================================================
// ЗАДАНИЕ 7 (эффект не нужен: действие пользователя, п. 6): Сообщение
// показывает эффект, который следит за count. Поэтому «Сохранено в
// избранное» видно сразу при открытии (товар лежит с прошлого визита) и
// не меняется после «✕». Перенесите сообщения в обработчики кнопок:
// «♥» — «Сохранено в избранное», «✕» — «Убрано из избранного». Эффект
// и директиву уберите.
// ============================================================
function FavoriteNotice() {
  const [count, setCount] = useState(1);
  const [notice, setNotice] = useState('');
  // сообщения в обработчиках, без эффекта

  function addToFavorites() {
    setCount(count + 1);
    setNotice('Сохранено в избранное');
  }

  function removeFromFavorites() {
    setCount(count - 1);
    setNotice('Убрано из избранного');
  }
  return (
    <p className="shop-row">
      В избранном: {count} {notice}
      <button
        className="shop-button"
        type="button"
        aria-label="В избранное"
        onClick={addToFavorites}
      >
        ♥
      </button>
      <button
        className="shop-button"
        type="button"
        aria-label="Убрать из избранного"
        onClick={removeFromFavorites}
      >
        ✕
      </button>
    </p>
  );
}
const task7 = checkActions(
  'Задание 7',
  <FavoriteNotice />,
  [{ click: 'В избранное' }, { click: 'Убрать из избранного' }],
  '<p class="shop-row">В избранном: 1 Убрано из избранного<button class="shop-button" type="button" aria-label="В избранное">♥</button><button class="shop-button" type="button" aria-label="Убрать из избранного">✕</button></p>',
);

// ============================================================
// ЗАДАНИЕ 8 (сложнее, п. 2 — Разбор): Фильтр «до N ₽» пишет в журнал при
// смене цены. Но строка появляется и после «♥», хотя цена та же.
// Сделайте так, чтобы эффект запускался только при смене maxPrice.
// Подсказка: React сравнивает зависимости как === (п. 2), а два объекта
// равны по ===, только если это один и тот же объект (Блок 1.4, 03,
// п. 6). Что в массиве зависимостей создаётся заново в каждом рендере?
// ============================================================
function PriceFilter() {
  const [likes, setLikes] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  // эффект только при смене maxPrice
  const filter = { maxPrice };
  useEffect(() => {
    log(`фильтр: до ${filter.maxPrice} ₽`);
  }, [filter.maxPrice]);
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
const task8 = checkLog(
  'Задание 8',
  <PriceFilter />,
  [{ click: 'Нравится' }, { click: 'Нравится' }, { click: 'До 2000 ₽' }],
  [
    'фильтр: до 1000 ₽',
    'фильтр: до 1000 ₽',
    '— клик «Нравится» —',
    '— клик «Нравится» —',
    '— клик «До 2000 ₽» —',
    'фильтр: до 2000 ₽',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): В PR пришло: «Эффект подписки
// в консоли срабатывает дважды — убрал <StrictMode> из main.tsx». Одной-
// двумя фразами: что вы ответите и что предложите вместо этого?
// ============================================================
/*
  Ответ (что ответить и что предложить вместо):

  Двойной вызов эффекта в dev-режиме — это ожидаемое поведение StrictMode (намеренный mount → unmount → mount для выявления эффектов без корректного cleanup), а не баг. Убирать <StrictMode> не нужно — он полезен и не влияет на production.

  Что предложить вместо: проверить, что эффект подписки возвращает корректную функцию очистки (отписку), и убедиться, что логика идемпотентна — тогда двойной прогон в dev безопасен.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function UseEffectTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · useEffect — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задание
        9 — письменное, в файле.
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
