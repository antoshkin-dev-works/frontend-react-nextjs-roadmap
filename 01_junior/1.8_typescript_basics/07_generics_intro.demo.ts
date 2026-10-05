/*
  Блок 1.8 · Тема 4: введение в generics — теория

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/07_generics_intro.demo.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

// ------------------------------------------------------------
// 1. Зачем: any теряет тип, unknown требует проверок, T — сохраняет
// ------------------------------------------------------------
// Задача: вернуть первый элемент массива любого типа.
//   (items: any[]): any         — результат any, tsc больше ничего не проверит;
//   (items: unknown[]): unknown — тип есть, но каждый раз нужна проверка;
//   <T>(items: T[]): T          — «какой массив дали, такой элемент и вернули».
// T — параметр типа: tsc подставляет его по аргументу при вызове.
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const firstPrice = first([100, 250]); //         T = number → number | undefined
const firstName = first(['Аня', 'Борис']); //    T = string → string | undefined
show('1. first:', [firstPrice, firstName, first([])]); // [100,"Аня",null]
// first([]) → undefined; JSON.stringify внутри массива печатает его как null.

typeChecks(() => {
  // @ts-expect-error — firstName: string | undefined, toFixed у строки нет
  firstName?.toFixed(2);
});

// ------------------------------------------------------------
// 2. Правило: generic нужен, когда T связывает минимум ДВА места
// ------------------------------------------------------------
// В first T связывает вход (T[]) и выход (T). Если T встречается один
// раз — он ничего не связывает, и хватит unknown:
//   function log<T>(value: T): void  →  function log(value: unknown): void
function log(value: unknown): void {
  console.log('2. log:', JSON.stringify(value));
}
log({ ok: true }); // {"ok":true}

// Несколько параметров типа — когда связей несколько.
function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}
const entry = pair('Чайник', 1500); // [string, number]
show('2. pair:', entry); // ["Чайник",1500]

// ------------------------------------------------------------
// 3. Generic-типы: тип с «дыркой» под другой тип
// ------------------------------------------------------------
// Вы их уже видели: Array<T> (то же, что T[]), Promise<T>.
// Ещё один встроенный: Record<K, V> — объект с ключами K и значениями V.
const stock: Record<string, number> = { чайник: 3, кружка: 10 };
show('3. Record:', stock); // {"чайник":3,"кружка":10}

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

function parseNumber(text: string): ApiResult<number> {
  const n = Number(text);
  return Number.isNaN(n)
    ? { ok: false, error: `не число: ${text}` }
    : { ok: true, data: n };
}
const good = parseNumber('42');
const bad = parseNumber('abc');
if (good.ok) show('3. ApiResult:', good.data + 1); // 43 — внутри if tsc знает: data есть
if (!bad.ok) show('3. ApiResult:', bad.error); //     "не число: abc"

// ------------------------------------------------------------
// 4. Ограничение: T extends ...
// ------------------------------------------------------------
// Без ограничения про T ничего не известно — item.id не скомпилируется.
// extends { id: number } — «T любой, но с числовым id». Остальные поля
// T при этом сохраняются: вернётся Product, а не { id: number }.
function findById<T extends { id: number }>(
  items: T[],
  id: number,
): T | undefined {
  return items.find((item) => item.id === id);
}

interface Product {
  id: number;
  title: string;
}
const catalog: Product[] = [
  { id: 1, title: 'Чайник' },
  { id: 2, title: 'Кружка' },
];
show('4. findById:', findById(catalog, 2)?.title); // "Кружка"

typeChecks(() => {
  // @ts-expect-error — у строк нет id, ограничение не выполнено
  findById(['a', 'b'], 1);
});

// ------------------------------------------------------------
// 5. keyof и K extends keyof T: ключ, который точно есть в объекте
// ------------------------------------------------------------
// Проблема: getField(obj: object, key: string) — tsc не знает, есть ли
// такой ключ у объекта (опечатка 'titel' пройдёт), и не знает тип
// результата (вернётся unknown).
//
// Два новых слова:
//   keyof Product  = 'id' | 'title' — union всех ключей типа;
//   Product['title'] = string       — тип поля по ключу (как obj['title'],
//                                     только для типов).
//
// Решение — два параметра типа, связанных друг с другом:
//   T                 — тип объекта;
//   K extends keyof T — K может быть только одним из ключей T;
//   T[K]              — результат: тип поля под этим ключом.
function getField<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const kettle = catalog[0];
show('5. getField:', [getField(kettle, 'title'), getField(kettle, 'id')]); // ["Чайник",1]
// Разбор вызова getField(kettle, 'title') — tsc выводит по шагам:
//   1) T = Product          (из первого аргумента kettle);
//   2) K = 'title'          (из второго; входит в keyof Product = 'id' | 'title' — ок);
//   3) T[K] = Product['title'] = string — тип результата.
// Запомнить: K extends keyof T — «ключ, который точно есть в T»;
// T[K] — «тип значения под этим ключом».

typeChecks(() => {
  // @ts-expect-error — опечатка в ключе ловится до запуска
  getField(kettle, 'titel');
  const title: string = getField(kettle, 'title'); // T[K] = string, не any
  void title;
});

// ------------------------------------------------------------
// 6. Generics и async: Promise<T>
// ------------------------------------------------------------
// async-функция всегда возвращает Promise<то, что в return>.
const delay = <T>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

async function loadTitle(): Promise<string> {
  const product = await delay(10, catalog[1]); // product: Product
  return product.title;
}
loadTitle().then((title) => show('6. Promise<T>:', title)); // "Кружка"

// Promise.race([a, b]) — чей промис завершится первым, тот и результат
// (Блок 1.5). Тип результата — объединение типов: string | number и т. п.
//
// Проблема: промис-«таймер», который только отклоняется (reject), tsc без
// подсказки типизирует как Promise<unknown>. А string | unknown = unknown —
// и в race тип результата пропадает:
typeChecks(() => {
  const failUntyped = (ms: number) =>
    new Promise((_, reject) => setTimeout(() => reject(new Error('стоп')), ms));
  const lost = Promise.race([delay(10, 'успел'), failUntyped(50)]); // Promise<unknown>
  void lost.then((value) => {
    // @ts-expect-error — value: unknown, у unknown нет toUpperCase
    value.toUpperCase();
  });
});

// Решение: явно написать Promise<never>. never — «значения не будет
// никогда», и в объединении он исчезает: string | never = string.
const failAfter = (ms: number): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new Error('стоп')), ms));
const raced = Promise.race([delay(10, 'успел'), failAfter(50)]); // Promise<string>
raced.then((value) => show('6. race:', value)); // "успел"
// Запомнить: промис, который только отклоняется, — Promise<never>,
// тогда race с ним сохраняет тип второго промиса.

/*
  Для любопытных:
  - Параметр типа по умолчанию: type ApiResult<T = unknown>.
  - T можно указать явно, когда tsc не из чего вывести:
    first<string>([]) — тогда результат string | undefined, а не просто
    undefined (без подсказки T выводится как never).
  - Имена T, K, V — соглашение для коротких generic-функций; в больших
    типах пишут осмысленно: TItem, TKey.
*/
