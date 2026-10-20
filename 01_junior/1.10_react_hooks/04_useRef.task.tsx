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
  Карта (задание ← пункт demo): з.1 ← п. 1 (шаги); з.2 ← п. 1;
  з.3 ← п. 2; з.4 ← п. 2 (Разбор: таблица); з.5 ← п. 3; з.6 ← п. 3
  (Проблема); з.7 ← п. 3 (Разбор: после commit) и 01, п. 1–2;
  з.8 ← п. 2.
  Ярусы: задания 1–6 — база; 7 — (сложнее), необязательное;
  8 — (ревью-вопрос).

  Таймеры здесь — setInterval, а не setTimeout, как в demo п. 1:
  проверка видит только setInterval. Номер у него такой же, и пишут его
  тоже с window.: window.setInterval / window.clearInterval (demo п. 1,
  Разбор).

  Проверки — из check.tsx. Рисуют компонент в StrictMode, выполняют
  действия и в конце убирают компонент со страницы (unmount).
    checkLog     — журнал прогона: метки «— клик «…» —» и «— уход со
                   страницы —», вызовы setInterval и clearInterval.
                   clearInterval попадает в журнал, только если он
                   остановил запущенный таймер: clearInterval(undefined)
                   в журнале не виден.
    checkActions — разметка сразу после кликов, как в Блоке 1.9.
    checkFocus   — в какое поле встал курсор после кликов: подпись поля
                   (<label>), у которого вызвали focus().
*/
import { useRef, useState } from 'react';
import './01_useEffect.demo.css';
import './03_useRef.demo.css';
import { checkActions, checkFocus, checkLog } from './check';

// ============================================================
// ЗАДАНИЕ 1 (переменная живёт один рендер, п. 1 — шаги): Напоминание о
// корзине: «Напоминать» заводит таймер, «Не напоминать» должно его
// остановить. Номер таймера — в let. Не меняя CartReminder, впишите в
// answer1 журнал прогона по порядку: клик «Напоминать», клик «Не
// напоминать», уход со страницы. Метки журнал ставит сам — впишите и
// их: '— клик «Напоминать» —' и т. д. Всего строк — 4. Компонент и журнал
// проверка не показывает — только сколько строк совпало с начала.
// ============================================================
function CartReminder() {
  const [status, setStatus] = useState('не напоминаем');
  let id: number | undefined;
  function handleOn() {
    // eslint-disable-next-line react-hooks/immutability -- ошибка нарочно, не трогайте
    id = window.setInterval(() => setStatus('напомнили'), 10000);
    setStatus('напоминаем');
  }
  function handleOff() {
    window.clearInterval(id);
    setStatus('не напоминаем');
  }
  return (
    <p className="shop-row">
      Напоминание: {status}
      <button
        className="shop-button"
        type="button"
        // eslint-disable-next-line react-hooks/immutability -- ошибка нарочно, не трогайте
        onClick={handleOn}
      >
        Напоминать
      </button>
      <button className="shop-button" type="button" onClick={handleOff}>
        Не напоминать
      </button>
    </p>
  );
}

const answer1: string[] = [
  // YOUR CODE HERE — строки журнала по порядку, как в checkLog ниже
];
const task1 = checkLog(
  'Задание 1',
  <CartReminder />,
  [{ click: 'Напоминать' }, { click: 'Не напоминать' }],
  answer1,
  { hidden: true },
);

// ============================================================
// ЗАДАНИЕ 2 (номер таймера в ref, п. 1): Автообновление цены:
// «Включить» заводит таймер, «Выключить» должно его остановить. Но номер
// хранится в let, и после «Включить» (setStatus — повторный рендер)
// «Выключить» промахивается. Храните номер в ref; обе директивы
// eslint-disable уберите.
// ============================================================
function PriceRefresh() {
  const [status, setStatus] = useState('выключено');
  // YOUR CODE HERE — номер таймера в ref вместо let
  let id: number | undefined;
  function handleOn() {
    // eslint-disable-next-line react-hooks/immutability -- уберите вместе с let
    id = window.setInterval(() => setStatus('цена обновлена'), 5000);
    setStatus('включено');
  }
  function handleOff() {
    window.clearInterval(id);
    setStatus('выключено');
  }
  return (
    <p className="shop-row">
      Автообновление: {status}
      <button
        className="shop-button"
        type="button"
        // eslint-disable-next-line react-hooks/immutability -- уберите вместе с let
        onClick={handleOn}
      >
        Включить
      </button>
      <button className="shop-button" type="button" onClick={handleOff}>
        Выключить
      </button>
    </p>
  );
}
const task2 = checkLog(
  'Задание 2',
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
// ЗАДАНИЕ 3 (что на странице — state, п. 2): «Сравнить» добавляет товар
// к сравнению. Число хранят в ref и показывают — на странице всегда 0.
// Переведите счётчик на state; ref и директиву уберите.
// ============================================================
function CompareCounter() {
  // YOUR CODE HERE — число на странице — в state
  const countRef = useRef(0);
  function handleAdd() {
    countRef.current = countRef.current + 1;
  }
  // eslint-disable-next-line react-hooks/refs -- уберите вместе с ref
  const count = countRef.current;
  return (
    <p className="shop-row">
      К сравнению: {count}
      <button className="shop-button" type="button" onClick={handleAdd}>
        Сравнить
      </button>
    </p>
  );
}
const task3 = checkActions(
  'Задание 3',
  <CompareCounter />,
  [{ click: 'Сравнить' }, { click: 'Сравнить' }],
  '<p class="shop-row">К сравнению: 2<button class="shop-button" type="button">Сравнить</button></p>',
);

// ============================================================
// ЗАДАНИЕ 4 (state или ref, п. 2 — Разбор): Для каждого значения
// напишите state или ref и одно-два слова почему:
//   а) число товаров на значке корзины в шапке;
//   б) номер таймера автосохранения черновика отзыва;
//   в) поле отзыва, в которое по кнопке ставят курсор;
//   г) надпись «Черновик сохранён», которая появляется после сохранения.
// ============================================================
/*
  YOUR ANSWER HERE (state или ref для а–г и почему):

*/

// ============================================================
// ЗАДАНИЕ 5 (ref на DOM-элемент, п. 3): По кнопке «Изменить» курсор
// должен встать в поле «Адрес доставки». Сделайте это через ref.
// ============================================================
function DeliveryAddress() {
  // YOUR CODE HERE — ref на поле и focus() в обработчике
  function handleEdit() {}
  return (
    <p className="shop-row">
      <label className="shop-field">
        Адрес доставки
        <input className="shop-field__input" type="text" />
      </label>
      <button className="shop-button" type="button" onClick={handleEdit}>
        Изменить
      </button>
    </p>
  );
}
const task5 = checkFocus(
  'Задание 5',
  <DeliveryAddress />,
  [{ click: 'Изменить' }],
  'Адрес доставки',
);

// ============================================================
// ЗАДАНИЕ 6 (у каждого компонента свой элемент, п. 3 — Проблема):
// Промокод вводят и в корзине, и при оформлении — компонент на странице
// дважды. «Ввести» ищет поле по id, и курсор всегда встаёт в первое поле.
// Перейдите на ref; id у поля уберите.
// ============================================================
function PromoCode({ label }: { label: string }) {
  // YOUR CODE HERE — ref вместо getElementById
  function handleEnter() {
    document.getElementById('promo')?.focus();
  }
  return (
    <p className="shop-row">
      <label className="shop-field">
        {label}
        <input id="promo" className="shop-field__input" type="text" />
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
const task6 = checkFocus(
  'Задание 6',
  <PromoCodes />,
  [{ click: 'Ввести: Промокод при оформлении' }],
  'Промокод при оформлении',
);

// ============================================================
// ЗАДАНИЕ 7 (сложнее; ref в эффекте — п. 3, Разбор, и 01, п. 1–2): Поле
// поиска появляется по кнопке «Поиск». Сделайте, чтобы курсор сразу
// вставал в него: ref на поле и эффект в SearchField, который один раз,
// при появлении поля, вызывает focus(). useEffect добавьте в import.
// Атрибут autoFocus не используйте — задание про ref и эффект.
// ============================================================
function SearchField() {
  // YOUR CODE HERE — ref на поле и эффект при появлении
  return (
    <label className="shop-field">
      Поиск по каталогу
      <input className="shop-field__input" type="search" />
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
const task7 = checkFocus(
  'Задание 7',
  <SearchToggle />,
  [{ click: 'Поиск' }],
  'Поиск по каталогу',
);

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, без кода): В PR пришло: «Счётчик просмотров
// товара перенёс из useState в useRef — так меньше рендеров», а в JSX —
// {viewsRef.current}. Одной-двумя фразами: что вы ответите?
// ============================================================
/*
  YOUR ANSWER HERE (что ответить):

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
        4 и 8 — письменные, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task5}
      {task6}
      {task7}
    </article>
  );
}
