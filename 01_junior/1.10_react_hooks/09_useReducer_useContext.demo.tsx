/*
  Блок 1.10 · Тема 5: useReducer и useContext — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev → в
                  списке слева «09_useReducer_useContext.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 01 — код пункта здесь, результат на странице в
  рамке с тем же номером. Оба хука — базово: useReducer — когда state
  меняется многими способами, useContext — когда данные нужны глубоко
  внизу дерева.
  Правила хуков (demo 07) для них те же.
*/
import { createContext, useContext, useReducer, useState } from 'react';
import './01_useEffect.demo.css';

// Данные примеров — товары, как в demo 07
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
const products = [toaster, blanket, candle];

// ------------------------------------------------------------
// 1. useReducer: все изменения state — в одной функции
// ------------------------------------------------------------
// Изменение state — что делаем с корзиной и что получаем: было «Тостер»,
// добавили Свечу — стало «Тостер, Свеча». У корзины три таких изменения:
// добавить, убрать, очистить.
// Разметка корзины — общая для «Проблемы» и «Решения». Что делать по
// клику, решает родитель: функции приходят в props (Блок 1.9, 09, п. 2).
interface CartViewProps {
  items: Product[];
  onAdd: (product: Product) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
}

function CartView({ items, onAdd, onRemove, onClear }: CartViewProps) {
  const titles =
    items.length === 0 ? 'пусто' : items.map((item) => item.title).join(', ');
  return (
    <>
      <p className="shop-row">Корзина: {titles}</p>
      <p className="shop-row">
        <button
          className="shop-button"
          type="button"
          onClick={() => onAdd(toaster)}
        >
          + Тостер
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => onAdd(candle)}
        >
          + Свеча
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => onRemove(candle.id)}
        >
          − Свеча
        </button>
        <button className="shop-button" type="button" onClick={onClear}>
          Очистить
        </button>
      </p>
    </>
  );
}

// Проблема: корзина на useState. Правило корзины — «товар в ней один
// раз». Каждый обработчик меняет state сам, и правило приходится
// помнить в каждом:
function CartBroken() {
  const [items, setItems] = useState([toaster]);
  function handleAdd(product: Product) {
    if (items.some((item) => item.id === product.id)) return; // уже есть
    setItems([...items, product]);
  }
  function handleRemove(id: number) {
    setItems(items.filter((item) => item.id !== id));
  }
  function handleClear() {
    setItems([]);
  }
  // Блок «С этим покупают» дописали позже — и добавление написали заново,
  // без проверки:
  function handleAddRecommended() {
    setItems([...items, candle]);
  }
  return (
    <div className="lesson__example">
      <CartView
        items={items}
        onAdd={handleAdd}
        onRemove={handleRemove}
        onClear={handleClear}
      />
      <p className="shop-row">
        С этим покупают:
        <button
          className="shop-button"
          type="button"
          onClick={handleAddRecommended}
        >
          Свеча к тостеру
        </button>
      </p>
    </div>
  );
}
// Нажмите «+ Свеча», затем «Свеча к тостеру» — по шагам:
//   «+ Свеча»            Корзина: Тостер, Свеча
//   «+ Свеча» ещё раз    Корзина: Тостер, Свеча          ← проверка есть
//   «Свеча к тостеру»    Корзина: Тостер, Свеча, Свеча   ← здесь её нет
// Чтобы понять, как может меняться корзина, надо прочитать все
// обработчики — а они разбросаны по компоненту и JSX. Одно и то же
// действие «добавить» написано дважды, и копии разошлись.
// Решение: все изменения корзины — в одной функции, reducer. Компонент
// только сообщает, что случилось: dispatch({ type: 'add', product }).
type CartAction =
  | { type: 'add'; product: Product }
  | { type: 'remove'; id: number }
  | { type: 'clear' };

function cartReducer(items: Product[], action: CartAction): Product[] {
  switch (action.type) {
    case 'add':
      if (items.some((item) => item.id === action.product.id)) {
        return items; // товар уже в корзине — state не меняется
      }
      return [...items, action.product];
    case 'remove':
      return items.filter((item) => item.id !== action.id);
    case 'clear':
      return [];
  }
}

function Cart() {
  const [items, dispatch] = useReducer(cartReducer, [toaster]);
  return (
    <div className="lesson__example">
      <CartView
        items={items}
        onAdd={(product) => dispatch({ type: 'add', product })}
        onRemove={(id) => dispatch({ type: 'remove', id })}
        onClear={() => dispatch({ type: 'clear' })}
      />
      <p className="shop-row">
        С этим покупают:
        <button
          className="shop-button"
          type="button"
          onClick={() => dispatch({ type: 'add', product: candle })}
        >
          Свеча к тостеру
        </button>
      </p>
    </div>
  );
}
// Те же клики — по шагам:
//   «+ Свеча»            Корзина: Тостер, Свеча
//   «Свеча к тостеру»    Корзина: Тостер, Свеча   ← правило в одном месте
//   «− Свеча»            Корзина: Тостер
//   «Очистить»           Корзина: пусто
// Разбор:
//   type CartAction = | { type: 'add'; … } | …
//       — действие: что случилось. Поле type отличает варианты — это
//         размеченное объединение, как Shape с полем kind (Блок 1.8, 03,
//         п. 4). В case 'add' tsc знает, что есть action.product, в
//         case 'remove' — action.id;
//   function cartReducer(items, action): Product[]
//       — reducer: (текущий state, действие) → следующий state. Обычная
//         функция вне компонента: все изменения корзины — здесь;
//   switch (action.type) { case … }
//       — по case на действие; каждый сразу возвращает state. Все три
//         варианта CartAction обработаны, поэтому default не нужен: tsc
//         видит, что других нет;
//   return items
//       — товар уже есть: тот же массив. React сравнивает старый и новый
//         state через Object.is (как === в Блоке 1.9, 05, п. 5) и
//         пропускает перерисовку;
//   [...items, …], filter(…), []
//       — новый массив, как в Блоке 1.9 (05, п. 6). items.push(…) и
//         return items — нельзя: массив тот же, и на странице ничего не
//         поменяется;
//   useReducer(cartReducer, [toaster])
//       — как useState: начальный state — вторым аргументом; возвращает
//         [state, dispatch];
//   onAdd={(product) => dispatch({ type: 'add', product })}
//       — функция в props, как handleAdd в «Проблеме», только записана
//         стрелкой прямо здесь. product — её параметр: значение передаёт
//         CartView, когда по клику вызывает onAdd(toaster) (Блок 1.9, 09,
//         п. 2). Тип Product tsc берёт из CartViewProps — как item в
//         items.map((item) => …). { type: 'add', product } — короткая
//         запись { type: 'add', product: product } (Блок 1.4, 03). id в
//         onRemove — так же: CartView вызывает onRemove(candle.id);
//   dispatch({ type: 'add', product })
//       — React вызывает cartReducer(items, это действие) и рисует заново
//         с тем, что он вернул. Сразу после dispatch в том же обработчике
//         items — ещё старый: снимок, как после setX (Блок 1.9, 05, п. 4).
// Reducer должен быть чистым, как компонент (Блок 1.9, 01, п. 5): только
// вычислить новый state. В разработке StrictMode вызывает его дважды
// (react.dev → useReducer) — console.log или запрос в нём сработают два
// раза.
// useState или useReducer: одно-два простых изменения — useState; много
// изменений или одно действие из разных мест — useReducer.
// Для любопытных: идея — из архитектуры Flux (Facebook, 2014): данные
// идут в одну сторону — действие → dispatcher → store → интерфейс.
// Redux упростил её: один store, а меняет его чистый reducer. useReducer
// — те же reducer и dispatch, только для state одного компонента и без
// библиотеки. Сами библиотеки (Redux Toolkit, Zustand) — Блок 2.4.
// Запомнить: useReducer — все изменения state в одной функции
// (state, действие) → новый state; компонент только вызывает
// dispatch({ type: … }).

// ------------------------------------------------------------
// 2. useContext: данные вглубь без передачи через каждый уровень
// ------------------------------------------------------------
// Проблема: скидка по карте магазина нужна только цене. Но цена —
// внутри строки, строка — внутри каталога, и discount передают через
// каждый уровень:
function PriceDrilled({
  product,
  discount,
}: {
  product: Product;
  discount: number;
}) {
  return <>{product.price - (product.price * discount) / 100} ₽</>;
}

function RowDrilled({
  product,
  discount,
}: {
  product: Product;
  discount: number;
}) {
  return (
    <li className="shop-row">
      {product.title} — <PriceDrilled product={product} discount={discount} />
    </li>
  );
}

function CatalogDrilled({ discount }: { discount: number }) {
  return (
    <ul>
      {products.map((product) => (
        <RowDrilled key={product.id} product={product} discount={discount} />
      ))}
    </ul>
  );
}

function ShopDrilled() {
  const [discount, setDiscount] = useState(0);
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setDiscount(discount === 0 ? 10 : 0)}
      >
        Карта магазина: {discount === 0 ? 'нет' : '−10%'}
      </button>
      <CatalogDrilled discount={discount} />
    </>
  );
}
// На странице это работает. Но CatalogDrilled и RowDrilled discount не
// нужен — они берут его, только чтобы передать дальше (prop drilling).
// Цена появится ещё и в корзине — discount потянется туда через все её
// уровни, и каждый из них придётся править.
// Решение: контекст. Значение кладут сверху один раз, а читает его тот,
// кому оно нужно, — на любой глубине.
const DiscountContext = createContext(0);

function Price({ product }: { product: Product }) {
  const discount = useContext(DiscountContext);
  return <>{product.price - (product.price * discount) / 100} ₽</>;
}

function Row({ product }: { product: Product }) {
  return (
    <li className="shop-row">
      {product.title} — <Price product={product} />
    </li>
  );
}

function Catalog() {
  return (
    <ul>
      {products.map((product) => (
        <Row key={product.id} product={product} />
      ))}
    </ul>
  );
}

function Shop() {
  const [discount, setDiscount] = useState(0);
  return (
    <DiscountContext value={discount}>
      <button
        className="shop-button"
        type="button"
        onClick={() => setDiscount(discount === 0 ? 10 : 0)}
      >
        Карта магазина: {discount === 0 ? 'нет' : '−10%'}
      </button>
      <Catalog />
    </DiscountContext>
  );
}
// Нажмите «Карта магазина» — по шагам:
//   на старте             Тостер — 2000 ₽, Плед — 1200 ₽, Свеча — 300 ₽
//   «Карта магазина»      Тостер — 1800 ₽, Плед — 1080 ₽, Свеча — 270 ₽
//   цена вне <Shop>       2000 ₽ — и до клика, и после
// Разбор:
//   createContext(0)
//       — контекст: канал для одного значения. Создают один раз, вне
//         компонентов. 0 — значение по умолчанию: его получит тот, над
//         кем провайдера нет (цена вне <Shop> на странице);
//   <DiscountContext value={discount}> … </DiscountContext>
//       — провайдер: всем компонентам внутри, на любой глубине,
//         useContext(DiscountContext) вернёт discount. Так пишут с
//         React 19; в старом коде то же самое — <DiscountContext.Provider
//         value={discount}> (react.dev → createContext);
//   useContext(DiscountContext)
//       — хук: значение ближайшего провайдера выше по дереву. Провайдер в
//         том же компоненте, где вызван useContext, не считается — только
//         выше. Правила хуков — те же (demo 07);
//   setDiscount(…)
//       — value провайдера поменялось: React перерисует все компоненты,
//         которые читают этот контекст (react.dev → useContext). Row и
//         Catalog discount больше не принимают.
// Контекст или props: контекст — для данных, которые нужны многим
// компонентам на разных уровнях: скидка, тема, вошедший пользователь. На
// один-два уровня — обычные props: по ним видно, откуда пришли данные.
// Для любопытных: state из useReducer тоже кладут в провайдер — тогда
// dispatch доступен всей странице (react.dev → Scaling Up with Reducer
// and Context). Несколько контекстов сразу и use(Context) — Блок 2.2.
// Запомнить: данные для многих уровней — createContext(по умолчанию),
// сверху <Ctx value={…}>, внизу useContext(Ctx).

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function ReducerContextDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">09 · useReducer и useContext</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 09_useReducer_useContext.demo.tsx, здесь — живые
        примеры: нажимайте кнопки и сверяйте с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          1. useReducer: изменения state в одном месте
        </h2>
        <CartBroken />
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой нажмите «+ Свеча»,
          затем «Свеча к тостеру».
        </p>
        <Cart />
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. useContext: данные вглубь</h2>
        <div className="lesson__example">
          <ShopDrilled />
        </div>
        <div className="lesson__example">
          <Shop />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение»: на странице они работают
          одинаково, разница — в коде. Ниже — цена Тостера вне магазина:
          провайдера над ней нет.
        </p>
        <div className="lesson__example">
          <p className="shop-row">
            Тостер вне магазина: <Price product={toaster} />
          </p>
        </div>
      </section>
    </article>
  );
}
