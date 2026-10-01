/*
  Блок 1.8 · Тема 3: типизированные функции — теория

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/05_functions_typed.demo.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

// ------------------------------------------------------------
// 1. Параметры и возвращаемый тип
// ------------------------------------------------------------
// Параметры аннотируем всегда. Возвращаемый тип tsc выводит сам, но у
// функции, которой пользуются другие (экспорт, утилита, API-слой), его
// пишут явно. WHY: тогда ошибка в теле («вернули не то») всплывает
// здесь, в функции, а не в десяти местах вызова.
function formatPrice(amount: number, currency: string): string {
  return `${amount} ${currency}`;
}
show('1. явный тип:', formatPrice(1500, '₽')); // "1500 ₽"

typeChecks(() => {
  // @ts-expect-error — аргументов меньше, чем параметров
  formatPrice(1500);
});

// ------------------------------------------------------------
// 2. Необязательные параметры и значения по умолчанию
// ------------------------------------------------------------
// title?: string — можно не передать, внутри это string | undefined.
// percent = 10   — тип выводится из значения (number), сам параметр
//                  тоже становится необязательным при вызове.
function greet(name: string, title?: string): string {
  return title === undefined
    ? `Здравствуйте, ${name}`
    : `Здравствуйте, ${title} ${name}`;
}
function discount(price: number, percent = 10): number {
  return price - (price * percent) / 100;
}
show('2. необязательные:', [
  greet('Иван'),
  greet('Иван', 'д-р'),
  discount(1000),
  discount(1000, 25),
]);
// ["Здравствуйте, Иван","Здравствуйте, д-р Иван",900,750]

// ------------------------------------------------------------
// 3. Rest-параметры
// ------------------------------------------------------------
// ...values: number[] — любое количество аргументов, внутри — массив.
function maxOf(...values: number[]): number {
  return values.length === 0 ? 0 : Math.max(...values);
}
show('3. rest:', [maxOf(3, 9, 4), maxOf()]); // [9,0]

// ------------------------------------------------------------
// 4. Тип функции и колбэки
// ------------------------------------------------------------
// Тип функции записывается стрелкой: (параметры) => результат.
type Formatter = (value: number) => string;

const asRubles: Formatter = (value) => `${value} ₽`; // value: number выведен из Formatter
const asPercent: Formatter = (value) => `${value}%`;

// Колбэк в параметре — то же самое, просто без отдельного имени типа.
function formatAll(
  values: number[],
  format: (value: number) => string,
): string[] {
  return values.map(format);
}
show('4. колбэк:', [formatAll([1, 2], asRubles), formatAll([5], asPercent)]);
// [["1 ₽","2 ₽"],["5%"]]

// void в типе колбэка — «результат не используется», а не «обязан
// вернуть undefined». Поэтому сюда подходит и функция, что-то возвращающая.
function forEachItem(
  items: string[],
  callback: (item: string, index: number) => void,
): void {
  items.forEach((item, index) => callback(item, index));
}
const collected: string[] = [];
forEachItem(['а', 'б'], (item, index) => collected.push(`${index}:${item}`)); // push возвращает число — ок
show('4. void-колбэк:', collected); // ["0:а","1:б"]

// Чего НЕ писать в типе колбэка:
//   Function            — то же any для функций: вызвать можно с любыми
//                         аргументами, результат any, tsc ничего не проверит;
//   (data: any) => void — внутри колбэка data без проверок, опечатка
//                         в поле (data.titel) пройдёт молча.
// Вместо них — конкретная стрелка с конкретными типами, как в Formatter.

// ------------------------------------------------------------
// 5. Функция-предикат (type guard): value is T
// ------------------------------------------------------------
// Обычная функция с boolean тип не сужает. Возвращаемый тип
// value is Product говорит tsc: «если вернула true — это Product».
interface Product {
  title: string;
  price: number;
}

function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number'
  );
}

const mixed: unknown[] = [
  { title: 'Чайник', price: 1500 },
  'мусор',
  { title: 'Без цены' },
  null,
];
const products = mixed.filter(isProduct); // тип: Product[], а не unknown[]
show(
  '5. guard:',
  products.map((p) => p.title),
); // ["Чайник"]

// ------------------------------------------------------------
// 6. never: функция, которая не возвращается
// ------------------------------------------------------------
// Всегда бросает → возвращаемый тип never. После её вызова tsc
// считает код недостижимым и сужает тип дальше.
function fail(message: string): never {
  throw new Error(message);
}
function parsePositive(text: string): number {
  const n = Number(text);
  if (!(n > 0)) fail(`не положительное число: ${text}`);
  return n;
}
show('6. never:', parsePositive('42')); // 42
try {
  parsePositive('-1');
} catch (error) {
  // error в catch — unknown: бросить можно что угодно, не только Error.
  show('6. never:', error instanceof Error ? error.message : String(error));
} // "не положительное число: -1"

// ------------------------------------------------------------
// 7. Перегрузки (overloads) — когда тип результата зависит от аргумента
// ------------------------------------------------------------
// Несколько сигнатур без тела + одна реализация. Снаружи видны только
// сигнатуры, реализация обязана подходить под все.
function toggle(value: string): number;
function toggle(value: number): string;
function toggle(value: string | number): string | number {
  return typeof value === 'string' ? Number(value) : String(value);
}
const asNumber = toggle('7'); //  тип number
const asString = toggle(7); //    тип string
show('7. overloads:', [asNumber + 1, asString + '!']); // [8,"7!"]

/*
  Для любопытных:
  - Перегрузки — редкий инструмент: часто union в параметре или
    generic (тема 4) решают задачу проще.
  - Можно типизировать и this внутри функции: function f(this: Window).
    В React-коде почти не встречается.
*/
