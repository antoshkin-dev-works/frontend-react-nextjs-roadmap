/*
  Блок 1.10 · Тема 5: useReducer и useContext — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений. any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «10_useReducer_useContext.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 09_useReducer_useContext.demo.tsx, з.7 — ещё
  01_useEffect.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1 (Разбор: useReducer,
  dispatch); з.2 ← п. 1 (Разбор: новый массив); з.3 ← п. 2; з.4 ← п. 2
  (Разбор: createContext, «цена вне <Shop>»); з.5 ← п. 1 («useState или
  useReducer») и п. 2 («Контекст или props»); з.6 ← п. 2 (Разбор:
  useContext); з.7 ← п. 1 («Reducer должен быть чистым») и demo 01,
  п. 4 и п. 6.
  Ярусы: задания 1–5 — база; 6 — (сложнее), необязательное;
  7 — (ревью-вопрос).
  Типы действий (QtyAction, CompareAction) даны готовыми — их не меняйте.

  Проверки — из check.tsx: checkActions рисует компонент в StrictMode,
  выполняет действия и сравнивает разметку сразу после них, как в
  Блоке 1.9.
*/
import { createContext, useContext, useReducer, useState } from 'react';
import './01_useEffect.demo.css';
import { checkActions } from './check';

// Данные заданий — товары, как в demo 09
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };

// ============================================================
// ЗАДАНИЕ 1 (useReducer, п. 1): Количество Тостера в корзине. Правило
// «меньше 1 шт. — нельзя» уже записано в qtyReducer, но QtyPicker его не
// использует: кнопки меняют state через setQty, и после «−1» бывает
// 0 шт. Переведите QtyPicker на useReducer с qtyReducer — кнопки только
// вызывают dispatch.
// ============================================================
type QtyAction =
  { type: 'increment' } | { type: 'decrement' } | { type: 'reset' };

function qtyReducer(qty: number, action: QtyAction): number {
  switch (action.type) {
    case 'increment':
      return qty + 1;
    case 'decrement':
      return qty > 1 ? qty - 1 : qty; // меньше 1 — нельзя
    case 'reset':
      return 1;
  }
}

function QtyPicker() {
  // useReducer вместо useState, кнопки — через dispatch
  const [qty, dispatch] = useReducer(qtyReducer, 1);

  return (
    <p className="shop-row">
      Тостер: {qty} шт.
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'increment' })}
      >
        +1
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'decrement' })}
      >
        −1
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'reset' })}
      >
        Сбросить
      </button>
    </p>
  );
}
const task1 = checkActions(
  'Задание 1',
  <QtyPicker />,
  [{ click: '+1' }, { click: '+1' }, { click: 'Сбросить' }, { click: '−1' }],
  '<p class="shop-row">Тостер: 1 шт.<button class="shop-button" type="button">+1</button><button class="shop-button" type="button">−1</button><button class="shop-button" type="button">Сбросить</button></p>',
);

// ============================================================
// ЗАДАНИЕ 2 (новый массив, п. 1 — Разбор): Сравнение товаров. По
// «Сравнить тостер» и «Сравнить свечу» товары должны появиться в
// строке, но там всё время «пусто». Найдите, почему, и исправьте
// case 'add'.
// ============================================================
type CompareAction = { type: 'add'; product: Product } | { type: 'clear' };

function compareReducer(items: Product[], action: CompareAction): Product[] {
  switch (action.type) {
    case 'add':
      // исправьте этот case
      return [...items, action.product];
    case 'clear':
      return [];
  }
}

function Compare() {
  const [items, dispatch] = useReducer(compareReducer, []);
  const titles =
    items.length === 0 ? 'пусто' : items.map((item) => item.title).join(', ');
  return (
    <p className="shop-row">
      Сравнение: {titles}
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'add', product: toaster })}
      >
        Сравнить тостер
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => dispatch({ type: 'add', product: candle })}
      >
        Сравнить свечу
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
const task2 = checkActions(
  'Задание 2',
  <Compare />,
  [{ click: 'Сравнить тостер' }, { click: 'Сравнить свечу' }],
  '<p class="shop-row">Сравнение: Тостер, Свеча<button class="shop-button" type="button">Сравнить тостер</button><button class="shop-button" type="button">Сравнить свечу</button><button class="shop-button" type="button">Очистить</button></p>',
);

// ============================================================
// ЗАДАНИЕ 3 (контекст, п. 2): Город доставки выбирают вверху страницы
// оформления, а нужен он строке DeliveryNote внутри Checkout. Самому
// Checkout город не нужен — передайте его контекстом CityContext:
// провайдер — в CheckoutPage, чтение — в DeliveryNote. После «Казань»
// строка должна показать «Доставка: Казань».
// ============================================================
const CityContext = createContext('Москва');

function DeliveryNote() {
  // город из CityContext
  const city = useContext(CityContext);
  return <p className="shop-row">Доставка: {city}</p>;
}

function Checkout() {
  return (
    <div>
      <p className="shop-row">Оформление заказа</p>
      <DeliveryNote />
    </div>
  );
}

function CheckoutPage() {
  const [city, setCity] = useState('Москва');
  // провайдер CityContext вокруг Checkout
  return (
    <div>
      <p className="shop-row">
        Город:
        <button
          className="shop-button"
          type="button"
          onClick={() => setCity('Москва')}
        >
          Москва
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setCity('Казань')}
        >
          Казань
        </button>
      </p>
      <CityContext value={city}>
        <Checkout />
      </CityContext>
    </div>
  );
}
const task3 = checkActions(
  'Задание 3',
  <CheckoutPage />,
  [{ click: 'Казань' }],
  '<div><p class="shop-row">Город:<button class="shop-button" type="button">Москва</button><button class="shop-button" type="button">Казань</button></p><div><p class="shop-row">Оформление заказа</p><p class="shop-row">Доставка: Казань</p></div></div>',
);

// ============================================================
// ЗАДАНИЕ 4 (значение по умолчанию, п. 2 — Разбор): После «Войти»
// кабинет показывает «Кабинет: Анна», а шапка — всё ещё «Привет,
// гость!». Greeting и Account читают один и тот же UserContext.
// Сделайте так, чтобы и шапка видела вошедшего пользователя. Greeting
// не меняйте.
// ============================================================
const UserContext = createContext('гость');

function Greeting() {
  const user = useContext(UserContext);
  return <p className="shop-row">Привет, {user}!</p>;
}

function Account() {
  const user = useContext(UserContext);
  return <p className="shop-row">Кабинет: {user}</p>;
}

function UserPage() {
  const [user, setUser] = useState('гость');
  // где стоит провайдер
  return (
    <div>
      <UserContext value={user}>
        <header>
          <Greeting />
        </header>
        <button
          className="shop-button"
          type="button"
          onClick={() => setUser('Анна')}
        >
          Войти
        </button>
        <Account />
      </UserContext>
    </div>
  );
}
const task4 = checkActions(
  'Задание 4',
  <UserPage />,
  [{ click: 'Войти' }],
  '<div><header><p class="shop-row">Привет, Анна!</p></header><button class="shop-button" type="button">Войти</button><p class="shop-row">Кабинет: Анна</p></div>',
);

// ============================================================
// ЗАДАНИЕ 5 (что выбрать, п. 1 — «useState или useReducer», п. 2 —
// «Контекст или props»): Для каждого случая напишите одно слово и
// одно-два слова почему. В а) и б) — useState или useReducer, в в) и г)
// — props или контекст:
//   а) открыт ли список фильтров — меняет одна кнопка в одном
//      компоненте;
//   б) корзина: добавить, убрать, изменить количество, очистить — из
//      карточки товара, из корзины и из блока «С этим покупают»;
//   в) тема оформления (светлая или тёмная) нужна кнопкам, карточкам и
//      шапке на разных уровнях;
//   г) название товара — из карточки в её кнопку «В корзину», на один
//      уровень вниз.
// ============================================================
/*
  Ответ (useState / useReducer для а–б, props / контекст для
  в–г и почему):

  a) useState - так как меняется только одна кнопка в одном компоненте
  б) useReducer - так как это уже сложное состояние со многими изменениями state, и лучше его будет хранить и изменять в одном месте для консистентности данных
  в) useContext - так как данные нужны на разных уровнях и больше чем двум компонентам
  г) props - так как всего один уровень вниз.
*/

// ============================================================
// ЗАДАНИЕ 6 (сложнее; где useContext ищет провайдер — п. 2, Разбор):
// По «Начать распродажу» строка должна смениться на «Распродажа: −20%».
// Распродажу позже будут читать и цены, поэтому строка берёт её из
// SaleContext — но не меняется. Исправьте так, чтобы строка по-прежнему
// читала SaleContext.
// Подсказка: Разбор п. 2 — useContext(SaleContext): какой провайдер
// он найдёт.
// ============================================================
const SaleContext = createContext(false);

function SaleNote() {
  const isSale = useContext(SaleContext);
  return (
    <p className="shop-row">{isSale ? 'Распродажа: −20%' : 'Цены обычные'}</p>
  );
}

function SaleShop() {
  const [sale, setSale] = useState(false);
  // строка, которая читает SaleContext
  return (
    <SaleContext value={sale}>
      <div>
        <button
          className="shop-button"
          type="button"
          onClick={() => setSale(true)}
        >
          Начать распродажу
        </button>
        <SaleNote />
      </div>
    </SaleContext>
  );
}
const task6 = checkActions(
  'Задание 6',
  <SaleShop />,
  [{ click: 'Начать распродажу' }],
  '<div><button class="shop-button" type="button">Начать распродажу</button><p class="shop-row">Распродажа: −20%</p></div>',
);

// ============================================================
// ЗАДАНИЕ 7 (ревью-вопрос, без кода): В PR в cartReducer, в case 'add',
// добавили отправку корзины на сервер. Автор пишет: «В разработке запрос
// уходит дважды — StrictMode глючит, отключу его в main.tsx». Одной-двумя
// фразами: что вы ответите?
// ============================================================
/*
  Ответ (что ответить):

  Это не глюк, а проверка, что reducer — чистая функция: на тех же данных
  возвращает тот же результат и ничего не делает снаружи. Запрос на сервер
  — действие снаружи, поэтому при двойном вызове уходит дважды. Перенести
  запрос из reducer в обработчик рядом с dispatch, StrictMode не отключать.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function ReducerContextTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">10 · useReducer и useContext — задания</h1>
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
