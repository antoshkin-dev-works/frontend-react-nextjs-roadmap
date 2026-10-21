/*
  Блок 1.10 · Тема 2: useRef — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений. any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «04_useRef.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 03_useRef.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2;
  з.3 ← п. 2 (Разбор: таблица); з.4 ← п. 3; з.5 ← п. 3 (Проблема);
  з.6 ← п. 3 (Разбор: после commit) и 01, п. 1–2; з.7 ← п. 2.
  Ярусы: задания 1–5 — база; 6 — (сложнее), необязательное;
  7 — (ревью-вопрос).

  Таймер в з.1 — setInterval, а не setTimeout, как в demo п. 1: проверка
  видит только setInterval. Устроен он так же: window.setInterval
  возвращает номер, window.clearInterval(номер) останавливает.

  Проверки — из check.tsx. Рисуют компонент в StrictMode, выполняют
  действия и в конце убирают компонент со страницы (unmount).
    checkLog     — журнал прогона: метки «— клик «…» —» и «— уход со
                   страницы —», вызовы setInterval и clearInterval.
                   clearInterval попадает в журнал, только если он
                   остановил запущенный таймер.
    checkActions — разметка сразу после кликов, как в Блоке 1.9.
    checkFocus   — в какое поле встал курсор после кликов: подпись поля
                   (<label>), у которого вызвали focus().
*/
import { useRef, useState, useEffect } from 'react';
import './01_useEffect.demo.css';
import './03_useRef.demo.css';
import { checkActions, checkFocus, checkLog } from './check';

// ============================================================
// ЗАДАНИЕ 1 (номер таймера в ref, п. 1): Автообновление цены:
// «Включить» заводит таймер, «Выключить» должно его остановить. Но номер
// хранится в let, и после «Включить» (setStatus — повторный рендер)
// «Выключить» промахивается — как «Отменить» в demo п. 1. Храните номер
// в ref; обе директивы eslint-disable уберите.
// ============================================================
function PriceRefresh() {
  const [status, setStatus] = useState('выключено');
  // номер таймера в ref вместо let
  const idRef = useRef<number | undefined>(undefined);

  function handleOn() {
    idRef.current = window.setInterval(() => setStatus('цена обновлена'), 5000);
    setStatus('включено');
  }
  function handleOff() {
    window.clearInterval(idRef.current);
    setStatus('выключено');
  }
  return (
    <p className="shop-row">
      Автообновление: {status}
      <button className="shop-button" type="button" onClick={handleOn}>
        Включить
      </button>
      <button className="shop-button" type="button" onClick={handleOff}>
        Выключить
      </button>
    </p>
  );
}
const task1 = checkLog(
  'Задание 1',
  <PriceRefresh />,
  [{ click: 'Включить' }, { click: 'Выключить' }],
  [
    '— клик «Включить» —',
    'setInterval',
    '— клик «Выключить» —',
    'clearInterval',
    '— уход со страницы —',
  ],
);

// ============================================================
// ЗАДАНИЕ 2 (что на странице — state, п. 2): «Сравнить» добавляет товар
// к сравнению. Число хранят в ref и показывают — на странице всегда 0.
// Переведите счётчик на state; ref и директиву уберите.
// ============================================================
function CompareCounter() {
  // число на странице — в state
  const [count, setCount] = useState(0);

  function handleAdd() {
    setCount(count + 1);
  }
  return (
    <p className="shop-row">
      К сравнению: {count}
      <button className="shop-button" type="button" onClick={handleAdd}>
        Сравнить
      </button>
    </p>
  );
}
const task2 = checkActions(
  'Задание 2',
  <CompareCounter />,
  [{ click: 'Сравнить' }, { click: 'Сравнить' }],
  '<p class="shop-row">К сравнению: 2<button class="shop-button" type="button">Сравнить</button></p>',
);

// ============================================================
// ЗАДАНИЕ 3 (state или ref, п. 2 — Разбор): Для каждого значения
// напишите state или ref и одно-два слова почему:
//   а) число товаров на значке корзины в шапке;
//   б) номер таймера автосохранения черновика отзыва;
//   в) поле отзыва, в которое по кнопке ставят курсор;
//   г) надпись «Черновик сохранён», которая появляется после сохранения.
// ============================================================
/*
  Ответ (state или ref для а–г и почему):
    a) это точно стейт, так как нужен перерендер, то есть обновление JSX
    б) это можно сделать useRef, не нужен перерендер
    в) это можно сделаь использую useRef, для захвата DOM элемента
    г) тут состояние, так нужно отобразить на экране
*/

// ============================================================
// ЗАДАНИЕ 4 (ref на DOM-элемент, п. 3): По кнопке «Изменить» курсор
// должен встать в поле «Адрес доставки». Сделайте это через ref.
// ============================================================
function DeliveryAddress() {
  // ref на поле и focus() в обработчике
  const inputRef = useRef<HTMLInputElement>(null);

  function handleEdit() {
    inputRef.current?.focus();
  }
  return (
    <p className="shop-row">
      <label className="shop-field">
        Адрес доставки
        <input ref={inputRef} className="shop-field__input" type="text" />
      </label>
      <button className="shop-button" type="button" onClick={handleEdit}>
        Изменить
      </button>
    </p>
  );
}
const task4 = checkFocus(
  'Задание 4',
  <DeliveryAddress />,
  [{ click: 'Изменить' }],
  'Адрес доставки',
);

// ============================================================
// ЗАДАНИЕ 5 (у каждого компонента свой элемент, п. 3 — Проблема):
// Промокод вводят и в корзине, и при оформлении — компонент на странице
// дважды. «Ввести» ищет поле по id, и курсор всегда встаёт в первое поле.
// Перейдите на ref; id у поля уберите.
// ============================================================
function PromoCode({ label }: { label: string }) {
  // ref вместо getElementById
  const inputRef = useRef<HTMLInputElement>(null);

  function handleEnter() {
    inputRef.current?.focus();
  }
  return (
    <p className="shop-row">
      <label className="shop-field">
        {label}
        <input ref={inputRef} className="shop-field__input" type="text" />
      </label>
      <button
        className="shop-button"
        type="button"
        aria-label={`Ввести: ${label}`}
        onClick={handleEnter}
      >
        Ввести
      </button>
    </p>
  );
}

function PromoCodes() {
  return (
    <>
      <PromoCode label="Промокод в корзине" />
      <PromoCode label="Промокод при оформлении" />
    </>
  );
}
const task5 = checkFocus(
  'Задание 5',
  <PromoCodes />,
  [{ click: 'Ввести: Промокод при оформлении' }],
  'Промокод при оформлении',
);

// ============================================================
// ЗАДАНИЕ 6 (сложнее; ref в эффекте — п. 3, Разбор, и 01, п. 1–2): Поле
// поиска появляется по кнопке «Поиск». Сделайте, чтобы курсор сразу
// вставал в него: ref на поле и эффект в SearchField, который один раз,
// при появлении поля, вызывает focus(). useEffect добавьте в import.
// Атрибут autoFocus не используйте — задание про ref и эффект.
// ============================================================
function SearchField() {
  // ref на поле и эффект при появлении
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <label className="shop-field">
      Поиск по каталогу
      <input
        ref={inputRef}
        className="shop-field__input"
        name="search"
        type="search"
      />
    </label>
  );
}

function SearchToggle() {
  const [open, setOpen] = useState(false);
  return (
    <div className="shop-row">
      <button
        className="shop-button"
        type="button"
        onClick={() => setOpen(!open)}
      >
        Поиск
      </button>
      {open && <SearchField />}
    </div>
  );
}
const task6 = checkFocus(
  'Задание 6',
  <SearchToggle />,
  [{ click: 'Поиск' }],
  'Поиск по каталогу',
);

// ============================================================
// ЗАДАНИЕ 7 (ревью-вопрос, без кода): В PR пришло: «Счётчик просмотров
// товара перенёс из useState в useRef — так меньше рендеров», а в JSX —
// {viewsRef.current}. Одной-двумя фразами: что вы ответите?
// ============================================================
/*
  Ответ (что ответить):

  Счетчик просмотров товаров должен обновляться на странице, а значит это состояние, а не ref.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function UseRefTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">04 · useRef — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задания
        3 и 7 — письменные, в файле.
      </p>
      {task1}
      {task2}
      {task4}
      {task5}
      {task6}
    </article>
  );
}
