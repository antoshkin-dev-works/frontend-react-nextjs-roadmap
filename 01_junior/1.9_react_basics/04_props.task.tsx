/*
  Блок 1.9 · Тема 2: Props и их типизация — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck не показывает ошибок
  в этом задании. any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «04_props.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck (там же); в задании 6 — ещё
                  npm run lint
  Всё решается материалом 03_props.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1–2; з.2 ← п. 1–2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 6; з.7 ← п. 7; з.8 ← п. 4 и
  Блок 1.3 (||); з.9 ← п. 1 и Блок 1.3 (+ со строкой).
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).

  check(…) под каждым заданием — проверка из check.tsx, как в task 02:
  рисует компонент и сравнивает его HTML с ожидаемым посимвольно.
*/
import type { ReactNode } from 'react';
import './01_jsx_and_components.demo.css';
import './03_props.demo.css';
import { check } from './check';

// Данные заданий. interface Product — форма товара, как в п. 5 demo.
interface Product {
  title: string;
  price: number;
  oldPrice: number;
}

const mug = { title: 'Кружка', price: 350, oldPrice: 500 };
const kettle = { title: 'Чайник', price: 1500, oldPrice: 1900 };

// Готовый компонент из п. 3 demo — им пользуются задания 5 и 7
interface SalePriceTagProps {
  price: number;
  oldPrice: number;
}

function SalePriceTag({ price, oldPrice }: SalePriceTagProps) {
  const isSale = price < oldPrice;
  return (
    <p className={isSale ? 'price-tag price-tag--sale' : 'price-tag'}>
      {price} ₽
    </p>
  );
}

// ============================================================
// ЗАДАНИЕ 1 (props и их тип, п. 1–2): Напишите interface OrderLineProps
// и компонент OrderLine — строку заказа «Кружка × 3»: абзац с классом
// order-line. Название и количество приходят в props title и count —
// вызовы ниже уже написаны.
// ============================================================
// interface OrderLineProps, параметр и тело OrderLine
interface OrderLineProps {
  title: string;
  count: number;
}

function OrderLine({ title, count }: OrderLineProps) {
  return <p className="order-line">{`${title} × ${count}`}</p>;
}
const task1 = check(
  'Задание 1',
  <>
    <OrderLine title="Кружка" count={3} />
    <OrderLine title="Лопата" count={1} />
  </>,
  '<p class="order-line">Кружка × 3</p><p class="order-line">Лопата × 1</p>',
);

// ============================================================
// ЗАДАНИЕ 2 (тип props, п. 1–2): PriceTag — как в п. 1 demo. Коллега
// нарисовал три ценника: кружка — 350 ₽, лопата — 900 ₽, чайник —
// 1500 ₽. tsc подчёркивает все три тега, а на странице два ценника
// вышли неправильно. Исправьте вызовы в priceTags, компонент не трогайте.
// ============================================================
interface PriceTagProps {
  title: string;
  price: number;
}

function PriceTag(props: PriceTagProps) {
  return (
    <p className="price-tag">
      {props.title}: {props.price} ₽
    </p>
  );
}

// исправьте три вызова ниже
const priceTags = (
  <>
    <PriceTag title="Кружка" price={350} />
    <PriceTag title="Лопата" price={900} />
    <PriceTag title="Чайник" price={1500} />
  </>
);
const task2 = check(
  'Задание 2',
  priceTags,
  '<p class="price-tag">Кружка: 350 ₽</p><p class="price-tag">Лопата: 900 ₽</p><p class="price-tag">Чайник: 1500 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 3 (деструктуризация, п. 3): Коллега хотел указать тип count
// прямо в деструктуризации. tsc подчёркивает параметр, а проверка
// показывает ошибку отрисовки. Напишите interface StockNoteProps и
// исправьте строку с параметром; тело компонента не трогайте.
// ============================================================
// interface StockNoteProps и строка с параметром
interface StockNoteProps {
  count: number;
}
function StockNote({ count }: StockNoteProps) {
  return <p className="stock-note">Осталось: {count} шт.</p>;
}
const task3 = check(
  'Задание 3',
  <StockNote count={4} />,
  '<p class="stock-note">Осталось: 4 шт.</p>',
);

// ============================================================
// ЗАДАНИЕ 4 (необязательный prop, п. 4): UnitPrice — цена за единицу
// товара: «350 ₽ / шт.», абзац с классом price-tag. Props: price и
// unit; unit можно не передавать — тогда единица «шт.». Напишите
// interface UnitPriceProps и компонент.
// ============================================================
// interface UnitPriceProps, параметр и тело UnitPrice
interface UnitPriceProps {
  price: number;
  unit?: string;
}

function UnitPrice({ price, unit = 'шт.' }: UnitPriceProps) {
  return <p className="price-tag">{`${price} ₽ / ${unit}`}</p>;
}
const task4 = check(
  'Задание 4',
  <>
    <UnitPrice price={350} />
    <UnitPrice price={120} unit="кг" />
  </>,
  '<p class="price-tag">350 ₽ / шт.</p><p class="price-tag">120 ₽ / кг</p>',
);

// ============================================================
// ЗАДАНИЕ 5 (объект в props, п. 5): Коллега передаёт в ProductCard
// каждое поле отдельно и ошибся: вместо mug.oldPrice передал mug.price,
// и ценник кружки не красный. Переделайте: один prop product с типом
// Product (interface — в начале файла), вызов — product={mug}. Ценник
// по-прежнему рисует SalePriceTag.
// ============================================================
// переделайте ProductCardProps, ProductCard и mugCard
interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <h3 className="product-name">{product.title}</h3>
      <SalePriceTag price={product.price} oldPrice={product.oldPrice} />
    </article>
  );
}

const mugCard = <ProductCard product={mug} />;
const task5 = check(
  'Задание 5',
  mugCard,
  '<article class="product-card"><h3 class="product-name">Кружка</h3><p class="price-tag price-tag--sale">350 ₽</p></article>',
);

// ============================================================
// ЗАДАНИЕ 6 (props только для чтения, п. 6): DeliveryPrice показывает
// цену чайника с доставкой за 200 ₽ — и меняет при этом объект товара.
// Проверка видит, что разметка меняется от вызова к вызову, а ESLint
// молчит только из-за директивы над строкой. Сделайте компонент чистым
// и удалите директиву: npm run lint без ошибок и предупреждений в этом
// задании.
// ============================================================
interface DeliveryPriceProps {
  product: Product;
}

function DeliveryPrice({ product }: DeliveryPriceProps) {
  // сделайте компонент чистым
  const total = product.price + 200;
  return <p className="price-tag">{total} ₽ с доставкой</p>;
}
const task6 = check(
  'Задание 6',
  <DeliveryPrice product={kettle} />,
  '<p class="price-tag">1700 ₽ с доставкой</p>',
);

// ============================================================
// ЗАДАНИЕ 7 (children, п. 7): Callout — рамка для любого содержимого:
// <aside class="callout">…</aside>, а что внутри — решает тот, кто
// вызывает: содержимое между тегами компонента. Напишите interface
// CalloutProps и компонент. Тип для содержимого импортируйте сами —
// строка импорта есть в п. 7 demo.
// ============================================================
// импорт типа, interface CalloutProps, параметр и тело
interface CalloutProps {
  children: ReactNode;
}
function Callout({ children }: CalloutProps) {
  return <aside className="callout">{children}</aside>;
}
const task7 = check(
  'Задание 7',
  <>
    <Callout>
      <p>Скидка 30% до пятницы</p>
    </Callout>
    <Callout>
      <SalePriceTag price={mug.price} oldPrice={mug.oldPrice} />
    </Callout>
  </>,
  '<aside class="callout"><p>Скидка 30% до пятницы</p></aside><aside class="callout"><p class="price-tag price-tag--sale">350 ₽</p></aside>',
);

// ============================================================
// ЗАДАНИЕ 8 (сложнее, п. 4 и Блок 1.3): Подарочная упаковка стоит
// 100 ₽, если цену не передали; в акцию её дают бесплатно — price={0}.
// Коллега написал price || 100, и бесплатная упаковка стоит 100 ₽.
// Исправьте GiftWrap: без prop — 100 ₽, с price={0} — 0 ₽.
// ============================================================
interface GiftWrapProps {
  price?: number;
}

function GiftWrap({ price = 100 }: GiftWrapProps) {
  // исправьте компонент
  return <p className="gift-wrap">Упаковка: {price} ₽</p>;
}
const task8 = check(
  'Задание 8',
  <>
    <GiftWrap />
    <GiftWrap price={0} />
    <GiftWrap price={250} />
  </>,
  '<p class="gift-wrap">Упаковка: 100 ₽</p><p class="gift-wrap">Упаковка: 0 ₽</p><p class="gift-wrap">Упаковка: 250 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): В PR пришло:
//   <SalePriceTag price="1500" oldPrice="1900" />
// tsc подчёркивает оба prop. Автор отвечает: «На странице же 1500 ₽ —
// всё рисуется, поставлю @ts-expect-error». Одной-двумя фразами: почему
// прав tsc — что сломается, как только с ценой начнут считать
// (например, прибавят доставку, как в задании 6)?
// ============================================================
/*
  Ответ (почему прав tsc и что сломается):

  tsc прав, потому что пропсы ждут число (price: number), а получили строку "1500". Внешне <SalePriceTag> может отрисовать "1500 ₽" — строка прекрасно выводится на экран, поэтому «на странице всё красиво». Но как только с ценой начнут считать, всё сломается: "1500" + 300 (доставка) даст конкатенацию строк — "1500300", а не 1800. А "1500" - 100 вообще даст 1400 только по случайности (минус приводит строку к числу), тогда как + — нет. Тип number нужен именно чтобы такие ошибки ловил компилятор, а не пользователь.

  Прятать это через @ts-expect-error — значит гасить сигнал, а не чинить причину. Правильно — передавать число: price={1500}.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function PropsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">04 · Props — задания</h1>
      <p className="lesson__lead">
        ✓ — разметка совпала посимвольно, ✗ — под заданием видно, чем она
        отличается. Задание 9 — письменное, в файле.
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
