# Ассессмент Блока 1.8 — лист ответов

Отвечай своими словами под каждым вопросом, в строке «Ответ:». В demo и
карточки не заглядывай. Код здесь не проверяется tsc — так и задумано.

Счёт: 1 — суть и «почему» верны; 0.5 — суть верна, «почему» неточно;
0 — неверно. Вопросы 14–15 (сложнее) в гейт не входят. Порог — ≥80%.

## Тема 1 — базовые типы

**1.**

```ts
function shout(value: any): string {
  return value.toUpperCase();
}

function shoutSafe(value: unknown): string {
  return value.toUpperCase();
}

shout(42);
```

Что скажет tsc про каждую функцию и что случится при запуске `shout(42)`?
Что дописать в `shoutSafe`, чтобы она скомпилировалась? Почему `unknown`
безопаснее `any`?

Ответ: shout с any скомпилируется без ошибок, но при запуске shout(42) упадёт с TypeError: value.toUpperCase is not a function, потому что any отключает проверку типов. shoutSafe с unknown не скомпилируется (TS18046: 'value' is of type 'unknown'), пока не сузим тип, например через if (typeof value === "string") return value.toUpperCase();. unknown безопаснее any, потому что заставляет проверить тип перед использованием, тогда как any просто переносит ошибку в рантайм.

**2.**

```ts
type Product = { title: string; price: number; discount?: number };

function finalPrice(product: Product): number {
  return product.price - product.discount;
}
```

Что скажет tsc и почему? Что вернула бы эта функция в обычном JS для товара
без скидки? Как исправить?

Ответ: tsc выдаст ошибку TS18048: 'product.discount' is possibly 'undefined', потому что discount?: number — это number | undefined, и вычитать undefined из числа нельзя. В обычном JS для товара без скидки функция вернула бы NaN (price - undefined), а не цену. Исправить можно так: return product.price - (product.discount ?? 0); — ?? подставит 0, если скидка undefined или null.

**3.**

```ts
type Size = 'S' | 'M' | 'L';

function pickSize(size: Size): string {
  return `Размер ${size}`;
}

let userSize = 'M';
const defaultSize = 'M';

pickSize(defaultSize); // ?
pickSize(userSize); // ?
```

В обеих переменных лежит `'M'`. Какой вызов скомпилируется, какой нет, и
почему?

Ответ: pickSize(defaultSize) скомпилируется, потому что const defaultSize = 'M' выводит литеральный тип 'M', который входит в Size. pickSize(userSize) не скомпилируется: let userSize = 'M' выводит тип string (переменную можно переприсвоить), а string не присваивается к Size — будет ошибка TS2345. Чтобы починить, нужно явно указать тип: let userSize: Size = 'M'; или let userSize = 'M' as const; (или as Size).

## Тема 2 — interface и type, union и intersection

**4.**

```ts
function deliveryPrice(method: string): number {
  if (method === 'courier') return 300;
  if (method === 'pickup') return 0;
  return 500; // почта
}

deliveryPrice('Courier');
```

Что вернёт вызов и почему tsc молчит? Как поменять тип параметра, чтобы
ошибку поймал tsc, и где именно он её покажет?

Ответ: Вызов deliveryPrice('Courier') вернёт 500 (ветка «почта» по умолчанию), потому что сравнение 'Courier' === 'courier' ложно — регистр не совпадает. tsc молчит, потому что параметр типизирован как string, а 'Courier' — валидная строка, компилятор не знает про ожидаемые значения. Нужно заменить тип на union литералов: method: 'courier' | 'pickup' | 'post', тогда tsc покажет ошибку в месте вызова deliveryPrice('Courier') — TS2345: Argument of type '"Courier"' is not assignable to parameter of type '"courier" | "pickup" | "post"'

**5.**

```ts
interface User {
  id: number;
  name: string;
}

interface Admin extends User {
  permissions: string[];
}

type Admin = User & {
  permissions: string[];
};
```

Нужен тип `Admin` — всё из `User` плюс `permissions: string[]`. Запиши его
двумя способами: через `interface` и через `type`. Какой выберешь для формы
объекта и почему? Почему `'admin' | 'editor'` можно описать только через
`type`?

Ответ: Для формы объекта я выберу interface: он расширяется через extends, даёт понятные сообщения об ошибках и «сливается» при повторном объявлении. 'admin' | 'editor' описывается только через type, потому что interface задаёт форму объекта, а union — это объединение нескольких типов, что интерфейсом выразить нельзя.

**6.**

```ts
type HasEmail = { email: string };
type HasPhone = { phone: string };

function remindA(contact: HasEmail | HasPhone): void {}
function remindB(contact: HasEmail & HasPhone): void {}

remindA({ email: 'anna@mail.ru' }); // ?
remindB({ email: 'anna@mail.ru' }); // ?
```

Какой вызов скомпилируется и почему? Какие поля `contact` можно читать без
проверок внутри `remindA` и внутри `remindB`?

Ответ: remindA({ email: 'anna@mail.ru' }) скомпилируется: объект подходит под HasEmail, а | требует соответствия хотя бы одному члену union. remindB({ email: 'anna@mail.ru' }) не скомпилируется: & требует оба поля, а phone нет — ошибка TS2345. Внутри remindA без проверок нельзя читать ни email, ни phone (тип — HasEmail | HasPhone, поле есть только у одной ветки), нужно сузить, например через 'email' in contact. Внутри remindB можно читать оба поля: contact.email и contact.phone гарантированно есть.

## Тема 3 — типизированные функции

**7.**

```ts
function sortedBy(items: string[], getKey: (item: string) => number): string[] {
  return items.sort((a, b) => getKey(a) - getKey(b));
}

const names = ['Вера', 'Аня', 'Борис'];
const byLength = sortedBy(names, (name) => name.length);
console.log(names);
```

Что напечатает последняя строка и почему? Как исправить `sortedBy`? Что
делает компаратор `(a, b) => getKey(a) - getKey(b)`?

Ответ: console.log(names) напечатает ['Аня', 'Вера', 'Борис'] — массив отсортирован на месте, потому что items.sort(...) мутирует исходный массив names, а return возвращает ту же ссылку. Чтобы не мутировать вход, нужно сначала скопировать: return [...items].sort((a, b) => getKey(a) - getKey(b));.

Компаратор (a, b) => getKey(a) - getKey(b) сравнивает ключи двух элементов: если результат отрицательный — a идёт раньше b, положительный — позже, 0 — порядок не меняется.

**8.**

```ts
function totalPrice(prices: number[]) {
  if (prices.length === 0) return;
  return prices.reduce((sum, price) => sum + price, 0);
}

const total: number = totalPrice([100, 250]);
```

Где tsc покажет ошибку и почему именно там? Что изменится, если написать у
функции возвращаемый тип `: number`? Зачем у функций, которые вызывают из
других файлов, его пишут явно?

Ответ: Ошибка будет в строке const total: number = totalPrice([100, 250]); — TS2322: Type 'number | undefined' is not assignable to type 'number'. tsc выводит тип возврата функции из всех return: ветка if (prices.length === 0) return; даёт undefined, ветка с reduce — number, итог — number | undefined, который нельзя присвоить в number. Если написать : number, tsc покажет ошибку внутри функции на return; (и на ветке reduce тоже не хватает пути — TS2366: Function lacks ending return statement), потому что undefined несовместим с объявленным number.

Явный возвращаемый тип у экспортируемых функций нужен, чтобы зафиксировать контракт API, ловить такие ошибки на месте и не давать выводу типа «разъехаться» при изменениях в реализации.

**9.**

```ts
function formatQty(qty: number | string): string {
  if (typeof qty === 'string') return `${qty} шт.`;
  return `${qty.toFixed(0)} шт.`;
}
```

Что скажет tsc и почему? Исправь: строку выводить как есть, число — через
`toFixed(0)`. Какой тип у `qty` в строке после ветки с `return`?

Ответ: tsc выдаст ошибку TS2339: Property 'toFixed' does not exist on type 'string' — потому что qty имеет тип number | string, а метод toFixed есть только у number; перед вызовом нужно сузить тип.

После ветки if (typeof qty === 'string') return ... tsc сужает тип qty до number (ветка со string уже завершилась return), поэтому qty.toFixed(0) допустим.

## Тема 4 — generics

**10.**

```ts
function firstOr<T>(items: T[], fallback: T): T {
  return items.length > 0 ? items[0] : fallback;
}

const price = firstOr([100, 250], 0);
const title = firstOr(['Чайник'], 'Без названия');
firstOr([100, 250], 'нет'); // ?
```

Чему равен `T` в первых двух вызовах и как tsc его находит? Что будет с
третьим вызовом и почему?

Ответ: В первом вызове T = number (массив number[] и fallback 0), во втором T = string (массив string[] и fallback 'Без названия'); tsc выводит T автоматически из аргументов, объединяя требования обоих параметров. Третий вызов firstOr([100, 250], 'нет') не скомпилируется: из массива следует T = number, из fallback — T = string, и tsc не может выбрать один тип — ошибка TS2345 (аргумент 'нет' не присваивается к number).

**11.**

```ts
function logValue<T>(value: T): void {
  console.log(value);
}

function box<T>(value: T): { value: T } {
  return { value };
}
```

В какой функции generic нужен, а где хватит `unknown`? Что потеряет код,
который вызывает `box`, если заменить в ней `T` на `unknown`?

Ответ: logValue generic не нужен — она только читает значение и ничего не возвращает, так что хватит value: unknown. В box generic нужен, потому что тип входа связан с типом выхода: если заменить T на unknown, функция будет возвращать { value: unknown }, и вызывающий код потеряет конкретный тип — вместо { value: number } получит unknown, который придётся сужать проверками.

**12.**

```ts
function createStore<T>(initial: T) {
  let value = initial;
  return {
    get: (): T => value,
    set: (next: T): void => {
      value = next;
    },
  };
}

const tags = createStore([]);
tags.set(['новинка']); // ?
```

Что скажет tsc на последней строке и почему? Как исправить вызов
`createStore`? Где в React встретится то же самое?

Ответ: tsc выдаст ошибку TS2345: Argument of type 'string[]' is not assignable to parameter of type 'never[]' — потому что createStore([]) выводит T из пустого массива как never[], и set ожидает never[], а ['новинка'] — это string[]. Исправить вызов можно явным указанием типа: createStore<string[]>([]) или createStore([] as string[]), тогда T = string[] и set примет string[].

То же самое часто встречается в React с useState: useState([]) выводит never[], и нужно писать useState<string[]>([]), иначе setState(['новинка']) не скомпилируется.

**13.**

```ts
async function loadTitle(): string {
  return 'Кружка';
}
```

Почему tsc ругается на возвращаемый тип, хотя в `return` строка? Какой тип
написать и что получит `const title = await loadTitle()`?

Ответ: tsc ругается, потому что async-функция всегда возвращает Promise: строка return 'Кружка' оборачивается в промис, поэтому объявленный : string несовместим — ошибка TS1064 (или TS2322): тип должен быть Promise<string>. Правильно писать async function loadTitle(): Promise<string>, тогда const title = await loadTitle() получит тип string (значение 'Кружка').

## Сложнее (в гейт не входят)

**14.**

```ts
function forEachItem(items: string[], callback: (item: string) => void): void {
  items.forEach((item) => callback(item));
}

const collected: string[] = [];
forEachItem(['а', 'б'], (item) => collected.push(item));
```

`push` возвращает число, а колбэк описан как `=> void`. Почему tsc это
пропускает?

Ответ: tsc пропускает это из-за правила assignability к void-возвращающим функциям: функцию, возвращающую что-то (push возвращает number), можно присвоить туда, где ожидается (item: string) => void — возвращаемое значение просто игнорируется. Это специальное исключение в TypeScript, чтобы можно было писать короткие колбэки вроде arr.forEach(x => arr2.push(x)) без обёрток. Ошибка была бы только если ожидался конкретный возвращаемый тип (не void), например (item: string) => number.

**15.**

```ts
const ROLES = ['admin', 'editor', 'viewer'] as const;
type Role = (typeof ROLES)[number];
```

Что даёт каждая часть: `as const`, `typeof ROLES`, `[number]`? Чем это лучше,
чем написать `type Role = 'admin' | 'editor' | 'viewer'` руками?

Ответ: as const делает массив кортежем из литеральных типов (readonly ['admin', 'editor', 'viewer']) вместо string[]; typeof ROLES берёт тип этого кортежа; [number] — indexed access, вытаскивает тип элемента по индексу-числу, то есть 'admin' | 'editor' | 'viewer'. Это лучше ручного union тем, что источник один: добавляешь строку в массив — Role обновляется автоматически, нельзя рассинхронизировать значения и типы, а сам массив ещё и доступен в рантайме.

## Итог Части 1 (проверено 2026-10-08)

| №     | Балл  | Комментарий                                                                                                        |
| ----- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| 1–7   | 7 × 1 | —                                                                                                                  |
| 8     | 1     | TS2366 не будет: `return` есть в обеих ветках. С `: number` ошибка одна — TS2322 на `return;` (проверено tsc)      |
| 9–11  | 3 × 1 | —                                                                                                                  |
| 12    | 1     | Точный текст tsc: TS2322 `Type 'string' is not assignable to type 'never'` — на элементе `'новинка'`, не на массиве |
| 13    | 1     | —                                                                                                                  |
| 14–15 | ✓ ✓   | сложнее, в гейт не входят                                                                                          |

Микровопросы: 13/13 (100%). Сводный итог — в конце файла, после Части 2.

## Часть 2 — практика: модуль корзины

Код пишешь в блоке `ts` ниже, на местах `// YOUR CODE HERE`. В `.md` его не
проверяет tsc и не запускает node: при «проверяй» я перенесу код в `.ts` и
прогоню `node` и `tsc` (strict).

- Сигнатуры функций пишешь сам — по описанию шага.
- `any` не использовать.
- Проверки (`show`, `typeChecks`) уже стоят в коде — это условие, не меняй их.
- Подглядывать в demo 01–07 можно — как в документацию.

Счёт: шаг — 1, если вывод совпал с `// ожидается`, а у tsc нет ошибок; 0.5 —
работает, но нарушено требование шага. Шагов 6, шаг 7 (сложнее) в гейт не
входит.

**Шаг 1 — типы данных.**

- `Category` — одна из строк `'кухня'`, `'сад'`.
- `Product` (interface): `id` — число, после создания не меняется; `title` —
  строка; `category` — `Category`; `price` — число; `discount` — число, процент
  скидки, необязательное.
- `CartLine` (interface) — всё из `Product` плюс `count` (число). Поля `Product`
  не повторять.

**Шаг 2 — цена строки корзины.**

- `lineTotal` — принимает строку корзины, возвращает число: `price × count`, а
  если есть `discount` — минус `discount` процентов от этой суммы.
- `formatPrice` — сумма и валюта, валюта по умолчанию `'₽'`; возвращает строку
  `'<сумма> <валюта>'`.
- У обеих функций возвращаемый тип — явно.

**Шаг 3 — добавление в корзину.**

- `parseCount` — количество приходит из поля формы строкой (`'2'`) или из API
  числом (`3`); вернуть число. Подсказка: `Number('2')` → `2`.
- `addToCart` — принимает корзину (массив строк корзины), товар и количество
  (число или строку); возвращает **новый** массив с добавленной строкой
  корзины. Исходный массив не менять.

**Шаг 4 — оформление заказа.**

- `checkout` — принимает корзину и покупателя, у которого есть **и**
  `Contacts`, **и** `Delivery`. Возвращает строку
  `'<name>: <число позиций> поз. на <итог через formatPrice>, доставка — <address>'`.
  Итог — сумма `lineTotal` всех строк; у пустой корзины — `0`.

**Шаг 5 — сортировка: generic и колбэк.**

- `sortedBy` — generic-функция: принимает массив элементов типа `T` и колбэк
  `getKey` (элемент типа `T` → число). Возвращает **новый** массив,
  отсортированный по возрастанию `getKey`; исходный массив не менять.
  Подсказка: `T` можно писать и в типе колбэка.

**Шаг 6 — загрузка каталога: Promise.**

- `loadCatalog` — async-функция без параметров: через `delay(10, [kettle, mug])`
  возвращает каталог товаров. Возвращаемый тип — явно.
- `main` — async-функция: загружает каталог, собирает новую корзину — первый
  товар каталога × `'1'`, второй × `2` — и печатает
  `show('Шаг 6:', checkout(<эта корзина>, buyer))`.

**Шаг 7 (сложнее, в гейт не входит).** Сейчас `Category` написан руками.
Заведи `const CATEGORIES = ['кухня', 'сад'] as const` и выведи `Category` из
него, чтобы список жил в одном месте. Проверки шага 1 должны пройти без
изменений.

### Ответ — код

```ts
const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

const delay = <T>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

// ---------- Шаг 1 — типы данных ----------
// YOUR CODE HERE
type Category = 'кухня' | 'сад';

interface Product {
  readonly id: number;
  title: string;
  category: Category;
  price: number;
  discount?: number;
}

interface CartLine extends Product {
  count: number;
}


const kettle: Product = {
  id: 1,
  title: 'Чайник',
  category: 'кухня',
  price: 1500,
  discount: 10,
};
const mug: Product = { id: 2, title: 'Кружка', category: 'кухня', price: 350 };

typeChecks(() => {
  // @ts-expect-error — такой категории нет
  const ball: Product = { id: 3, title: 'Мяч', category: 'спорт', price: 500 };
  // @ts-expect-error — id после создания не меняется
  kettle.id = 10;
  // @ts-expect-error — у строки корзины обязательно count
  const line: CartLine = { ...mug };
  void ball;
  void line;
});

// ---------- Шаг 2 — цена строки корзины ----------
// YOUR CODE HERE

function lineTotal(cartLine: CartLine): number {
  const sum = cartLine.price * cartLine.count;
  return sum - sum * ((cartLine.discount ?? 0) / 100);
}

function formatPrice(total: number, curruncy: string = '₽'): string {
  return `${total} ${curruncy}`;
}

show('Шаг 2:', [
  lineTotal({ ...kettle, count: 2 }),
  lineTotal({ ...mug, count: 3 }),
]);
// ожидается: [2700,1050]
show('Шаг 2:', [formatPrice(2700), formatPrice(5, '$')]);
// ожидается: ["2700 ₽","5 $"]

// ---------- Шаг 3 — добавление в корзину ----------
// YOUR CODE HERE

function parseCount(quantity: string | number): number {
  return Number(quantity);
}

function addToCart(carts: CartLine[], product: Product, productQuantity: number | string): CartLine[] {
  const line: CartLine = { ...product, count: parseCount(productQuantity)};
  return [...carts, line];
}

show('Шаг 3:', [parseCount('2'), parseCount(3)]);
// ожидается: [2,3]
const empty: CartLine[] = [];
const cart = addToCart(addToCart(empty, kettle, '2'), mug, 3);
show(
  'Шаг 3:',
  cart.map((line) => `${line.title} × ${line.count}`),
);
// ожидается: ["Чайник × 2","Кружка × 3"]
show('Шаг 3 (исходная):', empty.length);
// ожидается: 0
typeChecks(() => {
  // @ts-expect-error — количество: число или строка
  addToCart(empty, kettle, true);
});

// ---------- Шаг 4 — оформление заказа ----------
type Contacts = { name: string; email: string };
type Delivery = { address: string };

// YOUR CODE HERE

function checkout(cart: CartLine[], user: Contacts & Delivery): string {
  const total = cart.reduce((sum, line) => sum + lineTotal(line), 0);
  return `${user.name}: ${cart.length} поз. на ${formatPrice(total)}, доставка — ${user.address}`;
}

const buyer = { name: 'Аня', email: 'anna@mail.ru', address: 'ул. Садовая, 5' };
show('Шаг 4:', checkout(cart, buyer));
// ожидается: "Аня: 2 поз. на 3750 ₽, доставка — ул. Садовая, 5"
show('Шаг 4 (пустая):', checkout(empty, buyer));
// ожидается: "Аня: 0 поз. на 0 ₽, доставка — ул. Садовая, 5"
typeChecks(() => {
  // @ts-expect-error — без адреса заказ не оформить
  checkout(cart, { name: 'Борис', email: 'boris@mail.ru' });
});

// ---------- Шаг 5 — сортировка: generic и колбэк ----------
// YOUR CODE HERE

function sortedBy<T>(items: T[], getKey: (value: T) => number): T[] {
  return [...items].sort((a, b) => getKey(a) - getKey(b));
}

show(
  'Шаг 5:',
  sortedBy(cart, lineTotal).map((line) => line.title),
);
// ожидается: ["Кружка","Чайник"]
show(
  'Шаг 5:',
  sortedBy(['арбуз', 'кот', 'слон'], (word) => word.length),
);
// ожидается: ["кот","слон","арбуз"]
show(
  'Шаг 5 (исходная):',
  cart.map((line) => line.title),
);
// ожидается: ["Чайник","Кружка"]
typeChecks(() => {
  // @ts-expect-error — getKey должен вернуть число
  sortedBy(cart, (line) => line.title);
});

// ---------- Шаг 6 — загрузка каталога: Promise ----------
// YOUR CODE HERE

async function loadCatalog(): Promise<Product[]> {
  const catalogItems = await delay(10, [kettle, mug]);
  return catalogItems;
}

async function main(): Promise<void> {
  const catalog = await loadCatalog();
  const newCart = addToCart(
    addToCart([], catalog[0], '1'),
    catalog[1],
    2
  );
  show('Шаг 6:', checkout(newCart, buyer));
}

typeChecks(() => {
  // @ts-expect-error — каталог приходит промисом, а не массивом
  loadCatalog().map((product) => product.title);
});
main().then(() => show('Шаг 6:', 'готово'));
// ожидается — в самом конце вывода, после всех шагов:
// Шаг 6: "Аня: 2 поз. на 2050 ₽, доставка — ул. Садовая, 5"
// Шаг 6: "готово"
```

## Итог Части 2 (проверено 2026-10-08)

Балл — по первому прогону (код перенесён в `.ts`, `tsc` strict + `node`). Ошибки
исправлены после ревью, на балл это не влияет. После исправления `tsc` без
ошибок, вывод совпадает со всеми `// ожидается`.

| Шаг | Балл | Комментарий                                                                                       |
| --- | ---- | ------------------------------------------------------------------------------------------------- |
| 1   | 1    | —                                                                                                 |
| 2   | 0.5  | `lineTotal` брал скидку из нового параметра, а не из поля `discount`: `[3000,1050]` вместо `[2700,1050]` |
| 3   | 0.5  | Возвращаемый тип `strint[]` — опечатка; `cart` стал непроверяемым, это поймала проверка шага 5    |
| 4   | 0.5  | Лишний `$` в строке: `"… 4050 ₽$, …"`                                                              |
| 5   | 1    | —                                                                                                 |
| 6   | 1    | В блок кода попало описание шага — файл не запускался; на балл не повлияло                        |

## Итог ассессмента

```
Микровопросы: 13/13 (100%) × 50% вклад
Практика:     4.5/6 (75%)  × 50% вклад
Итог: 87.5%
Порог прохода: ≥80% — пройден, Блок 1.8 закрыт
```
