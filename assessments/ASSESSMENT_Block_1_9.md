# Ассессмент Блока 1.9 — лист ответов

Отвечай своими словами под каждым вопросом, в строке «Ответ:». В demo и
карточки не заглядывай. Код здесь не проверяется tsc и не запускается — так
и задумано. Все примеры — в режиме разработки (`npm run dev`, StrictMode
включён, как в просмотрщике блока).

Счёт: 1 — суть и «почему» верны; 0.5 — суть верна, «почему» неточно;
0 — неверно. Вопросы 15–16 (сложнее) в гейт не входят. Порог — ≥80%.

Где спрашивают «почему» — называй и последствие: что сломается и что увидит
пользователь.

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
  const items = [...viewed, title];
  return <p>Вы смотрели: {viewed.join(', ')}</p>;
}

// на странице: <RecentlyViewed title="Тостер" />
```

Ожидали «Вы смотрели: Тостер». Что будет на странице и почему? Что
изменится, если открыть другой файл блока и вернуться? Как исправить?

Ответ:
На странице будет «Вы смотрели: Тостер, Тостер» (или больше дублей), потому что viewed.push(title) вызывается при каждом рендере, а модульная переменная не сбрасывается и мутируется прямо в теле компонента, что нарушает чистоту рендера. Если открыть другой файл блока и вернуться но мы увидим еще больше дублей. исправить можно так: исправил в коде функции.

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
interface PriceProps {
  price: number;
  currency?: string;
}

function Price({ price: number, currency: string }) {
  return (
    <p className="price-tag">
      {number} {string}
    </p>
  );
}
```

Коллега хотел указать типы props. Что на самом деле значит `price: number`
в этой записи и что скажет tsc? Перепиши сигнатуру с `PriceProps` так, чтобы
`<Price price={350} />` рисовал «350 ₽». Что нарисовал бы этот тег без
значения по умолчанию?

Ответ:
Это деструктуризация с переименованием: проп price переименовывается в локальную переменную number, а currency — в string. То есть коллега перепутал аннотацию типа с переименованием, и внутри функции number и string — это просто значения пропсов, а не типы.

tsc скажет:

text
Binding element 'number' implicitly has an 'any' type.
Binding element 'string' implicitly has an 'any' type.
(при noImplicitAny), плюс PriceProps вообще не используется, а в JSX {number} {string} подставит значения — но пропсы останутся без типов.

Правильная сигнатура
tsx
function Price({ price, currency = '₽' }: PriceProps) {
  return (
    <p className="price-tag">
      {price} {currency}
    </p>
  );
}
Что нарисует <Price price={350} /> без значения по умолчанию text 350
— то есть число и пробел, а currency будет undefined (React отрисует пустоту), поэтому «350 ₽» не получится без currency = '₽'.



**5.**

```tsx
function SalePrice({ product }: { product: Product }) {
  product.price = product.price - 200;
  return <p className="price-tag">{product.price} ₽</p>;
}

// на странице: <SalePrice product={toaster} />
```

Ожидали 1800 ₽. Что на странице и почему именно это число? Как исправить?

Ответ: 
На странице будет 1800 ₽, но это случайный результат: SalePrice мутирует сам объект product, вычитая 200 при каждом рендере. React в StrictMode рендерит дважды, плюс любой ре-рендер родителя — и цена уходит всё ниже: 1800 → 1600 → 1400… То есть число зависит от количества рендеров и непредсказуемо.

Опасность ещё в том, что мутируется общий объект toaster: изменение утечёт в другие компоненты и в исходные данные, а React не увидит изменения по ссылке и может не перерисовать.

Как исправить
Считать новое значение локально, без мутации пропса:

tsx
function SalePrice({ product }: { product: Product }) {
  const salePrice = product.price - 200;
  return <p className="price-tag">{salePrice} ₽</p>;
}

## Тема 3 — useState и события

**6.**

```tsx
function addToCart(title: string) {
  console.log(`${title} в корзине`);
}

function AddButton() {
  return (
    <button type="button" onClick={addToCart('Плед')}>
      В корзину
    </button>
  );
}
```

Когда в консоли появится «Плед в корзине» и сколько раз? Что произойдёт по
клику? Что скажет tsc? Исправь.

Ответ: 
Когда появится «Плед в корзине» и сколько раз
Строка появится сразу при рендере AddButton — один раз за каждый рендер (в StrictMode — дважды). То есть при загрузке страницы, а не по клику.

Что произойдёт по клику
Ничего. onClick получит значение, возвращённое addToCart('Плед'), — а это undefined. React ожидает функцию-обработчик, а получает undefined, поэтому клик не вызовет ничего.

Что скажет tsc
text
Type 'void' is not assignable to type 'MouseEventHandler<HTMLButtonElement> | undefined'.
Функция вызывается сразу и возвращает void, а onClick ждёт обработчик.

Исправление
Обернуть в стрелочную функцию, чтобы вызов происходил по клику:

tsx
<button type="button" onClick={() => addToCart('Плед')}>
  В корзину
</button>

**7.**

```tsx
function Stars() {
  const [stars, setStars] = useState(0);
  function handleAddTwo() {
    setStars(stars + 1);
    setStars(stars + 1);
    console.log(stars);
  }
  return (
    <p>
      {stars} ★
      <button type="button" onClick={handleAddTwo}>
        +2
      </button>
    </p>
  );
}
```

Нажали «+2» один раз. Что на странице и что в консоли? Почему? Исправь,
чтобы прибавлялось 2.

Ответ: 

Что на странице и в консоли
На странице: 1 ★ (не 2).
В консоли: 0.

Почему stars — это значение из текущего рендера, оно не меняется в рамках одного вызова handleAddTwo. Оба вызова setStars(stars + 1) читают одно и то же stars === 0 и оба устанавливают 1, поэтому в итоге прибавляется 1, а не 2. console.log(stars) печатает старое значение 0, потому что состояние обновляется асинхронно, а stars — константа текущего рендера.

Как исправить
Использовать функциональную форму setState — она получает актуальное предыдущее значение:

tsx
function handleAddTwo() {
  setStars((prev) => prev + 1);
  setStars((prev) => prev + 1);
}
Тогда на странице станет 2 ★.

**8.**

```tsx
function Wishlist() {
  const [items, setItems] = useState(['Плед']);
  function handleAdd() {
    items.push('Свеча');
    setItems(items);
  }
  return (
    <p>
      Избранное: {items.join(', ')}
      <button type="button" onClick={handleAdd}>
        + Свеча
      </button>
    </p>
  );
}
```

Клик — на странице по-прежнему «Избранное: Плед». Почему React не нарисовал
компонент заново? Как правильно добавить «Свеча» и как потом её убрать?

Ответ:

Почему React не перерисовал
Потому что items.push('Свеча') мутирует тот же массив, а setItems(items) передаёт ту же самую ссылку. React сравнивает новое состояние со старым по Object.is — ссылка не изменилась, значит «ничего не поменялось», и ре-рендер не запускается. В итоге в массиве уже есть «Свеча», но на экране всё ещё «Плед» (и это расхождение опасно: данные и UI разошлись).

Как правильно добавить
Создать новый массив, не мутируя старый:

tsx
function handleAdd() {
  setItems((prev) => [...prev, 'Свеча']);
}
Как убрать «Свечу»
Тоже через новый массив — например, по индексу или по значению:

tsx
function handleRemove() {
  setItems((prev) => prev.filter((item) => item !== 'Свеча'));
}
Или по индексу (если важны дубликаты):

tsx
setItems((prev) => prev.filter((_, i) => i !== indexToRemove));
Главное правило: не мутировать состояние, всегда возвращать новую ссылку — [...prev, x], prev.filter(...), prev.map(...).

**9.**

```tsx
function Search() {
  const [query, setQuery] = useState('');
  function handleChange(e) {
    setQuery(e.target.value);
  }
  return (
    <label>
      Поиск: {query}
      <input type="search" onChange={handleChange} />
    </label>
  );
}
```

Что скажет tsc и почему? Почему со стрелкой прямо в JSX —
`onChange={(e) => setQuery(e.target.value)}` — ошибки нет? Какой тип нужен
у `e`?

Ответ: 

Что скажет tsc
text
Parameter 'e' implicitly has an 'any' type.
(при noImplicitAny). Потому что handleChange — отдельная функция без аннотации типа, и TypeScript не может вывести тип её параметра из того, что она передаётся в onChange: контекстная типизация работает только для функций, объявленных прямо в позиции пропа.

Почему со стрелкой в JSX ошибки нет
Когда функция написана inline — onChange={(e) => setQuery(e.target.value)} — TypeScript видит её в контексте пропа onChange и контекстно выводит тип e из типа ChangeEventHandler<HTMLInputElement>. Отдельная функция такой контекст теряет, поэтому её параметр становится неявным any.

Какой тип нужен у e
tsx
import { ChangeEvent } from 'react';

function handleChange(e: ChangeEvent<HTMLInputElement>) {
  setQuery(e.target.value);
}
Именно ChangeEvent<HTMLInputElement> — потому что обработчик вешается на <input>, и e.target должен быть типизирован как HTMLInputElement, чтобы у него было свойство value.

## Тема 4 — условный рендеринг, списки и key

**10.**

```tsx
function Favorites({ count }: { count: number }) {
  return (
    <p>
      Избранное
      {count && <span className="badge">{count}</span>}
    </p>
  );
}

// на странице: <Favorites count={0} />
```

Что на странице при `count = 0` и почему? Почему tsc и ESLint молчат?
Исправь.

Ответ:



Что на странице при `count = 0` и почему? Почему tsc и ESLint молчат?
Исправь.

Ответ:
Что на странице при count = 0
На странице будет просто «Избранное», без бейджа — но по неверной причине.

count && <span>…</span> при count = 0 возвращает сам 0, а не false. React умеет рендерить 0 как число: 0 — валидный узел, но 0 в JSX — это falsy-значение, и React отрисует 0 на экране. То есть на странице будет:

text
Избранное0
— лишний ноль рядом с текстом. Это классическая ловушка: && возвращает левый операнд, если он falsy, а 0 — это falsy-значение, которое React всё равно рендерит.

Почему tsc и ESLint молчат
tsc: тип выражения count && <span> — это 0 | JSX.Element, и 0 вполне валиден как ReactNode, так что ошибки типов нет.

ESLint (без правила react/jsx-no-leaked-render): синтаксически всё корректно, правило по умолчанию не ловит.

Как исправить
Явно привести условие к boolean:

tsx
{count > 0 && <span className="badge">{count}</span>}

**11.**

```tsx
function RatingRow({ product }: { product: Product }) {
  const [rating, setRating] = useState(0);
  return (
    <li>
      {product.title}: {rating} ★
      <button
        type="button"
        aria-label={`${product.title}: +★`}
        onClick={() => setRating((r) => r + 1)}
      >
        +★
      </button>
    </li>
  );
}

function Ratings() {
  const [items, setItems] = useState([toaster, blanket, candle]);
  return (
    <>
      <ul>
        {items.map((product, index) => (
          <RatingRow key={index} product={product} />
        ))}
      </ul>
      <button type="button" onClick={() => setItems(items.slice(1))}>
        Убрать первый
      </button>
    </>
  );
}
```

Тостеру поставили 1 ★, потом нажали «Убрать первый». Что покажет список и
почему? Какой `key` нужен и почему он это исправит?

Ответ:

Что покажет список и почему
После удаления тостера в списке останутся плед и свеча, но звёзды «переедут»: у пледа будет 1 ★ (звёзды, поставленные тостеру), а у свечи — 0.

Причина — key={index}. React сопоставляет элементы по ключу, а не по данным. Изначально:

index	product	key	state
0	toaster	0	rating = 1
1	blanket	1	rating = 0
2	candle	2	rating = 0
После items.slice(1) массив стал [blanket, candle], и индексы сдвинулись:

index	product	key	state (сохранён)
0	blanket	0	rating = 1
1	candle	1	rating = 0
React видит key=0 → переиспользует старый компонент (с rating = 1), просто подменяет ему проп product на плед. Состояние привязано к позиции, а не к товару. Поэтому рейтинг тостера «унаследовал» плед.

Какой key нужен
Стабильный уникальный идентификатор товара, а не индекс:

tsx
{items.map((product) => (
  <RatingRow key={product.id} product={product} />
))}
Почему это исправит
Теперь ключ связан с самим товаром. После удаления тостера React видит:

key="blanket" — компонент пледа (со своим rating = 0) остаётся на месте,

key="candle" — компонент свечи (тоже со своим состоянием),

key="toaster" — компонент исчез, его состояние (rating = 1) удаляется вместе с ним.

Состояние «переезжает» вместе с элементом, а не с его позицией, поэтому рейтинги больше не путаются. Индекс как ключ допустим только для статичных списков без вставок/удалений/сортировки; при любой перестановке это источник таких багов.

## Тема 5 — где живёт состояние

**12.**

```tsx
interface Delivery {
  id: number;
  title: string;
  note: string;
}

function DeliveryOption({ option }: { option: Delivery }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <li>
      {option.title}
      <button type="button" onClick={() => setIsOpen(true)}>
        Подробнее
      </button>
      {isOpen && <p>{option.note}</p>}
    </li>
  );
}

// список: {deliveries.map((d) => <DeliveryOption key={d.id} option={d} />)}
```

Нужно, чтобы описание было открыто только у одного способа доставки, а
сейчас открываются все, по которым кликнули. Почему пункт не может закрыть
соседа? Где должен жить state, что именно в нём хранить и какие props
получит `DeliveryOption` (имена и типы)?

Ответ:

Почему пункт не может закрыть соседа
Состояние isOpen живёт внутри каждого DeliveryOption и никак не связано с другими. Каждый пункт знает только про себя, поэтому клики по нескольким пунктам открывают их все сразу — «закрыть соседа» изнутри одного компонента невозможно, он не имеет доступа к состоянию брата.

Где должен жить state
В общем родителе — в компоненте, который рендерит список deliveries. Только он видит все пункты и может хранить «какой из них сейчас открыт».

Что именно хранить
Не булево на каждый пункт, а идентификатор открытого пункта (или null, если открытых нет):

tsx
const [openId, setOpenId] = useState<number | null>(null);
Так по определению открытым может быть только один: новое значение openId автоматически «закрывает» предыдущий.

Какие props получит DeliveryOption
tsx
interface DeliveryOptionProps {
  option: Delivery;
  isOpen: boolean;
  onToggle: (id: number) => void;
}
option: Delivery — данные пункта (как было);

isOpen: boolean — открыт ли именно этот пункт (родитель вычисляет openId === option.id);

onToggle: (id: number) => void — колбэк, который просит родителя переключить открытый пункт.

Как это выглядит целиком
tsx
function DeliveryOption({ option, isOpen, onToggle }: DeliveryOptionProps) {
  return (
    <li>
      {option.title}
      <button type="button" onClick={() => onToggle(option.id)}>
        Подробнее
      </button>
      {isOpen && <p>{option.note}</p>}
    </li>
  );
}

function DeliveryList({ deliveries }: { deliveries: Delivery[] }) {
  const [openId, setOpenId] = useState<number | null>(null);

  const handleToggle = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <ul>
      {deliveries.map((d) => (
        <DeliveryOption
          key={d.id}
          option={d}
          isOpen={openId === d.id}
          onToggle={handleToggle}
        />
      ))}
    </ul>
  );
}
Теперь DeliveryOption — «глупый» компонент без собственного состояния, а вся логика «открыт только один» сосредоточена в родителе. Клик по другому пункту перезаписывает openId, и предыдущий автоматически закрывается; повторный клик по открытому (prev === id ? null : id) закрывает его.

**13.**

```tsx
function CartBadge({ count }: { count: number }) {
  const [shown] = useState(count);
  return <span className="badge">{shown}</span>;
}

function CartHeader() {
  const [count, setCount] = useState(1);
  return (
    <p>
      Корзина <CartBadge count={count} />
      <button type="button" onClick={() => setCount(count + 1)}>
        + товар
      </button>
    </p>
  );
}
```

Нажали «+ товар»: родитель передал 2, а значок показывает 1. Почему?
Исправь `CartBadge`.

Ответ:
если значение нужно только для отображения (правильный здесь): убрать состояние вообще и рендерить проп напрямую:

tsx
function CartBadge({ count }: { count: number }) {
  return <span className="badge">{count}</span>;
}

**14.**

```tsx
function Review({ product }: { product: Product }) {
  const [stars, setStars] = useState(0);
  return (
    <p>
      {product.title}: {stars} ★
      <button type="button" onClick={() => setStars((s) => s + 1)}>
        +★
      </button>
    </p>
  );
}

function Reviews() {
  const [selectedId, setSelectedId] = useState(toaster.id);
  const products = [toaster, blanket];
  const selected = products.find((product) => product.id === selectedId);
  return (
    <>
      {products.map((product) => (
        <button
          key={product.id}
          type="button"
          onClick={() => setSelectedId(product.id)}
        >
          {product.title}
        </button>
      ))}
      {selected !== undefined && <Review product={selected} />}
    </>
  );
}
```

Тостеру поставили 3 ★ и переключились на «Плед» — у пледа тоже 3 ★. Почему
оценка перешла к другому товару? Исправь одной правкой.

Ответ:

Почему оценка перешла к другому товару
React переиспользует тот же экземпляр Review, потому что в дереве он один и стоит на одном и том же месте — меняется только проп product. Состояние stars привязано к позиции компонента, а не к товару, поэтому 3 ★ «остаются» и у пледа.

Как исправить одной правкой
Заставить React пересоздать компонент при смене товара — задать key по id продукта:

tsx
{selected !== undefined && <Review key={selected.id} product={selected} />}
Теперь при переключении тостер → плед React видит другой key, размонтирует старый Review (вместе с его stars = 3) и монтирует новый с stars = 0.

## Сложнее (в гейт не входят)

**15.**

```tsx
function OrderNote() {
  const [quantity, setQuantity] = useState(1);
  return (
    <>
      <label>
        Комментарий
        <input key={quantity} type="text" />
      </label>
      <p>
        {quantity} шт.
        <button type="button" onClick={() => setQuantity(quantity + 1)}>
          +1
        </button>
      </p>
    </>
  );
}
```

В поле написали «позвонить заранее» и нажали «+1». Что станет с текстом? А
если убрать `key={quantity}`? Объясни через render и commit.

Ответ:
key нужен для идентификации элементов в списках, а не для «обновления» одного поля. Здесь key={quantity} — вредный приём: он специально заставляет React пересоздавать <input> и стирать ввод. Если нужно сбросить поле при каком-то событии — это делают осознанно (например, очисткой состояния), а не сменой ключа на каждом изменении quantity.

**16.**

```tsx
function NumberedRow({ key, product }: { key: number; product: Product }) {
  return (
    <li>
      {key}. {product.title}
    </li>
  );
}

// в списке: <NumberedRow key={product.id} product={product} />
```

tsc молчит. Что нарисует строка и что React напишет в консоли? Как передать
номер в компонент?

Ответ:

Что нарисует строка и что в консоли
key — зарезервированное имя в React, это не обычный проп. React перехватывает его при создании элемента и не передаёт в компонент. Поэтому в NumberedRow проп key придёт как undefined.

На странице будет:

text
. Тостер
— то есть точка, пробел и название без номера (вместо undefined React отрисует пустоту).

В консоли React напишет предупреждение:

text
Warning: NumberedRow: `key` is not a prop. Trying to access it will result
in `undefined` being returned. If you need to access the same value within
the child component, you should pass it as a different prop.
tsc молчит, потому что в интерфейсе пропсов объявлено поле key: number, и с точки зрения типов всё сходится — TypeScript не знает, что key в React имеет особый смысл.

Как передать номер в компонент
Использовать другое имя пропа, например index или number:

tsx
function NumberedRow({ index, product }: { index: number; product: Product }) {
  return (
    <li>
      {index}. {product.title}
    </li>
  );
}

// в списке:
<NumberedRow key={product.id} index={index} product={product} />
key при этом остаётся для React (по product.id), а номер передаётся отдельным пропом index.



## Часть 2 — практика: каталог и корзина

Код — в файле `01_junior/1.9_react_basics/shop-cart.tsx`, условия шагов —
в нём же. Запуск: `npm run dev` в папке блока → «shop-cart» в списке слева.

- Шаг решён, когда у него на странице ✓ и у tsc нет ошибок на строках шага.
- `any` не использовать.
- Проверки (`check`, `checkActions`) — условие задачи, не меняй их.
- Demo 01–09 открывать можно — как документацию (в Части 1 — нельзя).
- Каждый шаг — отдельный коммит.

Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но нарушено
требование шага. Шагов 6, шаг 7 (сложнее) в гейт не входит.

Итог — по формуле из `ROADMAP.md` → Часть 0: микровопросы X/14 × 50% +
практика Y/6 × 50%, порог ≥80%. Ментор допишет его в конец файла после
проверки обеих частей.
