/*
  Блок 1.9 · Тема 5: где живёт состояние — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «09_state_structure.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 07 — код пункта здесь, результат на странице в
  рамке с тем же номером; примеры живые, нажимайте. Примеры, которые tsc
  не пропустит, лежат в typeChecks под @ts-expect-error.
*/
import { useState } from 'react';
import './05_state_basics.demo.css';
import './07_lists_and_keys.demo.css';

function typeChecks(checks: () => void): void {
  void checks;
}

// Данные примеров — товары из demo 07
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
// 1. Поднятие состояния: общий state — в общем родителе
// ------------------------------------------------------------
// Проблема: у каждой строки каталога кнопка «Подробнее» и свой state —
// открыто ли описание (у каждого компонента свой state, тема 05, п. 2).
// Нужно: открыто описание только одного товара.
function DetailsRowAlone({ product }: { product: Product }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <li>
      <p className="shop-row">
        {product.title}
        <button
          className="shop-button"
          type="button"
          aria-label={`${product.title}: подробнее`}
          onClick={() => setIsOpen(true)}
        >
          Подробнее
        </button>
      </p>
      {isOpen && <p className="stock-note">На складе: {product.stock} шт.</p>}
    </li>
  );
}

function DetailsAlone() {
  return (
    <ul className="catalog">
      {products.map((product) => (
        <DetailsRowAlone key={product.id} product={product} />
      ))}
    </ul>
  );
}
// Откройте чайник, потом лампу — открыты оба. Строка не знает, что
// открыто у соседей: state — память самого компонента, снаружи его не
// прочитать и не поменять.
// Решение: поднять state в общего родителя. Родитель помнит, какой товар
// открыт, а строкам передаёт в props: открыта ли она — и функцию «меня
// открыли».
interface DetailsRowProps {
  product: Product;
  isOpen: boolean;
  onOpen: () => void;
}

function DetailsRow({ product, isOpen, onOpen }: DetailsRowProps) {
  return (
    <li>
      <p className="shop-row">
        {product.title}
        <button
          className="shop-button"
          type="button"
          aria-label={`${product.title}: подробнее`}
          onClick={onOpen}
        >
          Подробнее
        </button>
      </p>
      {isOpen && <p className="stock-note">На складе: {product.stock} шт.</p>}
    </li>
  );
}

function Details() {
  const [openId, setOpenId] = useState<number | null>(null);
  return (
    <ul className="catalog">
      {products.map((product) => (
        <DetailsRow
          key={product.id}
          product={product}
          isOpen={product.id === openId}
          onOpen={() => setOpenId(product.id)}
        />
      ))}
    </ul>
  );
}
// Разбор:
//   useState<number | null>(null)   — id открытого товара; null — ничего
//                                     не открыто (тема 05, п. 8);
//   isOpen={product.id === openId}  — строка не хранит, открыта ли она:
//                                     это вычисляет родитель;
//   onOpen: () => void              — prop-функция: без аргументов,
//                                     ничего не возвращает (Блок 1.8, 05,
//                                     п. 4);
//   onOpen={() => setOpenId(…)}     — родитель передаёт стрелку, которая
//                                     меняет его state; строка вызывает её
//                                     по клику: onClick={onOpen}.
// Клик в строке → onOpen() → setOpenId в родителе → React рисует Details
// заново, и каждая строка получает новый isOpen. Данные идут вниз через
// props (тема 03, п. 5), события — вверх через функции в props.
// Имена: prop-функция — on + событие (onOpen), обработчик — handle +
// событие (тема 05, п. 1).
// Запомнить: двум компонентам нужен один state — храните его в общем
// родителе, детям передайте значение и функцию.

// ------------------------------------------------------------
// 2. Функция в props с аргументом: ребёнок сообщает, что случилось
// ------------------------------------------------------------
// Проблема: в корзине у строки кнопка «Убрать». Родитель пишет один
// обработчик handleRemove(id) — для всех строк. Но у строки тип
// onRemove: () => void: id она не передаёт, и tsc не пропустит.
typeChecks(() => {
  interface RemoveRowNoIdProps {
    product: Product;
    onRemove: () => void;
  }
  function RemoveRowNoId({ product, onRemove }: RemoveRowNoIdProps) {
    return (
      <li>
        {product.title}
        <button type="button" onClick={onRemove}>
          Убрать
        </button>
      </li>
    );
  }
  function handleRemove(id: number) {
    console.log('убрать', id);
  }
  const wrong = (
    // Type '(id: number) => void' is not assignable to type '() => void'.
    //   Target signature provides too few arguments. Expected 1 or more,
    //   but got 0.
    // @ts-expect-error — строка вызовет onRemove() без id
    <RemoveRowNoId product={kettle} onRemove={handleRemove} />
  );
  void wrong;
});
// Решение: в типе prop-функции — аргумент; строка передаёт свой id.
interface CartItemRowProps {
  product: Product;
  onRemove: (id: number) => void;
}

function CartItemRow({ product, onRemove }: CartItemRowProps) {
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

function CartItems() {
  const [items, setItems] = useState(products);
  function handleRemove(id: number) {
    setItems(items.filter((product) => product.id !== id));
  }
  return (
    <ul className="catalog">
      {items.map((product) => (
        <CartItemRow
          key={product.id}
          product={product}
          onRemove={handleRemove}
        />
      ))}
    </ul>
  );
}
// Разбор:
//   onRemove: (id: number) => void  — функция с числом-аргументом
//                                     (Блок 1.8, 05, п. 4);
//   onClick={() => onRemove(product.id)}
//                                   — аргумент — значит стрелка (тема 05,
//                                     п. 1): строка сама подставляет id;
//   onRemove={handleRemove}         — родитель передаёт функцию без
//                                     скобок, как в onClick.
// Теперь tsc сверяет обе стороны: строка обязана передать число, а
// родитель — дать функцию, которая его принимает.
// Запомнить: ребёнок сообщает данные наверх аргументом:
// onX: (значение: тип) => void и onClick={() => onX(значение)}.

// ------------------------------------------------------------
// 3. Вычислять, а не хранить: сумма из списка
// ------------------------------------------------------------
// Проблема: корзина хранит товары и отдельно — их сумму.
function CartTotalBroken() {
  const [items, setItems] = useState(products);
  const [total, setTotal] = useState(2850);
  function handleAddLamp() {
    setItems([...items, lamp]);
    setTotal(total + lamp.price);
  }
  function handleRemoveMugs() {
    setItems(items.filter((product) => product.id !== mug.id));
  }
  return (
    <p className="shop-row">
      Товаров: {items.length}, итого: {total} ₽
      <button className="shop-button" type="button" onClick={handleAddLamp}>
        + Лампа
      </button>
      <button className="shop-button" type="button" onClick={handleRemoveMugs}>
        Убрать кружки
      </button>
    </p>
  );
}
// Нажмите «Убрать кружки»: товаров 2, а итого — прежние 2850 ₽. Второй
// обработчик забыл поправить total. Два state об одном и том же надо
// менять вместе в каждом обработчике — пропустить одно место легко.
// Решение: сумму не хранить, а считать из items при каждой отрисовке.
function CartTotal() {
  const [items, setItems] = useState(products);
  const total = items.reduce((sum, product) => sum + product.price, 0);
  function handleAddLamp() {
    setItems([...items, lamp]);
  }
  function handleRemoveMugs() {
    setItems(items.filter((product) => product.id !== mug.id));
  }
  return (
    <p className="shop-row">
      Товаров: {items.length}, итого: {total} ₽
      <button className="shop-button" type="button" onClick={handleAddLamp}>
        + Лампа
      </button>
      <button className="shop-button" type="button" onClick={handleRemoveMugs}>
        Убрать кружки
      </button>
    </p>
  );
}
// Разбор:
//   const total = items.reduce(…, 0)
//       — обычная переменная в теле компонента: после любого setItems
//         React вызывает CartTotal заново, и сумма считается из новых
//         items (reduce с начальным значением — Блок 1.4, 01, п. 3);
//   items.length
//       — то же самое: длину никто не хранит отдельно.
// Считать при каждой отрисовке — дёшево: сложить три цены быстрее, чем
// React обновит DOM. Для тяжёлых вычислений есть useMemo — Блок 1.10.
// Запомнить: значение можно вычислить из state или props — не храните
// его в state, считайте в теле компонента.

// ------------------------------------------------------------
// 4. Props не копируют в state
// ------------------------------------------------------------
// Проблема: ценник положил цену из props в свой state.
function PriceTagStale({ price }: { price: number }) {
  const [shownPrice] = useState(price);
  return <p className="shop-row">Цена: {shownPrice} ₽</p>;
}

function DiscountStale() {
  const [price, setPrice] = useState(1500);
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setPrice(price - 100)}
      >
        Скидка 100 ₽
      </button>
      <PriceTagStale price={price} />
    </>
  );
}
// Нажмите «Скидка 100 ₽»: родитель передал 1400, а ценник показывает
// 1500. useState берёт начальное значение только в первой отрисовке
// (тема 05, п. 2): новая цена пришла в props, а state остался старым.
// Решение: брать значение прямо из props.
function PriceTag({ price }: { price: number }) {
  return <p className="shop-row">Цена: {price} ₽</p>;
}

function Discount() {
  const [price, setPrice] = useState(1500);
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setPrice(price - 100)}
      >
        Скидка 100 ₽
      </button>
      <PriceTag price={price} />
    </>
  );
}
// Разбор:
//   {price}  — props в каждой отрисовке новые: родитель поменял цену —
//              ценник её покажет.
// Нужно значение из prop — вычислите его (п. 3): const sale = price - 100.
// Если prop и правда только начальное значение, назовите его так —
// initialPrice: тогда никто не ждёт, что компонент за ним следит.
// Запомнить: prop не копируют в state — его читают из props.

// ------------------------------------------------------------
// 5. Выбранный элемент: id, а не копия объекта
// ------------------------------------------------------------
// Проблема: корзина помнит выбранный товар — сам объект — в отдельном
// state.
function SelectedBroken() {
  const [items, setItems] = useState(products);
  const [selected, setSelected] = useState(kettle);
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
              onClick={() => setSelected(product)}
            >
              Выбрать
            </button>
          </li>
        ))}
      </ul>
      <p className="shop-row">
        Выбран: {selected.title}
        <button
          className="shop-button"
          type="button"
          onClick={() =>
            setItems(items.filter((product) => product.id !== lamp.id))
          }
        >
          Убрать лампу
        </button>
      </p>
    </>
  );
}
// Выберите лампу и нажмите «Убрать лампу»: в списке лампы нет, а
// «Выбран: Лампа» осталось. Лампа лежит в двух state — в items и в
// selected, — а убрали её только из одного.
// Решение: хранить id выбранного, а сам товар находить в items.
function Selected() {
  const [items, setItems] = useState(products);
  const [selectedId, setSelectedId] = useState(kettle.id);
  const selected = items.find((product) => product.id === selectedId);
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
          onClick={() =>
            setItems(items.filter((product) => product.id !== lamp.id))
          }
        >
          Убрать лампу
        </button>
      </p>
    </>
  );
}
// Разбор:
//   useState(kettle.id)     — в state только число;
//   items.find(…)           — товар ищется в items при каждой отрисовке
//                             (Блок 1.4, 01, п. 4): убрали из items — не
//                             найдётся;
//   selected                — тип Product | undefined: find может не
//                             найти, и tsc требует проверки;
//   selected === undefined ? … : …
//                           — во второй ветке tsc знает: selected —
//                             Product (как title === undefined в
//                             Блоке 1.8, 05, п. 2).
// Запомнить: в state — id выбранного; сам объект — find по id из списка.

// ------------------------------------------------------------
// 6. State привязан к месту; сброс — через key
// ------------------------------------------------------------
// Проблема: под кнопками товаров — количество выбранного товара.
function QuantityPicker({ product }: { product: Product }) {
  const [count, setCount] = useState(1);
  return (
    <p className="shop-row">
      {product.title}: {count} шт.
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

function PickerBroken() {
  const [selectedId, setSelectedId] = useState(kettle.id);
  const selected = products.find((product) => product.id === selectedId);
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
      {selected !== undefined && <QuantityPicker product={selected} />}
    </>
  );
}
// Нажмите +1 (Чайник: 2 шт.), потом «Лампа»: «Лампа: 2 шт.» — количество
// чайника перешло к лампе.
// Почему: React хранит state по месту компонента на странице. До клика и
// после на этом месте — QuantityPicker. Для React это тот же компонент с
// новыми props, и state остаётся — как у строки с key = index в demo 07
// (п. 7).
// Решение: дать компоненту key — id товара. Новый key для React —
// другой компонент: старый он убирает вместе со state, новый создаёт с
// useState(1).
function Picker() {
  const [selectedId, setSelectedId] = useState(kettle.id);
  const selected = products.find((product) => product.id === selectedId);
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
        <QuantityPicker key={selected.id} product={selected} />
      )}
    </>
  );
}
// Разбор:
//   key={selected.id}            — key работает не только в списках:
//                                  сменился — React создаёт компонент
//                                  заново;
//   selected !== undefined && …  — find может не найти (п. 5); слева от
//                                  && — true/false (demo 07, п. 4).
// Место — это позиция в разметке, а не строка кода. У веток тернарника
// оно одно: в {isWholesale ? <QuantityPicker … /> : <QuantityPicker … />}
// state переживёт переключение. Разный key у веток — сбросит.
// Запомнить: тот же компонент на том же месте хранит state; сбросить —
// дать новый key.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function StateStructureDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">09 · Где живёт состояние</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 09_state_structure.demo.tsx, здесь — живые
        примеры. Сверху — «Проблема», снизу — «Решение».
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Поднятие состояния</h2>
        <div className="lesson__example">
          <DetailsAlone />
        </div>
        <div className="lesson__example">
          <Details />
        </div>
        <p className="lesson__text">
          В обоих: «Подробнее» у чайника, потом у лампы.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Функция в props с аргументом</h2>
        <div className="lesson__example">
          <CartItems />
        </div>
        <p className="lesson__text">
          «Проблема» не компилируется — она в файле, в typeChecks.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Вычислять, а не хранить</h2>
        <div className="lesson__example">
          <CartTotalBroken />
        </div>
        <div className="lesson__example">
          <CartTotal />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Props не копируют в state</h2>
        <div className="lesson__example">
          <DiscountStale />
        </div>
        <div className="lesson__example">
          <Discount />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. id, а не копия объекта</h2>
        <div className="lesson__example">
          <SelectedBroken />
        </div>
        <div className="lesson__example">
          <Selected />
        </div>
        <p className="lesson__text">
          В обоих: «Выбрать» у лампы, потом «Убрать лампу».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. Сброс state через key</h2>
        <div className="lesson__example">
          <PickerBroken />
        </div>
        <div className="lesson__example">
          <Picker />
        </div>
        <p className="lesson__text">В обоих: +1, потом «Лампа».</p>
      </section>
    </article>
  );
}
