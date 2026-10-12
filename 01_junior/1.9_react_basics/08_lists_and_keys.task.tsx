/*
  Блок 1.9 · Тема 4: условный рендеринг, списки и key — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck не показывает ошибок
  в этом задании. any не использовать. В заданиях со списком (5–9) —
  ещё консоль без сообщений о key: F12 → Console.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «08_lists_and_keys.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck (там же); в задании 7 — ещё
                  npm run lint
  Всё решается материалом 07_lists_and_keys.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 6; з.7 ← п. 7; з.8 ← п. 8;
  з.9 ← п. 6 (Разбор); з.10 ← п. 7.
  Ярусы: задания 1–8 — база; 9 — (сложнее), необязательное;
  10 — (ревью-вопрос).

  check(…) — проверка из check.tsx, как в task 04: рисует компонент и
  сравнивает HTML посимвольно. checkActions(…) — как в task 06: сама
  нажимает кнопки и сравнивает разметку после. Кнопку «+1» в строке
  списка она находит по aria-label: «Чайник: +1».
  key в разметку не попадает. В заданиях 6–7 неверный key видно по
  state строк — проверка даст ✗. В 5, 8 и 9 забытый key проверка не
  увидит — только консоль. Сообщение там называет компонент: «Check
  the render method of `…`».
*/
import { useState } from 'react';
import './05_state_basics.demo.css';
import './07_lists_and_keys.demo.css';
import { check, checkActions } from './check';

// Данные заданий — товары из demo 07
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
// ЗАДАНИЕ 1 (if и ранний return, п. 1): Витрина «Хиты»: товара, которого
// нет на складе, там нет совсем. Напишите HitCard: stock = 0 — ничего;
// иначе — абзац с классом shop-row «Чайник: 1500 ₽».
// ============================================================
// проверка stock и разметка HitCard
function HitCard({ product }: { product: Product }) {
  if (product.stock === 0) return null;
  return <p className="shop-row">{`${product.title}: ${product.price} ₽`}</p>;
}
const task1 = check(
  'Задание 1',
  <>
    <HitCard product={kettle} />
    <HitCard product={mug} />
    <HitCard product={lamp} />
  </>,
  '<p class="shop-row">Чайник: 1500 ₽</p><p class="shop-row">Лампа: 1000 ₽</p>',
);

// ============================================================
// ЗАДАНИЕ 2 (тернарник в JSX, п. 2): Напишите StockInfo — абзац с
// классом shop-row: название товара, за ним в наличии — <span> «3 шт.»,
// нет — <span> с классом stock-note «под заказ». Один return: условие —
// внутри JSX.
// ============================================================
// разметка StockInfo
function StockInfo({ product }: { product: Product }) {
  return (
    <p className="shop-row">
      {product.title}
      {product.stock > 0 ? (
        <span>{product.stock} шт.</span>
      ) : (
        <span className="stock-note">под заказ</span>
      )}
    </p>
  );
}
const task2 = check(
  'Задание 2',
  <>
    <StockInfo product={kettle} />
    <StockInfo product={mug} />
  </>,
  '<p class="shop-row">Чайник<span>3 шт.</span></p><p class="shop-row">Кружка<span class="stock-note">под заказ</span></p>',
);

// ============================================================
// ЗАДАНИЕ 3 (&&, п. 3): Напишите NotifyLine — абзац с классом
// shop-row: название товара и кнопка «Сообщить о поступлении» (класс
// shop-button, type="button"). Кнопка — только у товара, которого нет
// на складе; у остальных — одно название.
// ============================================================
// разметка NotifyLine
function NotifyLine({ product }: { product: Product }) {
  return (
    <p className="shop-row">
      {product.title}
      {product.stock === 0 && (
        <button className="shop-button" type="button">
          Сообщить о поступлении
        </button>
      )}
    </p>
  );
}
const task3 = check(
  'Задание 3',
  <>
    <NotifyLine product={kettle} />
    <NotifyLine product={mug} />
  </>,
  '<p class="shop-row">Чайник</p><p class="shop-row">Кружка<button class="shop-button" type="button">Сообщить о поступлении</button></p>',
);

// ============================================================
// ЗАДАНИЕ 4 (0 слева от &&, п. 4): Значок избранного: число товаров,
// пустое избранное — без значка. Но при пустом массиве на странице
// «Избранное0», а tsc и ESLint молчат. Исправьте условие.
// ============================================================
function WishlistBadge({ items }: { items: string[] }) {
  // исправьте условие у значка
  return (
    <p className="shop-row">
      Избранное
      {items.length > 0 && <span className="badge">{items.length}</span>}
    </p>
  );
}
const task4 = check(
  'Задание 4',
  <>
    <WishlistBadge items={[]} />
    <WishlistBadge items={['Чайник', 'Лампа']} />
  </>,
  '<p class="shop-row">Избранное</p><p class="shop-row">Избранное<span class="badge">2</span></p>',
);

// ============================================================
// ЗАДАНИЕ 5 (список, п. 5): Напишите PriceList — список <ul> с классом
// catalog: на каждый товар из items — <li> «Чайник: 1500 ₽».
// ============================================================
// разметка PriceList
function PriceList({ items }: { items: Product[] }) {
  return (
    <ul className="catalog">
      {items.map((product) => (
        <li key={product.id}>{`${product.title}: ${product.price} ₽`}</li>
      ))}
    </ul>
  );
}
const task5 = check(
  'Задание 5',
  <PriceList items={products} />,
  '<ul class="catalog"><li>Чайник: 1500 ₽</li><li>Кружка: 350 ₽</li><li>Лампа: 1000 ₽</li></ul>',
);

// ============================================================
// ЗАДАНИЕ 6 (key в map, п. 6): Коллега вынес строку корзины в CartLine
// — со своим state, как CartRow в п. 7 demo — и поставил key на <li>
// внутри. Проверка нажимает +1 у чайника и «Перевернуть список»: «2 шт.»
// должно уехать вниз вместе с чайником, а остаётся наверху. Без key у
// элементов map React сопоставляет строки по номеру — как с key={index}
// в п. 7. В консоли — сообщение о key. Перенесите key туда, где ему
// место.
// ============================================================
function CartLine({ product }: { product: Product }) {
  const [count, setCount] = useState(1);
  return (
    <li className="shop-row">
      {product.title}: {count} шт.
      <button
        className="shop-button"
        type="button"
        aria-label={`${product.title}: +1`}
        onClick={() => setCount((c) => c + 1)}
      >
        +1
      </button>
    </li>
  );
}

function ReversibleCart() {
  const [items, setItems] = useState(products);
  // перенесите key
  return (
    <>
      <ul className="catalog">
        {items.map((product) => (
          <CartLine key={product.id} product={product} />
        ))}
      </ul>
      <button
        className="shop-button"
        type="button"
        onClick={() => setItems([...items].reverse())}
      >
        Перевернуть список
      </button>
    </>
  );
}
const task6 = checkActions(
  'Задание 6',
  <ReversibleCart />,
  [{ click: 'Чайник: +1' }, { click: 'Перевернуть список' }],
  '<ul class="catalog"><li class="shop-row">Лампа: 1 шт.<button class="shop-button" type="button" aria-label="Лампа: +1">+1</button></li><li class="shop-row">Кружка: 1 шт.<button class="shop-button" type="button" aria-label="Кружка: +1">+1</button></li><li class="shop-row">Чайник: 2 шт.<button class="shop-button" type="button" aria-label="Чайник: +1">+1</button></li></ul><button class="shop-button" type="button">Перевернуть список</button>',
);

// ============================================================
// ЗАДАНИЕ 7 (key — id, п. 7): Корзина из строк CartLine (задание 6) и
// кнопка «Убрать чайник». Проверка нажимает +1 у чайника и «Убрать
// чайник»: чайник пропал, а его «2 шт.» досталось кружке. Исправьте key.
// npm run lint без предупреждений в этом задании.
// ============================================================
function RemovableCart() {
  const [items, setItems] = useState(products);
  function handleRemoveKettle() {
    setItems(items.filter((product) => product.id !== kettle.id));
  }
  // исправьте key
  return (
    <>
      <ul className="catalog">
        {items.map((product) => (
          <CartLine key={product.id} product={product} />
        ))}
      </ul>
      <button
        className="shop-button"
        type="button"
        onClick={handleRemoveKettle}
      >
        Убрать чайник
      </button>
    </>
  );
}
const task7 = checkActions(
  'Задание 7',
  <RemovableCart />,
  [{ click: 'Чайник: +1' }, { click: 'Убрать чайник' }],
  '<ul class="catalog"><li class="shop-row">Кружка: 1 шт.<button class="shop-button" type="button" aria-label="Кружка: +1">+1</button></li><li class="shop-row">Лампа: 1 шт.<button class="shop-button" type="button" aria-label="Лампа: +1">+1</button></li></ul><button class="shop-button" type="button">Убрать чайник</button>',
);

// ============================================================
// ЗАДАНИЕ 8 (пустой список, п. 8): Список желаний. Пустой массив —
// пустой <ul>: на странице ничего, и непонятно — список пуст или
// страница сломалась. Добавьте пустое состояние: абзац с классом
// stock-note «В избранном пока ничего».
// ============================================================
function WishList({ items }: { items: Product[] }) {
  // пустое состояние
  if (items.length === 0) {
    return <p className="stock-note">В избранном пока ничего</p>;
  }
  return (
    <ul className="catalog">
      {items.map((product) => (
        <li key={product.id}>{product.title}</li>
      ))}
    </ul>
  );
}
const task8 = check(
  'Задание 8',
  <>
    <WishList items={[]} />
    <WishList items={[kettle, lamp]} />
  </>,
  '<p class="stock-note">В избранном пока ничего</p><ul class="catalog"><li>Чайник</li><li>Лампа</li></ul>',
);

// ============================================================
// ЗАДАНИЕ 9 (сложнее, п. 6 — Разбор): Каталог с номерами: «№ 1 Чайник».
// Коллега берёт номер из key, но номера на странице нет, а в консоли —
// «`key` is not a prop». Исправьте: номер приходит отдельным prop, key
// в map остаётся.
// ============================================================
function NumberedItem({ id, title }: { id: number; title: string }) {
  // номер отдельным prop
  return (
    <li>
      № {id} {title}
    </li>
  );
}

function NumberedCatalog() {
  return (
    <ul className="catalog">
      {products.map((product) => (
        <NumberedItem key={product.id} title={product.title} id={product.id} />
      ))}
    </ul>
  );
}
const task9 = check(
  'Задание 9',
  <NumberedCatalog />,
  '<ul class="catalog"><li>№ 1 Чайник</li><li>№ 2 Кружка</li><li>№ 3 Лампа</li></ul>',
);

// ============================================================
// ЗАДАНИЕ 10 (ревью-вопрос, без кода): Коллега на ревью: «index в key
// плох — поставлю в задании 6 key={Math.random()}: он всегда уникален, и
// React в консоли молчит». Что станет с количеством в строках после
// «Перевернуть список» и почему? 2–3 фразы.
// ============================================================
/*
  Ответ (что станет с количеством и почему):

  После «Перевернуть список» количество во всех строках сбросится к начальному: Math.random() выдаёт новый key при каждом рендере, поэтому React считает каждую строку новым компонентом, размонтирует старые вместе с их state и монтирует свежие.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function ListsAndKeysTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">
        08 · Условный рендеринг, списки и key — задания
      </h1>
      <p className="lesson__lead">
        ✓ — разметка совпала посимвольно, ✗ — под заданием видно, чем она
        отличается. В заданиях 5, 8 и 9 забытый key видно только в консоли: F12
        → Console. Задание 10 — письменное, в файле.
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
