/*
  Блок 1.9 · Тема 5: где живёт состояние — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck не показывает ошибок
  в этом задании. any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «10_state_structure.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck (там же); в задании 3 — ещё
                  npm run lint
  Всё решается материалом 09_state_structure.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 6; з.7 ← п. 6 (Разбор: ветки
  тернарника); з.8 ← п. 3.
  Ярусы: задания 1–6 — база; 7 — (сложнее), необязательное;
  8 — (ревью-вопрос).

  checkActions(…) — проверка из check.tsx, как в task 06 и 08: сама
  нажимает кнопки и сравнивает разметку после. Кнопку в строке списка
  она находит по aria-label: «Чайник: в подарок».
*/
import { useState } from 'react';
import './05_state_basics.demo.css';
import './07_lists_and_keys.demo.css';
import { checkActions } from './check';

// Данные заданий — товары из demo 09
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const kettle: Product = { id: 1, title: 'Чайник', price: 1500, stock: 3 };
const mug: Product = { id: 2, title: 'Кружка', price: 350, stock: 0 };
const lamp: Product = { id: 3, title: 'Лампа', price: 1000, stock: 5 };
const products = [kettle, mug, lamp];

// ============================================================
// ЗАДАНИЕ 1 (поднятие состояния, п. 1): Подарок к заказу — один товар.
// Но у каждой строки свой state, и «подарок» можно отметить у всех
// сразу. Поднимите state в GiftPicker: он помнит id подарка, строка
// получает в props isChosen и onChoose. Разметку строки не меняйте.
// ============================================================
// interface GiftRowProps, GiftRow и state в GiftPicker
interface GiftRowProps {
  product: Product;
  isChosen: boolean;
  onChoose: () => void;
}

function GiftRow({ product, isChosen, onChoose }: GiftRowProps) {
  return (
    <li className="shop-row">
      {product.title}
      {isChosen && <span className="stock-note">подарок</span>}
      <button
        className="shop-button"
        type="button"
        aria-label={`${product.title}: в подарок`}
        onClick={onChoose}
      >
        В подарок
      </button>
    </li>
  );
}

function GiftPicker() {
  const [giftId, setGiftId] = useState<number | null>(null);
  return (
    <ul className="catalog">
      {products.map((product) => (
        <GiftRow
          key={product.id}
          isChosen={product.id === giftId}
          product={product}
          onChoose={() => setGiftId(product.id)}
        />
      ))}
    </ul>
  );
}
const task1 = checkActions(
  'Задание 1',
  <GiftPicker />,
  [{ click: 'Чайник: в подарок' }, { click: 'Лампа: в подарок' }],
  '<ul class="catalog"><li class="shop-row">Чайник<button class="shop-button" type="button" aria-label="Чайник: в подарок">В подарок</button></li><li class="shop-row">Кружка<button class="shop-button" type="button" aria-label="Кружка: в подарок">В подарок</button></li><li class="shop-row">Лампа<span class="stock-note">подарок</span><button class="shop-button" type="button" aria-label="Лампа: в подарок">В подарок</button></li></ul>',
);

// ============================================================
// ЗАДАНИЕ 2 (функция в props с аргументом, п. 2): Сравнение товаров:
// «Убрать» у строки. Родитель передаёт всем строкам один
// handleRemove(id), а tsc подчёркивает onRemove={handleRemove}, и
// убрать ничего не выходит. Исправьте CompareRow: тип onRemove и вызов
// в onClick. CompareList не трогайте.
// ============================================================
interface CompareRowProps {
  product: Product;
  // тип onRemove
  onRemove: (id: number) => void;
}

function CompareRow({ product, onRemove }: CompareRowProps) {
  // вызов onRemove
  return (
    <li className="shop-row">
      {product.title}: {product.price} ₽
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

function CompareList() {
  const [items, setItems] = useState(products);
  if (items.length === 0) {
    return <p>Список сравнения пуст</p>;
  }

  function handleRemove(id: number) {
    setItems(items.filter((product) => product.id !== id));
  }

  return (
    <ul className="catalog">
      {items.map((product) => (
        <CompareRow
          key={product.id}
          product={product}
          onRemove={handleRemove}
        />
      ))}
    </ul>
  );
}
const task2 = checkActions(
  'Задание 2',
  <CompareList />,
  [{ click: 'Кружка: убрать' }],
  '<ul class="catalog"><li class="shop-row">Чайник: 1500 ₽<button class="shop-button" type="button" aria-label="Чайник: убрать">Убрать</button></li><li class="shop-row">Лампа: 1000 ₽<button class="shop-button" type="button" aria-label="Лампа: убрать">Убрать</button></li></ul>',
);

// ============================================================
// ЗАДАНИЕ 3 (вычислять, а не хранить, п. 3): Сколько товаров в
// наличии (stock > 0) — лежит в отдельном state, и «Убрать лампу» его
// не поправила. Уберите state inStockCount — вычисляйте число из items.
// npm run lint без предупреждений в этом задании.
// ============================================================
function StockSummary() {
  const [items, setItems] = useState(products);
  // вычислите inStockCount
  const inStockCount = items.filter((item) => item.stock > 0).length;
  function handleAddKettle() {
    setItems([...items, kettle]);
  }
  function handleRemoveLamp() {
    setItems(items.filter((product) => product.id !== lamp.id));
  }
  return (
    <p className="shop-row">
      В наличии: {inStockCount} из {items.length}
      <button className="shop-button" type="button" onClick={handleAddKettle}>
        + Чайник
      </button>
      <button className="shop-button" type="button" onClick={handleRemoveLamp}>
        Убрать лампу
      </button>
    </p>
  );
}
const task3 = checkActions(
  'Задание 3',
  <StockSummary />,
  [{ click: '+ Чайник' }, { click: 'Убрать лампу' }],
  '<p class="shop-row">В наличии: 2 из 3<button class="shop-button" type="button">+ Чайник</button><button class="shop-button" type="button">Убрать лампу</button></p>',
);

// ============================================================
// ЗАДАНИЕ 4 (props не копируют в state, п. 4): «Привезли 5 шт.» — у
// родителя запас растёт, а подпись показывает прежние 3 шт. Исправьте
// StockLabel.
// ============================================================
function StockLabel({ stock }: { stock: number }) {
  // исправьте StockLabel
  return <p className="stock-note">На складе: {stock} шт.</p>;
}

function Delivery() {
  const [stock, setStock] = useState(3);
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setStock(stock + 5)}
      >
        Привезли 5 шт.
      </button>
      <StockLabel stock={stock} />
    </>
  );
}
const task4 = checkActions(
  'Задание 4',
  <Delivery />,
  [{ click: 'Привезли 5 шт.' }],
  '<button class="shop-button" type="button">Привезли 5 шт.</button><p class="stock-note">На складе: 8 шт.</p>',
);

// ============================================================
// ЗАДАНИЕ 5 (id, а не копия объекта, п. 5): «Убрать выбранный» убирает
// товар из списка, а под списком он всё ещё «Выбран». Храните в state
// id выбранного, товар находите в items. Когда товара нет — «Ничего не
// выбрано».
// ============================================================
function FocusProduct() {
  const [items, setItems] = useState(products);
  // id вместо объекта
  const [selectedId, setSelectedId] = useState(kettle.id);
  const selected = items.find((product) => product.id === selectedId);

  function handleRemoveSelected() {
    setItems(items.filter((product) => product.id !== selectedId));
  }
  return (
    <>
      <ul className="catalog">
        {items.map((product) => (
          <li key={product.id} className="shop-row">
            {product.title}
            <button
              className="shop-button"
              type="button"
              aria-label={`${product.title}: выбрать`}
              onClick={() => setSelectedId(product.id)}
            >
              Выбрать
            </button>
          </li>
        ))}
      </ul>
      <p className="shop-row">
        {selected === undefined
          ? 'Ничего не выбрано'
          : `Выбран: ${selected.title}`}
        <button
          className="shop-button"
          type="button"
          onClick={handleRemoveSelected}
        >
          Убрать выбранный
        </button>
      </p>
    </>
  );
}
const task5 = checkActions(
  'Задание 5',
  <FocusProduct />,
  [{ click: 'Кружка: выбрать' }, { click: 'Убрать выбранный' }],
  '<ul class="catalog"><li class="shop-row">Чайник<button class="shop-button" type="button" aria-label="Чайник: выбрать">Выбрать</button></li><li class="shop-row">Лампа<button class="shop-button" type="button" aria-label="Лампа: выбрать">Выбрать</button></li></ul><p class="shop-row">Ничего не выбрано<button class="shop-button" type="button">Убрать выбранный</button></p>',
);

// ============================================================
// ЗАДАНИЕ 6 (сброс state через key, п. 6): Оценка выбранного товара.
// Поставили чайнику 1 ★ и перешли к лампе — у лампы тоже 1 ★. Оценка
// каждого товара должна начинаться с 0. Исправьте одну строку.
// ============================================================
function RatingPicker({ product }: { product: Product }) {
  const [rating, setRating] = useState(0);
  return (
    <p className="shop-row">
      {product.title}: {rating} ★
      <button
        className="shop-button"
        type="button"
        onClick={() => setRating((r) => r + 1)}
      >
        +★
      </button>
    </p>
  );
}

function RatingTabs() {
  const [selectedId, setSelectedId] = useState(kettle.id);
  const selected = products.find((product) => product.id === selectedId);
  // исправьте строку с RatingPicker
  return (
    <>
      <p className="shop-row">
        {products.map((product) => (
          <button
            key={product.id}
            className="shop-button"
            type="button"
            onClick={() => setSelectedId(product.id)}
          >
            {product.title}
          </button>
        ))}
      </p>
      {selected !== undefined && (
        <RatingPicker key={selected.id} product={selected} />
      )}
    </>
  );
}
const task6 = checkActions(
  'Задание 6',
  <RatingTabs />,
  [{ click: '+★' }, { click: 'Лампа' }],
  '<p class="shop-row"><button class="shop-button" type="button">Чайник</button><button class="shop-button" type="button">Кружка</button><button class="shop-button" type="button">Лампа</button></p><p class="shop-row">Лампа: 0 ★<button class="shop-button" type="button">+★</button></p>',
);

// ============================================================
// ЗАДАНИЕ 7 (сложнее, п. 6 — Разбор): Заказ в розницу (шт.) или оптом
// (коробки). Набрали 2 шт., переключили на опт — и вышло «2 кор.»:
// количество пережило смену ветки тернарника. При переключении счёт
// должен начинаться с 1. Исправьте, не трогая PackPicker. key может
// быть и строкой: key="retail".
// ============================================================
function PackPicker({ unit }: { unit: string }) {
  const [count, setCount] = useState(1);
  return (
    <p className="shop-row">
      {count} {unit}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount((c) => c + 1)}
      >
        +1
      </button>
    </p>
  );
}

function OrderMode() {
  const [isWholesale, setIsWholesale] = useState(false);
  // исправьте ветки тернарника
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setIsWholesale(!isWholesale)}
      >
        {isWholesale ? 'В розницу' : 'Оптом'}
      </button>
      {isWholesale ? (
        <PackPicker key={'wholesale'} unit="кор." />
      ) : (
        <PackPicker key={'retail'} unit="шт." />
      )}
    </>
  );
}
const task7 = checkActions(
  'Задание 7',
  <OrderMode />,
  [{ click: '+1' }, { click: 'Оптом' }],
  '<button class="shop-button" type="button">В розницу</button><p class="shop-row">1 кор.<button class="shop-button" type="button">+1</button></p>',
);

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, без кода): Коллега на ревью задания 3:
// «Число в наличии лучше держать в state: так быстрее, filter не
// работает при каждой отрисовке». Прав ли он? 2–3 фразы.
// ============================================================
/*
  Ответ (прав ли коллега и почему):

  Нет, коллега не прав: число в наличии вычисляется из items, и второй
  state его только дублирует. Такой state надо обновлять вручную в
  каждом обработчике, который меняет items, — забыли в одном, и число
  врёт (ровно баг задания 3: «Убрать лампу» его не поправила). filter
  правда работает при каждой отрисовке, но на нескольких товарах это
  микросекунды — экономия не стоит риска рассинхрона.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function StateStructureTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">10 · Где живёт состояние — задания</h1>
      <p className="lesson__lead">
        ✓ — разметка после действий совпала посимвольно, ✗ — под заданием видно,
        чем она отличается. Задание 8 — письменное, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
    </article>
  );
}
