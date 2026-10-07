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
  з.3 ← п. 3б (Basket, toBasket); з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 1;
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
function last<T>(items: T[]): T | undefined {
  // и сигнатура тоже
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
function swap<A, B>([a, b]: [A, B]): [B, A] {
  // сигнатура и тело
  return [b, a];
}
const swapped = swap(['Чайник', 1500]);
show('Задание 2:', swapped);
// ожидается: [1500,"Чайник"]
typeChecks(() => {
  const typed: [number, string] = swapped;
  void typed;
});

// ============================================================
// ЗАДАНИЕ 3 (generic-тип с массивом + на чём сломается): Опишите тип
// Page<T> — { items: массив T; total: число всех элементов }. Это та же
// форма, что Basket<T> в п. 3б demo. Допишите paginate: страницы
// нумеруются с 1. За пределами списка — пустой items, а не ошибка.
// Проверку для такого случая допишите сами: страница 4 тех же данных.
// Подсказка: первый элемент страницы page — индекс (page - 1) * size;
// items.slice(start, end) — копия элементов с start до end (end не
// входит), за пределами массива — пустой [].
// ============================================================
type Page<T> = {
  items: T[];
  total: number;
};

function paginate<T>(items: T[], page: number, size: number): Page<T> {
  // сигнатура и тело
  const start = (page - 1) * size;

  return {
    items: items.slice(start, start + size),
    total: items.length,
  };
}
show('Задание 3:', paginate(['a', 'b', 'c', 'd', 'e'], 2, 2));
// ожидается: {"items":["c","d"],"total":5}
// show для страницы 4 тех же данных
show('Задание 3 (за пределами):', paginate(['a', 'b', 'c', 'd', 'e'], 4, 2));
// ожидается: {"items":[],"total":5}
typeChecks(() => {
  const page = paginate(products, 1, 2);
  const titles: string[] = page.items.map((product) => product.title);
  void titles;
});

// ============================================================
// ЗАДАНИЕ 4 (generic + замыкание): createHistory запоминает все
// значения, начиная с initial: push добавляет, all возвращает список.
// Сделайте функцию generic, чтобы история цен не принимала строки.
// ============================================================
function createHistory<T>(initial: T) {
  // сигнатура и тело
  const history: T[] = [initial];
  return {
    push: (value: T): void => {
      history.push(value);
    },
    all: (): T[] => [...history],
  };
}
const prices = createHistory(100);
prices.push(250);
show('Задание 4:', prices.all());
// ожидается: [100,250]
typeChecks(() => {
  // @ts-expect-error — история чисел, строку добавить нельзя
  prices.push('300');
});

// ============================================================
// ЗАДАНИЕ 5 (явный T): Ниже готовая createStore из demo, п. 4 — её не
// трогайте. Корзина стартует пустой и хранит товары (Product).
// Исправьте только строку с созданием cart.
// ============================================================
function createStore<T>(initial: T) {
  let value = initial;
  return {
    get: (): T => value,
    set: (next: T): void => {
      value = next;
    },
  };
}
const cart = createStore<Product[]>([]); // исправьте эту строку
cart.set([products[0]]);
show(
  'Задание 5:',
  cart.get().map((product) => product.title),
);
// ожидается: ["Чайник"]

// ============================================================
// ЗАДАНИЕ 6 (уберите any): Функция работает, но из-за any результат
// не типизирован: опечатка ниже tsc не ловит. Замените все три any
// (два в сигнатуре, одно в теле) на параметр типа, остальное не трогать.
// ============================================================

function repeat<T>(value: T, times: number): T[] {
  // только типы
  const result: T[] = [];
  for (let i = 0; i < times; i += 1) {
    result.push(value);
  }
  return result;
}

const kettles = repeat(products[0], 2);
show(
  'Задание 6:',
  kettles.map((product) => product.title),
);
// ожидается: ["Чайник","Чайник"]
typeChecks(() => {
  // @ts-expect-error — опечатка: titel
  void kettles[0].titel;
});

// ============================================================
// ЗАДАНИЕ 7 (объясните в комментарии): Одной-двумя фразами: чем
// last<T>(items: T[]) из задания 1 лучше варианта с any и лучше
// варианта с unknown?
// ============================================================
/*
  Ответ (чем last<T> лучше any и unknown):

  T лучше чем any и unknown, тем что оно получает тип из аргумента, и сохраняет его дальше, а any вообще отключает проверку, а unknown нужно дополнительно проверять.
*/

// ============================================================
// ЗАДАНИЕ 8 (сложнее, Promise<T>): retryOnce вызывает load; если промис
// отклонился — вызывает load ещё раз и возвращает уже его результат.
// Тип результата должен совпадать с типом, который даёт load.
// Подсказка: async/await и try/catch — Блок 1.5.
// ============================================================
let calls = 0;
const flaky = async (): Promise<string> => {
  calls += 1;
  if (calls === 1) throw new Error('сбой');
  return 'данные';
};

async function retryOnce<T>(load: () => Promise<T>): Promise<T> {
  // сигнатура и тело
  try {
    return await load();
  } catch {
    return await load();
  }
}
retryOnce(flaky).then(
  (value) => show('Задание 8:', [value, calls]),
  (error: unknown) =>
    show('Задание 8:', error instanceof Error ? error.message : error),
);
// ожидается: ["данные",2]
typeChecks(() => {
  void retryOnce(async () => 42).then((value) => {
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
  Ответ (нужен ли generic в printAll и что вместо него):

  Правило из п.2 гласит: generic нужен, когда T связывает минимум ДВА места, мы же получаем функцию, которая ничего не возвращает, а просто печатает результат проходясь по массиву из параметров, печатая его каждый элемент, я бы сказал что generic, здесь избыточен будет достаточно вполне unknown типа. printAll(items: unknown[]): void.
*/
