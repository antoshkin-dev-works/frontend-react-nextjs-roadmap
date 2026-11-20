/*
  Тренажёр · Паттерны работы с объектами

  Цель: довести до автоматизма типовые операции с объектами, из которых
  собираются задачи вроде «посчитать нуклеотиды в ДНК»: keys/values/entries,
  подсчёт в аккумулятор, группировка, индекс по id, fromEntries, слияние и
  обновление без мутации.

  Как работать:
    — решайте прямо в файле, на месте `// YOUR CODE HERE`;
    — `check(...)` под задачей сам сравнит результат с ожидаемым;
    — после каждого блока запускайте файл и смотрите ✓/✗.

  Проверка: node practice/basic/objects_patterns.drill.ts
  (Node 24 запускает .ts без сборки — типы здесь для чтения и подсказок.)

  Застряли — сверьтесь с 03_objects_destructuring.demo.js блока 1.4.
*/

'use strict';

// ------------------------------------------------------------
// Проверка (не трогать): сверяет значения по содержимому,
// порядок ключей в объектах не важен.
// ------------------------------------------------------------
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  if (a === null || b === null) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) =>
    same(
      (a as Record<string, unknown>)[key],
      (b as Record<string, unknown>)[key],
    ),
  );
}

let passed = 0;
let failed = 0;

function check(label: string, actual: unknown, expected: unknown): void {
  if (same(actual, expected)) {
    passed += 1;
    console.log(`✓ ${label}`);
    return;
  }
  failed += 1;
  console.log(
    `✗ ${label} · получено ${JSON.stringify(actual)}, ожидалось ${JSON.stringify(expected)}`,
  );
}

// ============================================================
// 1. ДОСТУП И ФОРМА ОБЪЕКТА
// ============================================================

// 1.1 Вычисляемое имя свойства из переменной.
const field1 = 'price';
const item1 = {
  [field1]: 100,
};
check('1.1', item1, { price: 100 });

// 1.2 Ключ с дефисом — только скобочная нотация.
const headers1 = { 'content-type': 'application/json' };
const contentType1 = headers1['content-type'];
check('1.2', contentType1, 'application/json');

// 1.3 «Свойство есть» против «значение есть».
const box1 = { x: undefined };
const hasKey1 = 'x' in box1;
const hasValue1 = box1.x !== undefined;
check('1.3', [hasKey1, hasValue1], [true, false]);

// 1.4 Ключи и значения.
const scores1 = { anna: 90, boris: 75 };
const keys1 = Object.keys(scores1);
const values1 = Object.values(scores1);
check(
  '1.4',
  [keys1, values1],
  [
    ['anna', 'boris'],
    [90, 75],
  ],
);

// 1.5 Удвоить все значения, вернуть объект.
const prices1 = { tea: 100, coffee: 200 };
const doubled1 = Object.fromEntries(
  Object.entries(prices1).map(([k, v]) => [k, v * 2]),
);
check('1.5', doubled1, { tea: 200, coffee: 400 });

// 1.6 Объект → массив строк 'ключ=значение'.
const settings1 = { theme: 'dark', lang: 'ru' };
const lines1 = Object.entries(settings1).map(
  ([key, value]) => `${key}=${value}`,
);
check('1.6', lines1, ['theme=dark', 'lang=ru']);

// ============================================================
// 2. ПОДСЧЁТ И ЧАСТОТЫ
// ============================================================

// 2.1 Сколько раз встречается каждое значение.
const votes2 = ['js', 'css', 'js', 'html', 'js'];
const counts2 = votes2.reduce<Record<string, number>>((acc, vote) => {
  acc[vote] = (acc[vote] ?? 0) + 1;
  return acc;
}, {});

check('2.1', counts2, { js: 3, css: 1, html: 1 });

// 2.2 Частота символов в строке.
const word2 = 'banana';
const letters2 = [...word2].reduce<Record<string, number>>((acc, letter) => {
  acc[letter] = (acc[letter] ?? 0) + 1;
  return acc;
}, {});
check('2.2', letters2, { b: 1, a: 3, n: 2 });

// 2.3 Частота слов в предложении (разделитель — пробел).
const sentence2 = 'кот и пёс и кот';
const words2 = sentence2
  .split(' ')
  .reduce<Record<string, number>>((acc, word) => {
    acc[word] = (acc[word] ?? 0) + 1;
    return acc;
  }, {});
check('2.3', words2, { кот: 2, и: 2, пёс: 1 });

// 2.4 Сумма значений.
const basket2 = { apples: 3, pears: 2, plums: 5 };
const total2 = Object.values(basket2).reduce((acc, num) => acc + num, 0);
check('2.4', total2, 10);

// 2.5 Ключ с максимальным значением.
const scores2 = { anna: 90, boris: 75, vera: 88 };
const best2 = Object.entries(scores2).reduce(
  (best, [key, value]) => (value > best.value ? { key, value } : best),
  { key: '', value: -Infinity },
).key;
check('2.5', best2, 'anna');

// 2.6 Сколько уникальных значений (объект как множество ключей).
const tags2 = ['js', 'css', 'js', 'html', 'css'];
const uniqueCount2 = [...new Set(tags2)].length;
check('2.6', uniqueCount2, 3);

// ============================================================
// 3. ГРУППИРОВКА
// ============================================================

// 3.1 Сгруппировать слова по первой букве.
const words3 = ['apple', 'avocado', 'banana', 'blueberry', 'cherry'];
const byLetter3 = words3.reduce<Record<string, string[]>>((acc, word) => {
  const key = word[0];

  if (!acc[key]) acc[key] = [];
  acc[key].push(word);
  return acc;
}, {});

const byLetter4 = words3.reduce<Record<string, string[]>>((acc, word) => {
  const key = word[0]; // первая буква
  (acc[key] ??= []).push(word); // создаём массив, если ключа нет, и пушим
  return acc;
}, {});
check('3.1', byLetter3, {
  a: ['apple', 'avocado'],
  b: ['banana', 'blueberry'],
  c: ['cherry'],
});

check('3.1a', byLetter4, {
  a: ['apple', 'avocado'],
  b: ['banana', 'blueberry'],
  c: ['cherry'],
});

// 3.2 Сгруппировать названия товаров по категории.
const products3 = [
  { name: 'Мышь', category: 'периферия' },
  { name: 'Монитор', category: 'экраны' },
  { name: 'Клавиатура', category: 'периферия' },
];
const byCategory3 = products3.reduce<Record<string, string[]>>(
  (acc, product) => {
    const category = product.category;

    if (!acc[category]) acc[category] = [];
    acc[category].push(product.name);
    return acc;
  },
  {},
);
check('3.2', byCategory3, {
  периферия: ['Мышь', 'Клавиатура'],
  экраны: ['Монитор'],
});

// 3.3 Сгруппировать числа по чётности: ключи 'odd' и 'even'.
const numbers3 = [1, 2, 3, 4, 5, 6];
const byParity3 = numbers3.reduce<Record<string, number[]>>((acc, number) => {
  const key = number % 2 === 0 ? 'even' : 'odd';

  if (!acc[key]) acc[key] = [];
  acc[key].push(number);
  return acc;
}, {});
check('3.3', byParity3, { odd: [1, 3, 5], even: [2, 4, 6] });

// 3.4 Универсальная группировка по ключу из колбэка.
function groupBy3(items: string[], getKey: (item: string) => string) {
  return items.reduce<Record<string, string[]>>((acc, word) => {
    const length = getKey(word);

    if (!acc[length]) acc[length] = [];
    acc[length].push(word);
    return acc;
  }, {});
}
check(
  '3.4',
  groupBy3(['one', 'two', 'three'], (word) => String(word.length)),
  {
    3: ['one', 'two'],
    5: ['three'],
  },
);

// 3.5 Группировка с подсчётом: категория → количество товаров.
const countByCategory3 = products3.reduce<Record<string, number>>(
  (acc, product) => {
    const category = product.category;

    if (!acc[category]) acc[category] = 0;
    acc[category] = acc[category] + 1;
    return acc;
  },
  {},
); // используйте products3
check('3.5', countByCategory3, { периферия: 2, экраны: 1 });

// ============================================================
// 4. ИНДЕКСИРОВАНИЕ И ОБРАТНЫЕ ПРЕОБРАЗОВАНИЯ
// ============================================================

// 4.1 Массив записей → индекс по id.
const users4 = [
  { id: 1, name: 'Аня' },
  { id: 2, name: 'Борис' },
];
const byId4 = users4.reduce<Record<number, { id: number; name: string }>>(
  (acc, { id, name }) => {
    acc[id] = { id, name };
    return acc;
  },
  {},
);
check('4.1', byId4, {
  1: { id: 1, name: 'Аня' },
  2: { id: 2, name: 'Борис' },
});

// 4.2 Достать значения по списку ключей.
const byIdLookup4: Record<string, string> = { 1: 'Аня', 2: 'Борис' };
const ids4 = [2, 1];
const names4 = ids4.map((id) => byIdLookup4[id]);
check('4.2', names4, ['Борис', 'Аня']);

// 4.3 Перевернуть объект «ключ → значение» в «значение → ключ».
const codes4 = { ru: 'Россия', kz: 'Казахстан' };
const inverted4 = Object.fromEntries(
  Object.entries(codes4).map(([key, value]) => [value, key]),
);
check('4.3', inverted4, { Россия: 'ru', Казахстан: 'kz' });

// 4.4 Массив пар → объект.
const pairs4: Array<[string, number]> = [
  ['a', 1],
  ['b', 2],
];
const fromPairs4 = Object.fromEntries(pairs4);
check('4.4', fromPairs4, { a: 1, b: 2 });

// 4.5 Отфильтровать объект по значению: оставить только значения < 8.
const stock4 = { apples: 10, pears: 3, plums: 7 };
const fewLeft4 = Object.fromEntries(
  Object.entries(stock4).filter(([, value]) => value < 8),
);
check('4.5', fewLeft4, { pears: 3, plums: 7 });

// ============================================================
// 5. СЛИЯНИЕ И ОБНОВЛЕНИЕ БЕЗ МУТАЦИИ
// ============================================================

// 5.1 Пользовательские настройки перекрывают базовые.
const defaults5 = { theme: 'light', lang: 'ru', size: 14 };
const prefs5 = { theme: 'dark', size: 16 };
const settings5 = { ...defaults5, ...prefs5 };
check('5.1', settings5, { theme: 'dark', lang: 'ru', size: 16 });

// 5.2 Новый объект с balance + 50, исходный не менять.
const account5 = { name: 'Аня', balance: 100 };
const updated5 = { ...account5, balance: account5.balance + 50 };
check(
  '5.2',
  [updated5, account5],
  [
    { name: 'Аня', balance: 150 },
    { name: 'Аня', balance: 100 },
  ],
);

// 5.3 Обновить вложенное поле, не мутируя исходный объект.
const state5 = { user: { name: 'Аня', role: 'admin' }, count: 1 };
const next5 = { ...state5, user: { ...state5.user, name: 'Борис' } };
check(
  '5.3',
  [next5, state5],
  [
    { user: { name: 'Борис', role: 'admin' }, count: 1 },
    { user: { name: 'Аня', role: 'admin' }, count: 1 },
  ],
);

// 5.4 Убрать поле через rest, не мутируя исходный объект.
const profile5 = { id: 1, login: 'anya', password: 'secret' };
const { password, ...safe5 } = profile5;
check('5.4', safe5, { id: 1, login: 'anya' });

// 5.5 Оставить только перечисленные поля.
const record5 = { id: 7, name: 'Аня', email: 'a@b.ru', password1: 'secret' };
const { email, password1, ...public5 } = record5; // только id и name
check('5.5', public5, { id: 7, name: 'Аня' });

// ============================================================
// 6. ПРОВЕРКИ
// ============================================================

// 6.1 Поверхностное сравнение по ключам и значениям (===).
function shallowEqual6(a: Record<string, unknown>, b: Record<string, unknown>) {
  // YOUR CODE HERE
}
check(
  '6.1',
  [
    shallowEqual6({ a: 1 }, { a: 1 }),
    shallowEqual6({ a: 1 }, { a: 2 }),
    shallowEqual6({ o: {} }, { o: {} }),
  ],
  [true, false, false],
);

// 6.2 Пустой ли объект.
function isEmpty6(obj: Record<string, unknown>) {
  // YOUR CODE HERE
}
check('6.2', [isEmpty6({}), isEmpty6({ a: 1 })], [true, false]);

// 6.3 Есть ли все ключи (значение не важно).
function hasAllKeys6(obj: Record<string, unknown>, keys: string[]) {
  // YOUR CODE HERE
}
check(
  '6.3',
  [
    hasAllKeys6({ a: 1, b: undefined }, ['a', 'b']),
    hasAllKeys6({ a: 1 }, ['a', 'b']),
  ],
  [true, false],
);

// ============================================================
// 7. ЗАДАЧИ В ФОРМАТЕ ПЛАТФОРМЫ
// Здесь условие дано как на собеседовании/платформе: подписи,
// типы и примеры. Решение — целиком ваше.
// ============================================================

// ------------------------------------------------------------
// 7.1 · Подсчёт нуклеотидов
// **Описание**: посчитать, сколько раз каждый нуклеотид встречается в ДНК.
// **Вход**: dna — строка из символов 'A', 'C', 'G', 'T'.
// **Выход**: объект «нуклеотид → количество»; отсутствующие не включаются.
// **Примеры**: 'AGAT' → { A: 2, G: 1, T: 1 }; 'CCC' → { C: 3 }.
// ------------------------------------------------------------
interface NucleotideCounts {
  [key: string]: number;
}

function countNucleotides(dna: string): NucleotideCounts {
  // YOUR CODE HERE
  return {};
}

check('7.1 AGAT', countNucleotides('AGAT'), { A: 2, G: 1, T: 1 });
check('7.1 CCC', countNucleotides('CCC'), { C: 3 });

// ------------------------------------------------------------
// 7.2 · Частота слов
// **Описание**: посчитать слова в предложении (разделитель — пробел).
// **Вход**: text — непустая строка из слов через пробел.
// **Выход**: объект «слово → количество».
// **Пример**: 'the cat and the hat' → { the: 2, cat: 1, and: 1, hat: 1 }.
// ------------------------------------------------------------
interface WordCounts {
  [key: string]: number;
}

function countWords(text: string): WordCounts {
  // YOUR CODE HERE
  return {};
}

check('7.2', countWords('the cat and the hat'), {
  the: 2,
  cat: 1,
  and: 1,
  hat: 1,
});

// ------------------------------------------------------------
// 7.3 · Индекс пользователей
// **Описание**: собрать пользователей в объект по id.
// **Вход**: users — массив объектов вида { id, name }.
// **Выход**: объект, где ключ — id, значение — сам пользователь.
// **Пример**: [{ id: 1, name: 'Аня' }] → { 1: { id: 1, name: 'Аня' } }.
// ------------------------------------------------------------
interface User {
  id: number;
  name: string;
}

interface UsersById {
  [key: string]: User;
}

function indexById(users: User[]): UsersById {
  // YOUR CODE HERE
  return {};
}

check(
  '7.3',
  indexById([
    { id: 1, name: 'Аня' },
    { id: 2, name: 'Борис' },
  ]),
  {
    1: { id: 1, name: 'Аня' },
    2: { id: 2, name: 'Борис' },
  },
);

// ============================================================
console.log(`\nИтого: ${passed} ✓ · ${failed} ✗`);
