/*
  Блок 1.9 · Тема 4: условный рендеринг, списки и key — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «07_lists_and_keys.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 05 — код пункта здесь, результат на странице в
  рамке с тем же номером; примеры живые. В п. 6 нужна консоль: F12 →
  вкладка Console. Примеры, которые tsc не пропустит, лежат в typeChecks
  под @ts-expect-error.
*/
import { useState } from 'react';
import './05_state_basics.demo.css';
import './07_lists_and_keys.demo.css';

function typeChecks(checks: () => void): void {
  void checks;
}

// Данные примеров — товары магазина. stock — сколько штук на складе, id —
// номер товара в каталоге, у каждого свой (зачем — п. 7).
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

// ------------------------------------------------------------
// 1. if и ранний return: разная разметка по данным
// ------------------------------------------------------------
// Проблема: строка товара всегда показывает цену и «В корзину» — даже у
// кружки, которой нет на складе.
function StockCardBroken({ product }: { product: Product }) {
  return (
    <p className="shop-row">
      {product.title}: {product.price} ₽
      <button className="shop-button" type="button">
        В корзину
      </button>
    </p>
  );
}
// Покупатель нажмёт «В корзину» и узнает, что товара нет, только при
// оформлении заказа.
// Решение: компонент — функция (тема 01, п. 2), в ней работает обычный
// if. Проверить данные до return и вернуть другую разметку.
function StockCard({ product }: { product: Product }) {
  if (product.stock === 0) {
    return <p className="stock-note">{product.title}: нет в наличии</p>;
  }
  return (
    <p className="shop-row">
      {product.title}: {product.price} ₽
      <button className="shop-button" type="button">
        В корзину
      </button>
    </p>
  );
}
// Разбор:
//   if (product.stock === 0)  — проверка до return, как в любой функции;
//   return <p>…</p>           — ранний выход: код ниже не выполнится,
//                               компонент вернул другую разметку.
// Ничего не рисовать — return null: null не рисуется (тема 01, п. 4).
function LastItemsNote({ product }: { product: Product }) {
  if (product.stock > 3) {
    return null;
  }
  return <p className="stock-note">Осталось {product.stock} шт.</p>;
}
// <LastItemsNote product={kettle} /> → «Осталось 3 шт.»,
// <LastItemsNote product={lamp} />   → ничего.
// Запомнить: разметка зависит от данных — if и ранний return; ничего не
// рисовать — return null.

// ------------------------------------------------------------
// 2. Тернарник в JSX: отличается только часть разметки
// ------------------------------------------------------------
// Проблема: в StockCard (п. 1) <p> и название товара написаны в обеих
// ветках. Поменяли разметку в одной — легко забыть вторую. Когда
// отличается только кусок, if копирует всё целиком.
// Решение: условие прямо в JSX — тернарник, как в условном классе
// (тема 01, п. 7).
function StockLine({ product }: { product: Product }) {
  return (
    <p className="shop-row">
      {product.title}
      {product.stock > 0 ? (
        <span>{product.price} ₽</span>
      ) : (
        <span className="stock-note">нет в наличии</span>
      )}
    </p>
  );
}
// Разбор:
//   {условие ? A : B}  — в {} — любое выражение (тема 01, п. 4);
//                        тернарник — выражение, а if — инструкция,
//                        поэтому {if (…)} в JSX не пишут;
//   ( … )              — многострочный JSX в ветке Prettier берёт в
//                        круглые скобки, как после return.
// Запомнить: отличается часть разметки — {условие ? A : B} внутри JSX.

// ------------------------------------------------------------
// 3. &&: показать или ничего
// ------------------------------------------------------------
// Проблема: кнопка нужна только товару в наличии, иначе — ничего.
// Тернарнику нужна вторая ветка, и её пишут руками:
//   {product.stock > 0 ? <button …>В корзину</button> : null}
// Решение: &&.
function BuyLine({ product }: { product: Product }) {
  return (
    <p className="shop-row">
      {product.title}: {product.price} ₽
      {product.stock > 0 && (
        <button className="shop-button" type="button">
          В корзину
        </button>
      )}
    </p>
  );
}
// Разбор:
//   a && b  — a ложно → результат a, иначе — b (Блок 1.3, 01, п. 5);
//   product.stock > 0 && <button>
//           — в наличии: true && <button> → кнопка; нет: false, а false
//             React не рисует (тема 01, п. 4).
// Запомнить: показать или ничего — {условие && <JSX />}.

// ------------------------------------------------------------
// 4. Ловушка: 0 слева от &&
// ------------------------------------------------------------
// Проблема: значок с числом товаров в корзине. Пустая корзина — значка
// быть не должно.
function CartBadgeBroken({ count }: { count: number }) {
  return (
    <p className="shop-row">
      Корзина
      {count && <span className="badge">{count}</span>}
    </p>
  );
}
// count = 0 → на странице «Корзина0»: лишний 0 прилип к слову. 0 —
// ложное значение, поэтому
// 0 && … даёт 0, а 0 React рисует как текст (тема 01, п. 4). tsc и
// ESLint молчат: код правильный по типам.
// Решение: слева от && — сравнение, которое даёт true или false.
function CartBadge({ count }: { count: number }) {
  return (
    <p className="shop-row">
      Корзина
      {count > 0 && <span className="badge">{count}</span>}
    </p>
  );
}
// Разбор:
//   count > 0 && …  — 0 > 0 — false, а false не рисуется.
// То же с длиной массива: не {items.length && …}, а
// {items.length > 0 && …}.
// Запомнить: слева от && — true/false, а не число.

// ------------------------------------------------------------
// 5. Список: map превращает данные в элементы
// ------------------------------------------------------------
// Обещание demo 05 (п. 6): каждый товар — отдельным элементом.
// Проблема: join склеивает список в одну строку.
function CatalogText() {
  return <p>Каталог: {products.map((p) => p.title).join(', ')}</p>;
}
// На странице — «Каталог: Чайник, Кружка, Лампа», один кусок текста.
// Каждому товару не дать ни свой класс, ни свою кнопку, а скринридер
// не скажет «список, 3 пункта».
// Решение: map — из массива товаров массив элементов <li>.
function Catalog() {
  return (
    <ul className="catalog">
      {products.map((product) => (
        <li key={product.id}>
          {product.title} — {product.price} ₽
        </li>
      ))}
    </ul>
  );
}
// Разбор:
//   products.map(…)          — новый массив (Блок 1.4, 01, п. 1), здесь —
//                              из трёх <li>;
//   {массив элементов}       — React рисует элементы друг за другом;
//   (product) => ( <li>… )   — круглые скобки: стрелка сразу возвращает
//                              JSX, неявный return (Блок 1.3, 05, п. 1);
//   key={product.id}         — метка каждого элемента списка, зачем она —
//                              п. 7.
// Без key tsc и ESLint молчат, а React пишет в консоль (п. 6):
//   Each child in a list should have a unique "key" prop.
// Частая ошибка — фигурные скобки без return: стрелка ничего не вернёт.
typeChecks(() => {
  // Type 'void[]' is not assignable to type 'ReactNode'.
  const wrong = (
    <ul>
      {/* @ts-expect-error — стрелка без return, map вернул void[] */}
      {products.map((product) => {
        <li key={product.id}>{product.title}</li>;
      })}
    </ul>
  );
  void wrong;
});
// void — тип результата функции без return, как `: void` у typeChecks в
// начале файла: в <ul> попал массив «ничего», а не <li>. Нужно ( … )
// вместо { … } — или return.
// Комментарий внутри JSX пишут в {/* … */} — так @ts-expect-error
// встаёт прямо над строкой с ошибкой.
// Нарисовать не все товары — сначала filter, потом map:
//   products.filter((p) => p.stock > 0).map((p) => <li key={p.id}>…</li>)
// Запомнить: список — {items.map((item) => <li key={item.id}>…</li>)}.

// ------------------------------------------------------------
// 6. Элемент списка — свой компонент: key ставят в map
// ------------------------------------------------------------
// Проблема: строку товара вынесли в компонент и key оставили внутри, на
// <li>.
function CatalogItemBroken({ product }: { product: Product }) {
  return (
    <li key={product.id}>
      {product.title} — {product.price} ₽
    </li>
  );
}
function CatalogBroken() {
  return (
    <ul className="catalog">
      {products.map((product) => (
        <CatalogItemBroken product={product} />
      ))}
    </ul>
  );
}
// В консоли:
//   Each child in a list should have a unique "key" prop.
//   Check the render method of `CatalogBroken`.
// key нужен элементам массива, который вернул map. Здесь это
// <CatalogItemBroken>, и key у них нет. key на <li> внутри компонента
// ничего не даёт: там <li> один, а не список. Без key React берёт номер
// элемента в массиве — как key={index} из п. 7, со всеми его проблемами
// (react.dev → Rendering Lists).
// Решение: key — на том, что возвращает map.
function CatalogItem({ product }: { product: Product }) {
  return (
    <li>
      {product.title} — {product.price} ₽
    </li>
  );
}
function CatalogWithItems() {
  return (
    <ul className="catalog">
      {products.map((product) => (
        <CatalogItem key={product.id} product={product} />
      ))}
    </ul>
  );
}
// Разбор:
//   <CatalogItem key={…} product={…} />
//       — key пишут как prop, но это метка для React: компонент его не
//         получит. Нужен id внутри — передайте отдельным prop.
// Запомнить: key — на элементе, который возвращает map, а не внутри
// компонента.

// ------------------------------------------------------------
// 7. key — id из данных, а не номер в массиве
// ------------------------------------------------------------
// У каждой строки корзины свой state — количество (тема 05, п. 2).
function CartRow({ product }: { product: Product }) {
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
// aria-label — свои имена кнопок для скринридера: «+1» в списке трижды
// (Блок 1.1, 05, п. 2).
// Проблема: key — номер элемента в массиве (index).
function CartIndexKeys() {
  const [items, setItems] = useState(products);
  return (
    <>
      <ul className="catalog">
        {items.map((product, index) => (
          <CartRow key={index} product={product} />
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
// Нажмите +1 у чайника (2 шт.), потом «Перевернуть список». Чайник уехал
// вниз, а «2 шт.» осталось наверху — теперь у лампы.
// Почему: в commit React сравнивает новый JSX с прошлым (тема 05, п. 3), а
// элементы списка сопоставляет по key. Было key 0 — чайник, стало key 0 —
// лампа. Для React это та же строка с новыми props: state строки
// остался на месте, поменялось только название.
// tsc и ESLint index в key не ловят — правило надо знать.
// Решение: key — id товара: он едет вместе с товаром.
function CartIdKeys() {
  const [items, setItems] = useState(products);
  return (
    <>
      <ul className="catalog">
        {items.map((product) => (
          <CartRow key={product.id} product={product} />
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
// Разбор:
//   (product, index)       — второй параметр колбэка map — номер элемента
//                            (Блок 1.4, 01, п. 1);
//   [...items].reverse()   — reverse меняет массив, поэтому сначала
//                            копия (тема 05, п. 6);
//   key={product.id}       — после переворота key 1 по-прежнему чайник, и
//                            его state едет вместе с ним.
// Откуда брать key:
//   id из данных         — да: у товара с сервера id есть всегда;
//   index                — только если список не меняет порядок, не
//                          фильтруется и в него не вставляют;
//   Math.random()        — нет: новый key в каждой отрисовке, React
//                          создаёт строки заново, и state теряется.
// key должен быть уникальным среди соседей в одном списке; в разных
// списках id могут повторяться.
// Для любопытных: key можно сменить нарочно, чтобы сбросить state, —
// тема 09.
// Запомнить: key — постоянный id из данных, а не index.

// ------------------------------------------------------------
// 8. Пустой список: сообщение вместо пустого <ul>
// ------------------------------------------------------------
// Проблема: в корзине ничего нет — map вернул пустой массив.
function CartListBroken({ items }: { items: Product[] }) {
  return (
    <ul className="catalog">
      {items.map((product) => (
        <li key={product.id}>{product.title}</li>
      ))}
    </ul>
  );
}
// <CartListBroken items={[]} /> рисует пустой <ul>: на странице пусто, и
// непонятно — корзина пуста или страница сломалась.
// Решение: тернарник (п. 2) — пустой массив отдельной веткой.
function CartList({ items }: { items: Product[] }) {
  return items.length === 0 ? (
    <p className="stock-note">Корзина пуста</p>
  ) : (
    <ul className="catalog">
      {items.map((product) => (
        <li key={product.id}>{product.title}</li>
      ))}
    </ul>
  );
}
// Разбор:
//   items.length === 0 ? … : …  — пусто → сообщение, иначе → список;
//   items: Product[]            — массив товаров в props (тема 03).
// Запомнить: у списка есть пустое состояние — покажите его словами.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function ListsAndKeysDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">07 · Условный рендеринг, списки и key</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 07_lists_and_keys.demo.tsx, здесь — живые примеры.
        Для п. 6 откройте консоль: F12 → Console.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. if и ранний return</h2>
        <div className="lesson__example">
          <StockCardBroken product={mug} />
          <StockCard product={mug} />
          <StockCard product={kettle} />
          <LastItemsNote product={kettle} />
          <LastItemsNote product={lamp} />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», дальше — «Решение»: кружка, чайник и
          LastItemsNote для чайника и лампы (у лампы — ничего).
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Тернарник в JSX</h2>
        <div className="lesson__example">
          <StockLine product={kettle} />
          <StockLine product={mug} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. &&: показать или ничего</h2>
        <div className="lesson__example">
          <BuyLine product={kettle} />
          <BuyLine product={mug} />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Ловушка: 0 слева от &&</h2>
        <div className="lesson__example">
          <CartBadgeBroken count={0} />
          <CartBadge count={0} />
          <CartBadge count={2} />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема» при count = 0, дальше — «Решение» при 0 и
          при 2.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Список: map</h2>
        <div className="lesson__example">
          <CatalogText />
          <Catalog />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. key — в map</h2>
        <div className="lesson__example">
          <CatalogBroken />
        </div>
        <div className="lesson__example">
          <CatalogWithItems />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение»: выглядят одинаково. Разница —
          в консоли: красное сообщение о key — от верхнего списка.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. key — id, а не index</h2>
        <div className="lesson__example">
          <CartIndexKeys />
        </div>
        <div className="lesson__example">
          <CartIdKeys />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема» (key = index), снизу — «Решение» (key = id). В
          обоих: +1 у чайника, потом «Перевернуть список».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">8. Пустой список</h2>
        <div className="lesson__example">
          <CartListBroken items={[]} />
          <CartList items={[]} />
          <CartList items={products} />
        </div>
        <p className="lesson__text">
          «Проблема» — пустой &lt;ul&gt;: на странице его не видно. Дальше —
          «Решение» с пустой и с полной корзиной.
        </p>
      </section>
    </article>
  );
}
