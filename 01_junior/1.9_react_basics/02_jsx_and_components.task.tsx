/*
  Блок 1.9 · Тема 1: JSX, компоненты, чистота, стили — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck не показывает ошибок
  в этом задании. any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «02_jsx_and_components.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck (там же)
  Всё решается материалом 01_jsx_and_components.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1–2; з.2 ← п. 3а;
  з.3 ← п. 3б, 3в; з.4 ← п. 4; з.5 ← п. 4; з.6 ← п. 6; з.7 ← п. 5;
  з.8 ← п. 7; з.9 ← п. 7 («для любопытных»); з.10 ← п. 5.
  Ярусы: задания 1–8 — база; 9 — (сложнее), необязательное;
  10 — (ревью-вопрос).

  check(…) под каждым заданием — проверка из check.tsx: рисует компонент
  и сравнивает его HTML с ожидаемым посимвольно. В HTML атрибут — class,
  а не className: так React записывает разметку в строку.
*/
import './01_jsx_and_components.demo.css';
import { check } from './check';

// Данные заданий — константы модуля, как в demo
const shovel = { title: 'Лопата', price: 900, oldPrice: 900 };
const mug = { title: 'Кружка', price: 350, oldPrice: 500 };
const order = { title: 'Кружка', price: 350, count: 3 };

// ============================================================
// ЗАДАНИЕ 1 (компонент, п. 1–2): Напишите компонент ShovelPrice —
// ценник лопаты: абзац с классом price-tag и текстом «900 ₽». На
// странице он нарисован дважды — как PriceTag в demo.
// ============================================================
function ShovelPrice() {
  return <p className="price-tag">900 ₽</p>;
}
const task1 = check(
  'Задание 1',
  <>
    <ShovelPrice />
    <ShovelPrice />
  </>,
  '<p class="price-tag">900 ₽</p><p class="price-tag">900 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 2 (один корень, п. 3а): Коллега написал заголовок карточки
// лопаты, и файл не собирается:
//   return (
//     <h3 className="product-name">Лопата</h3>
//     <p className="price-tag">900 ₽</p>
//   );
// Напишите ShovelHeader правильно. Лишней обёртки в DOM быть не должно:
// проверка ждёт только <h3> и <p>.
// ============================================================
function ShovelHeader() {
  return (
    <>
      <h3 className="product-name">Лопата</h3>
      <p className="price-tag">900 ₽</p>
    </>
  );
}
const task2 = check(
  'Задание 2',
  <ShovelHeader />,
  '<h3 class="product-name">Лопата</h3><p class="price-tag">900 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 3 (из HTML в JSX, п. 3б и 3в): Перенесите в компонент
// DeliveryNote разметку из макета на HTML:
//   <p class="delivery-note">Доставка: завтра<br>Самовывоз: сегодня</p>
// Скопированная как есть, она не соберётся: исправьте два места.
// ============================================================
function DeliveryNote() {
  return (
    <p className="delivery-note">
      Доставка: завтра
      <br />
      Самовывоз: сегодня
    </p>
  );
}
const task3 = check(
  'Задание 3',
  <DeliveryNote />,
  '<p class="delivery-note">Доставка: завтра<br/>Самовывоз: сегодня</p>',
);

// ============================================================
// ЗАДАНИЕ 4 (выражения в {}, п. 4): OrderTotal выводит сумму заказа из
// константы order. Название, количество и цену возьмите из order, сумму
// вычислите — не пишите числом. Класс абзаца — order-total.
// ============================================================
function OrderTotal() {
  const orderInfo = `${order.title} × ${order.count} = ${order.price * order.count} ₽`;
  return <p className="order-total">{orderInfo}</p>;
}
const task4 = check(
  'Задание 4',
  <OrderTotal />,
  '<p class="order-total">Кружка × 3 = 1050 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 5 (объект в JSX, п. 4): ShovelName должен вывести название
// лопаты, но tsc подчёркивает строку с return, а проверка показывает
// ошибку отрисовки. Исправьте только эту строку.
// ============================================================
function ShovelName() {
  // исправьте строку ниже
  return <p className="product-name">{shovel.title}</p>;
}
const task5 = check(
  'Задание 5',
  <ShovelName />,
  '<p class="product-name">Лопата</p>',
);

// ============================================================
// ЗАДАНИЕ 6 (CSS и БЭМ, п. 6): В ценнике кружки число должно быть
// крупнее, как в п. 6 demo: оберните его в span с классом элемента
// price-tag__value. Стили уже подключены — импорт в начале файла.
// ============================================================
function MugPriceLarge() {
  return (
    <p className="price-tag">
      <span className="price-tag__value">{mug.price}</span> ₽
    </p>
  );
}
const task6 = check(
  'Задание 6',
  <MugPriceLarge />,
  '<p class="price-tag"><span class="price-tag__value">350</span> ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 7 (чистота, п. 5): OrderList должен показывать «Заказ: Чайник,
// Кружка», но каждый вызов дописывает в orders ещё одну «Кружку».
// Сделайте компонент чистым: orders не менять, результат — тот же.
// ============================================================
const orders = ['Чайник'];

function OrderList() {
  // исправьте тело
  const items = [...orders, 'Кружка'];
  return <p className="order-list">Заказ: {items.join(', ')}</p>;
}
const task7 = check(
  'Задание 7',
  <OrderList />,
  '<p class="order-list">Заказ: Чайник, Кружка</p>',
);

// ============================================================
// ЗАДАНИЕ 8 (условный класс, п. 7): Допишите priceTagClass: со скидкой
// (price меньше oldPrice) — 'price-tag price-tag--sale', без скидки —
// 'price-tag'. Компоненты ниже уже вызывают её для кружки и лопаты.
// ============================================================
function priceTagClass(price: number, oldPrice: number): string {
  return price < oldPrice ? 'price-tag price-tag--sale' : 'price-tag';
}

function MugSalePrice() {
  return (
    <p className={priceTagClass(mug.price, mug.oldPrice)}>{mug.price} ₽</p>
  );
}

function ShovelSalePrice() {
  return (
    <p className={priceTagClass(shovel.price, shovel.oldPrice)}>
      {shovel.price} ₽
    </p>
  );
}
const task8 = check(
  'Задание 8',
  <>
    <MugSalePrice />
    <ShovelSalePrice />
  </>,
  '<p class="price-tag price-tag--sale">350 ₽</p><p class="price-tag">900 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 9 (сложнее, п. 7 «для любопытных»): Коллега собрал класс
// шаблонной строкой, и проверка показывает ✗. Сравните «ожидается» и
// «сейчас» посимвольно, найдите разницу и исправьте templateClass.
// Шаблонная строка должна остаться.
// ============================================================
function templateClass(price: number, oldPrice: number): string {
  // исправьте строку ниже
  return `price-tag${price < oldPrice ? ' price-tag--sale' : ''}`;
}

function MugTemplatePrice() {
  return (
    <p className={templateClass(mug.price, mug.oldPrice)}>{mug.price} ₽</p>
  );
}

function ShovelTemplatePrice() {
  return (
    <p className={templateClass(shovel.price, shovel.oldPrice)}>
      {shovel.price} ₽
    </p>
  );
}
const task9 = check(
  'Задание 9',
  <>
    <MugTemplatePrice />
    <ShovelTemplatePrice />
  </>,
  '<p class="price-tag price-tag--sale">350 ₽</p><p class="price-tag">900 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 10 (ревью-вопрос, без кода): В PR пришло:
//   function CatalogTitle() {
//     document.title = 'Каталог';
//     return <h1>Каталог</h1>;
//   }
// Одной-двумя фразами: какое правило из п. 5 demo здесь нарушено и чем
// это опасно?
// ============================================================
/*
  Ответ (какое правило из п. 5 нарушено и чем это опасно):

  Нарушено правило: рендер компонента должен быть чистым — нельзя выполнять побочные эффекты (писать в document.title) прямо в теле компонента.
  Опасно это тем, что тело функции-компонента выполняется при каждом рендере (и может вызываться React несколько раз, в т.ч. в StrictMode), так что запись в DOM происходит непредсказуемо часто и в неподходящий момент.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function JsxAndComponentsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · JSX и компоненты — задания</h1>
      <p className="lesson__lead">
        ✓ — разметка совпала посимвольно, ✗ — под заданием видно, чем она
        отличается. Задание 10 — письменное, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
      {task8}
      {task9}
    </article>
  );
}
