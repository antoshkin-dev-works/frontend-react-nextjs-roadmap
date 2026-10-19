# Ассессмент Блока 1.9 — лист ответов

Отвечай своими словами, в строке «Ответ:» под вопросом. Demo, карточки и чат
не открывай. Не знаешь — так и пиши: «не знаю». Это честный 0 и подсказка,
что повторить. Код здесь tsc не проверяет и не запускает, так задумано. Все
примеры — в режиме разработки (`npm run dev`, StrictMode включён, как в
просмотрщике блока).

Формат — микровопросы (см. `assessments/README.md`): вопрос спрашивает одно,
ответ — 1–2 строки или одна строка кода.

Счёт: 1 — верно, 0 — неверно. Вопросы 1–3 остались из первой версии
ассессмента (2026-10-13). Их менти писал сам, поэтому они засчитываются по
прежней шкале: 1 — суть и «почему» верны, 0.5 — верна половина, 0 — неверно.
Вопрос 11 (сложнее) в гейт не входит. Порог — ≥80%.

Данные в вопросах — товары, как в demo 07–09:

```tsx
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
```

## Тема 1 — JSX, компоненты, чистота, стили

**1.**

```tsx
const viewed: string[] = [];

function RecentlyViewed({ title }: { title: string }) {
  viewed.push(title);
  return <p>Вы смотрели: {viewed.join(', ')}</p>;
}

// на странице: <RecentlyViewed title="Тостер" />
```

Ожидали «Вы смотрели: Тостер». Что будет на странице и почему? Что
изменится, если открыть другой файл блока и вернуться? Как исправить?

Ответ:
На странице будет «Вы смотрели: Тостер, Тостер» (или больше дублей), потому что viewed.push(title) вызывается при каждом рендере, а модульная переменная не сбрасывается и мутируется прямо в теле компонента, что нарушает чистоту рендера. Если открыть другой файл блока и вернуться но мы увидим еще больше дублей. исправить можно так: исправил в коде функции.

Исправление менти вписал в код вопроса. Ментор перенёс его сюда без
изменений, а в вопросе вернул исходный код:

```tsx
function RecentlyViewed({ title }: { title: string }) {
  const items = [...viewed, title];
  return <p>Вы смотрели: {viewed.join(', ')}</p>;
}
```

**2.**

```tsx
function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;
  return (
    <article className="product-card {soldOut ? 'product-card--sold-out' : ''}">
      <h3>{product.title}</h3>
    </article>
  );
}
```

Товару без остатка нужен модификатор `product-card--sold-out`. Что окажется
в атрибуте `class` у пледа и почему? Перепиши `className`. Почему
модификатор пишут рядом с `product-card`, а не вместо него?

Ответ: Потому что className задан обычной строкой в двойных кавычках, а не в фигурных скобках — JSX в этом случае не интерполирует выражение, а воспринимает {...} как текст. Модификатор product-card--sold-out не добавится, и товар без остатка визуально не будет отличаться.
Пишут рядом потом, что product-card — это базовый класс с основной стилизацией (размеры, отступы, layout), а product-card--sold-out — модификатор по БЭМ, который лишь дополняет/переопределяет отдельные свойства (например, приглушает цвет, добавляет зачёркивание). Если оставить только модификатор, элемент потеряет базовые стили и сломается; поэтому пишут оба класса: class="product-card product-card--sold-out".
<!-- <article
  className={`product-card${soldOut ? ' product-card--sold-out' : ''}`}
> -->

## Тема 2 — props

**3.**

```tsx
interface BadgeProps {
  label: string;
  count: number;
}

function Badge({ label, count }: BadgeProps) {
  return (
    <p>
      {label}: {count}
    </p>
  );
}

<Badge label="Корзина" />; // ?
<Badge label="Корзина" count="3" />; // ?
<Badge label="Корзина" cuont={3} />; // ?
```

Что скажет tsc про каждый тег? Что нарисовал бы третий тег в JS без типов и
почему такая ошибка там опасна?

Ответ: 1. <Badge label="Корзина" /> — ошибка: проп count обязательный и отсутствует; 2. count="3" — ошибка: строка не присваивается к number; 3. cuont={3} — ошибка: свойства cuont нет в BadgeProps, а count отсутствует. В JS без типов третий тег нарисует «Корзина: undefined», потому что опечатка в имени пропа молча даёт undefined, и это опасно — баг не падает и легко уходит в продакшен незамеченным.

**4.**

```tsx
function Panel({ title }: { title: string }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
    </section>
  );
}

// на странице:
// <Panel title="Тостер">
//   <p>2000 ₽</p>
// </Panel>
```

tsc ругается на `<Panel>`, а цена на странице не появляется. Что дописать в
`Panel`, чтобы `<p>2000 ₽</p>` рисовался под заголовком? Две строки: в тип и
в JSX.

Ответ:

В Panel нужно дописать: 

function Panel({ title, price }: { title: string, price: number }) {
  return (
    <!-- <section className="panel">
      <h3>{title}</h3>
      <p>{price} ₽</p>
    </section>
  );
} -->

## Тема 3 — useState и события

**5.**

```tsx
function DeliveryForm() {
  const [form, setForm] = useState({ city: '', phone: '' });
  function handleCityChange(e: ChangeEvent<HTMLInputElement>) {
    // ← одна строка
    setForm(e.target.value);
  }
  return (
    <label>
      Город: {form.city}
      <input type="text" onChange={handleCityChange} />
    </label>
  );
}
```

Допиши одну строку: в state — новый город из поля, а телефон остаётся
прежним.

Ответ: Нужно дописать setForm(e.target.value), положить в сеттер значение из поля ввода пользователем.

**6.**

```tsx
function CompareButton() {
  const [comparedId, setComparedId] = useState(null);
  return (
    <button type="button" onClick={() => setComparedId(toaster.id)}>
      Сравнение: {comparedId ?? 'нет'}
    </button>
  );
}
```

tsc ругается на `setComparedId(toaster.id)`. Почему? Одной фразой.

Ответ: tsc ругается потому, что useState(null) вывел тип состояния как null, и присвоить ему number (toaster.id) нельзя.

## Тема 4 — условный рендеринг, списки и key

**7.**

```tsx
function ProductRow({ product }: { product: Product }) {
  return <li key={product.id}>{product.title}</li>;
}

function ProductList() {
  return (
    <ul>
      {[toaster, blanket, candle].map((product) => (
        <ProductRow product={product} />
      ))}
    </ul>
  );
}
```

В консоли: `Each child in a list should have a unique "key" prop`. Но key же
есть. Почему React всё равно предупреждает? Одной фразой.

Ответ: key стоит внутри ProductRow на <li>, а React требует его на элементе <ProductRow> в map — то есть <ProductRow key={product.id} product={product} />, потому что ключ нужен именно элементу массива, а не тому, что компонент возвращает внутри.

**8.**

```tsx
function CartList({ items }: { items: Product[] }) {
  // ← одна строка
  if (items.length === 0) return 'Корзина пуста';

  return (
    <ul>
      {items.map((product) => (
        <li key={product.id}>{product.title}</li>
      ))}
    </ul>
  );
}

// на странице: <CartList items={[]} /> — пусто
```

Допиши одну строку: при пустой корзине — текст «Корзина пуста» вместо
пустого списка.

Ответ: Нужно дописать проверку перед возвратом из функции, что если корзина пуста, то показать нужно строку «Корзина пуста».

## Тема 5 — где живёт состояние

**9.**

```tsx
function Cart() {
  const [items, setItems] = useState([toaster, candle]);
  // const [total, setTotal] = useState(2300);
  const total = items.reduce((acc, num) => acc + num, 0);
  function handleAddBlanket() {
    setItems([...items, blanket]);
  }
  function handleRemoveCandle() {
    setItems(items.filter((product) => product.id !== candle.id));
  }
  return (
    <p>
      Товаров: {items.length}, итого: {total} ₽
      <button type="button" onClick={handleAddBlanket}>
        + Плед
      </button>
      <button type="button" onClick={handleRemoveCandle}>
        Убрать свечу
      </button>
    </p>
  );
}
```

Нажали «Убрать свечу»: товаров 1, а итого — прежние 2300 ₽. Какой одной
строкой задать `total`, чтобы такая ошибка стала невозможной?

Ответ: Нужно перестать дублироварь состояние, и вычислять значение из items.

**10.**

```tsx
interface CartLineProps {
  product: Product;
  onRemove: (id: number) => void;
}

function CartLine({ product, onRemove }: CartLineProps) {
  return (
    <li>
      {product.title}
      <button type="button" onClick={onRemove}>
        Убрать
      </button>
    </li>
  );
}
```

tsc ругается на `onClick={onRemove}`. Исправь эту строку.

Ответ: tsc ругается на `onClick={onRemove}` потому что в интерфуйсе в onRemove мы передаем id, но при клике в обработчике не передаем аргументом id. Для этого нужно  в обработчике передать срелку которая вернет onRemove(product.id).
<!-- <button type="button" onClick={() => onRemove(product.id)}>
  Убрать
</button> -->

## Сложнее (в гейт не входит)

**11.**

```tsx
function CartRow({ product }: { product: Product }) {
  const [count, setCount] = useState(1);
  return (
    <li>
      {product.title}: {count} шт.
      <button
        type="button"
        aria-label={`${product.title}: +1`}
        onClick={() => setCount((c) => c + 1)}
      >
        +1
      </button>
    </li>
  );
}

function CartRows() {
  const [items, setItems] = useState([toaster, blanket, candle]);
  return (
    <>
      <ul>
        {items.map((product) => (
          <CartRow key={Math.random()} product={product} />
        ))}
      </ul>
      <button type="button" onClick={() => setItems([...items].reverse())}>
        Перевернуть список
      </button>
    </>
  );
}
```

У тостера нажали «+1» — стало «2 шт.». Потом «Перевернуть список». Сколько
штук теперь у тостера и почему? 1–2 фразы.

Ответ: После переворота у тостера снова 1 шт., потому что key={Math.random()} меняется при каждом рендере — React считает все CartRow новыми элементами, размонтирует их вместе с состоянием count и монтирует заново с начальным 1.

## Итог Части 1 (проверено 2026-10-14)

Балл ставится по первому ответу. Код ответов 4, 5, 8 и 9 проверен tsc, пример
вопроса 11 — в браузере.

| №   | Балл | Комментарий                                                                                                                  |
| --- | ---- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | 0.5  | Прежняя шкала. Страница и причина верны. Исправление не работает: рисуется `viewed`, а `items` не используется, на странице «Вы смотрели: » |
| 2   | 1    | Прежняя шкала                                                                                                                |
| 3   | 0.5  | Прежняя шкала. Ошибки tsc верны. В JS будет «Корзина: »: `undefined` в JSX не рисуется                                        |
| 4   | 0    | Вместо `children` добавлен новый prop `price`. `<p>2000 ₽</p>` между тегами по-прежнему не рисуется, у tsc две ошибки. Нужно `children: ReactNode` в типе и `{children}` в JSX (demo 03, п. 7) |
| 5   | 0    | `setForm(e.target.value)` кладёт в state строку вместо объекта, телефон теряется, tsc: TS2345. Нужно `setForm({ ...form, city: e.target.value })` (demo 05, п. 5) |
| 6   | 1    | —                                                                                                                            |
| 7   | 1    | —                                                                                                                            |
| 8   | 1    | Возврат строки работает. В demo — `<p>Корзина пуста</p>`: сообщение в элементе удобнее стилизовать                           |
| 9   | 0    | Идея верна (считать из `items`, второй state убран), но строка не работает: `acc + num` складывает число с объектом товара, tsc: TS2365, в JS — `0[object Object][object Object]`. Нужно `acc + product.price` (demo 09, п. 3) |
| 10  | 1    | —                                                                                                                            |
| 11  | ✓    | Сложнее, в гейт не входит                                                                                                    |

Микровопросы: 6/10 (60%). Сводный итог — в конце файла, после Части 2.

## Часть 2 — практика: каталог и корзина

Код — в файле `01_junior/1.9_react_basics/shop-cart.tsx`, условия шагов —
в нём же. Запуск: `npm run dev` в папке блока → «shop-cart» в списке слева.

- Шаг решён, когда у него на странице ✓ и у tsc нет ошибок на строках шага.
- `any` не использовать.
- Проверки (`check`, `checkActions`) — условие задачи, не меняй их.
- Demo 01–09 открывать можно — как документацию (в Части 1 — нельзя). Чат —
  нельзя.
- Каждый шаг — отдельный коммит.

Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но нарушено
требование шага. Шагов 6, шаг 7 (сложнее) в гейт не входит.

Итог — по формуле из `ROADMAP.md` → Часть 0: микровопросы X/10 × 50% +
практика Y/6 × 50%, порог ≥80%. Ментор допишет его в конец файла после
проверки обеих частей.

## Итог Части 2 (проверено 2026-10-19)

Стенд — 9/9 ✓, `npm run typecheck` и `npm run lint` чистые. Балл — по
закоммиченной версии шага.

| Шаг | Балл | Комментарий                                                                                                   |
| --- | ---- | ------------------------------------------------------------------------------------------------------------- |
| 1   | 1    | —                                                                                                             |
| 2   | 0.5  | ✓, но требование шага «ценник — Price из шага 1» нарушено: ценник собран вручную `<span className="price-tag">`, а не `<Price price={product.price} />` |
| 3   | 1    | —                                                                                                             |
| 4   | 1    | Подсказка: в сигнатуре был массив вместо деструктуризации props (вопрос в чате). `reduce` по `product.price` с `0` — верно. Для пустой корзины проверяется `outcome > 0`, а не `products.length`: корзина с бесплатным товаром покажет «Корзина пуста» |
| 5   | 1    | —                                                                                                             |
| 6   | 1    | В state только id, товары корзины вычисляются, `length > 0 &&` без ловушки `length &&`                         |
| 7   | ✓    | Сложнее, в гейт не входит. Обработчик с типом `ChangeEvent<HTMLInputElement>`, найденные вычисляются           |

Практика: 5.5/6 (91.7%).

## Сводный итог

```
Микровопросы: 6/10 (60%)     × 50% = 30%
Практика:     5.5/6 (91.7%)  × 50% = 45.8%
Итог: 75.8%
Порог прохода: ≥80% — не пройден
```

Сложнее (вне гейта): вопрос 11 ✓, шаг 7 ✓.

Дальше — `REASSESSMENT_Block_1_9.md`: короткий переассессмент Части 1 по
трём пробелам — `children` (demo 03, п. 7), объект в state (demo 05, п. 5),
сумма через `reduce` по полю (demo 09, п. 3).

**Переассессмент (2026-10-19):** `REASSESSMENT_Block_1_9.md` — 5/5, итог
95.8%, порог пройден. Вместо `reduce` (его закрыл шаг 4 практики) — вопрос
на переиспользование компонента (промах шага 2).
