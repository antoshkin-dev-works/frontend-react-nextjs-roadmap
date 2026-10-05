/*
  Блок 1.8 · Тема 4: введение в generics — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда node печатает ровно ожидаемое И tsc по папке не показывает
  ошибок в этом задании (включая «Unused '@ts-expect-error'»).
  any не использовать — ни явно, ни через пропущенную аннотацию.

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/08_generics_intro.task.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
  Всё решается материалом 07_generics_intro.demo.ts.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2 (pair);
  з.3 ← п. 3; з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 3 (Record) и п. 1;
  з.7 ← п. 1; з.8 ← п. 6; з.9 ← п. 2.
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
}
const products: Product[] = [
  { id: 1, title: 'Чайник', category: 'кухня', price: 1500 },
  { id: 2, title: 'Лопата', category: 'сад', price: 900 },
  { id: 3, title: 'Кружка', category: 'кухня', price: 350 },
];

// ============================================================
// ЗАДАНИЕ 1: Сделайте last generic-функцией: какой массив дали,
// элемент такого же типа (или undefined) и вернули.
// ============================================================
function last(items: unknown[]): unknown {
  // YOUR CODE HERE — и сигнатура тоже
  return items[items.length - 1];
}
show('Задание 1:', [last([1, 2, 3]), last(['а', 'б'])]);
// ожидается: [3,"б"]
show('Задание 1:', last([]) === undefined);
// ожидается: true
typeChecks(() => {
  const n: number | undefined = last([1, 2]);
  // @ts-expect-error — из массива чисел строка не вернётся
  const s: string | undefined = last([1, 2]);
  void n;
  void s;
});

// ============================================================
// ЗАДАНИЕ 2: swap меняет местами элементы пары. Типы тоже должны
// поменяться местами: [string, number] → [number, string].
// ============================================================
function swap(pair: [unknown, unknown]): [unknown, unknown] {
  // YOUR CODE HERE — сигнатура и тело
  return pair;
}
const swapped = swap(['Чайник', 1500]);
show('Задание 2:', swapped);
// ожидается: [1500,"Чайник"]
typeChecks(() => {
  const typed: [number, string] = swapped;
  void typed;
});

// ============================================================
// ЗАДАНИЕ 3 (generic-тип + на чём сломается): Опишите тип Page<T> —
// { items: массив T; total: число всех элементов }. Допишите paginate:
// страницы нумеруются с 1. За пределами списка — пустой items, а не
// ошибка. Проверку для такого случая допишите сами.
// ============================================================
type Page = unknown; // YOUR CODE HERE

function paginate(items: unknown[], page: number, size: number): Page {
  // YOUR CODE HERE — сигнатура и тело
}
show('Задание 3:', paginate(['a', 'b', 'c', 'd', 'e'], 2, 2));
// ожидается: {"items":["c","d"],"total":5}
// YOUR CODE HERE — проверка «за пределами списка» + // ожидается: ...
typeChecks(() => {
  const page = paginate(products, 1, 2);
  const titles: string[] = page.items.map((product) => product.title);
  void titles;
});

// ============================================================
// ЗАДАНИЕ 4 (ограничение): cheapest возвращает самый дешёвый элемент
// (или undefined для пустого массива). Подходит любой T с числовым
// price, и возвращается именно T — чтобы у результата был title.
// ============================================================
function cheapest(items: { price: number }[]): { price: number } | undefined {
  // YOUR CODE HERE — сигнатура и тело
  return items[0];
}
show('Задание 4:', cheapest(products)?.title);
// ожидается: "Кружка"
show('Задание 4:', cheapest([]) === undefined);
// ожидается: true
typeChecks(() => {
  // @ts-expect-error — у строк нет price
  cheapest(['a']);
});

// ============================================================
// ЗАДАНИЕ 5 (keyof): pluck собирает значения одного поля из всех
// объектов. Ключ должен быть настоящим ключом T, а тип результата —
// массивом типа этого поля.
// ============================================================
function pluck(items: object[], key: string): unknown[] {
  // YOUR CODE HERE — сигнатура и тело
  return [];
}
show('Задание 5:', [pluck(products, 'title'), pluck(products, 'price')]);
// ожидается: [["Чайник","Лопата","Кружка"],[1500,900,350]]
typeChecks(() => {
  const titles: string[] = pluck(products, 'title');
  // @ts-expect-error — опечатка в ключе
  pluck(products, 'titel');
  void titles;
});

// ============================================================
// ЗАДАНИЕ 6 (уберите any): Функция работает, но из-за any результат
// не типизирован: опечатка ниже tsc не ловит. Замените все четыре any
// (три в сигнатуре, одно в теле) на параметр типа, остальное не трогать.
// Record — см. demo, п. 3.
// ============================================================
/* eslint-disable @typescript-eslint/no-explicit-any -- уберите вместе с any */
function groupBy(
  items: any[],
  getKey: (item: any) => string,
): Record<string, any[]> {
  // YOUR CODE HERE — только типы
  const groups: Record<string, any[]> = {};
  for (const item of items) {
    const key = getKey(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
const byCategory = groupBy(products, (product) => product.category);
show(
  'Задание 6:',
  byCategory['кухня'].map((product) => product.title),
);
// ожидается: ["Чайник","Кружка"]
typeChecks(() => {
  // @ts-expect-error — опечатка: titel
  void byCategory['сад'][0].titel;
});

// ============================================================
// ЗАДАНИЕ 7 (объясните в комментарии): Одной-двумя фразами: чем
// last<T>(items: T[]) из задания 1 лучше варианта с any и лучше
// варианта с unknown?
// ============================================================
/*
  YOUR ANSWER HERE:
  ...
*/

// ============================================================
// ЗАДАНИЕ 8 (сложнее, Promise<T>): withTimeout ждёт промис, но не
// дольше ms: не успел — reject с new Error('таймаут'). Тип результата
// должен совпадать с типом промиса. Подсказка — Promise.race из 1.5.
// ============================================================
const delay = <T>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

function withTimeout(promise: Promise<unknown>, ms: number): Promise<unknown> {
  // YOUR CODE HERE — сигнатура и тело
  return promise;
}
withTimeout(delay(10, 'быстро'), 100).then((value) =>
  show('Задание 8:', value),
);
// ожидается: "быстро"
withTimeout(delay(100, 'медленно'), 10).then(
  (value) => show('Задание 8:', value),
  (error: unknown) =>
    show('Задание 8:', error instanceof Error ? error.message : error),
);
// ожидается: "таймаут"
typeChecks(() => {
  withTimeout(delay(10, 42), 100).then((value) => {
    const n: number = value;
    void n;
  });
});

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): В PR пришло:
//   function printAll<T>(items: T[]): void {
//     items.forEach((item) => console.log(item));
//   }
// Одной-двумя фразами: нужен ли здесь generic и что бы вы написали
// вместо него? Сошлитесь на правило из demo, п. 2.
// ============================================================
/*
  YOUR ANSWER HERE:
  ...
*/
