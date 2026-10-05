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

// Сортировка с колбэком-компаратором — частый случай колбэка.
// Проблема: sort меняет ИСХОДНЫЙ массив, а не возвращает новый.
//   words.sort(...) — и сам words уже переставлен у всех, кто его держит.
// Решение: сначала копия [...words], потом sort по копии.
// Разбор компаратора (a, b) => a.length - b.length:
//   результат < 0 — a встаёт раньше b, > 0 — позже, 0 — порядок не важен.
//   Вычитание «a минус b» даёт сортировку по возрастанию.
function sortedByLength(words: string[]): string[] {
  return [...words].sort((a, b) => a.length - b.length);
}
const words = ['арбуз', 'кот', 'слон'];
show('4. sort с копией:', [sortedByLength(words), words]);
// [["кот","слон","арбуз"],["арбуз","кот","слон"]] — исходный не изменился
// Запомнить: нужен новый отсортированный массив — [...list].sort(...).

// Соединяем колбэк и сортировку.
// Проблема: sortedByLength умеет сортировать только по длине. Захотим
// по другому признаку — придётся писать новую функцию.
// Решение: признак сортировки передаёт тот, кто вызывает, — колбэком
// getKey. Он получает элемент и возвращает число, по которому сортируем.
function sortedBy(
  words: string[],
  getKey: (word: string) => number, // тип колбэка — как format в formatAll
): string[] {
  return [...words].sort((a, b) => getKey(a) - getKey(b));
}
show(
  '4. sort с колбэком:',
  sortedBy(words, (word) => word.length),
); // ["кот","слон","арбуз"]
// Разбор строки с sort:
//   [...words]           — копия, исходный не трогаем (как выше);
//   getKey(a), getKey(b) — вызываем колбэк: «какое число у a, какое у b»;
//   getKey(a) - getKey(b) — то же вычитание, что в sortedByLength,
//                           только числа теперь даёт колбэк.
// Запомнить: колбэк можно вызывать внутри другого колбэка — здесь
// getKey вызывается внутри компаратора sort.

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
// 5. Union в параметре: принимаем «то или другое»
// ------------------------------------------------------------
// Проблема: номер заказа приходит то числом (42), то строкой ('ab-7').
// Напишем id: number — строку не передать. Напишем string | number —
// передать можно, но сразу вызвать строковый метод нельзя: вдруг число.
typeChecks(() => {
  const shout = (id: string | number): string =>
    // @ts-expect-error — у number нет toUpperCase, а id может быть числом
    id.toUpperCase();
  void shout;
});

// Решение: сначала обычной JS-проверкой typeof узнаём, что пришло.
// tsc читает эту проверку и внутри каждой ветки знает точный тип.
function formatId(id: string | number): string {
  if (typeof id === 'number') {
    return `#${id}`; //      здесь id: number
  }
  return id.toUpperCase(); // здесь id: string — число уже ушло в return выше
}
show('5. union:', [formatId(42), formatId('ab-7')]); // ["#42","AB-7"]
// Запомнить: параметр string | number — внутри сначала typeof,
// потом в каждой ветке работаем со своим типом.

// ------------------------------------------------------------
// 6. Intersection в параметре и в результате: «и то, и другое»
// ------------------------------------------------------------
// Проблема: функции нужен объект, у которого есть и id, и price.
// Типы WithId и WithPrice уже есть — заводить третий с теми же полями
// не хочется.
type WithId = { id: number };
type WithPrice = { price: number };

// Решение: в параметре пишем WithId & WithPrice — как Order в теме 2.
function priceTag(item: WithId & WithPrice): string {
  return `#${item.id}: ${item.price} ₽`;
}
show('6. intersection:', priceTag({ id: 7, price: 350 })); // "#7: 350 ₽"
typeChecks(() => {
  // @ts-expect-error — нет price: не хватает одной из частей
  priceTag({ id: 7 });
});

// То же в результате: функция получила WithId, добавила price —
// вернула WithId & WithPrice. { ...item, price } — копия item плюс
// поле price (spread из Блока 1.4).
function addPrice(item: WithId, price: number): WithId & WithPrice {
  return { ...item, price };
}
show('6. intersection:', addPrice({ id: 7 }, 350)); // {"id":7,"price":350}
// Запомнить: A & B — «нужны поля и A, и B», в параметре и в результате.

/*
  Для любопытных (это темы следующих блоков, сейчас не нужны):
  - Перегрузки: несколько сигнатур одной функции, когда тип результата
    зависит от аргумента. Редкий инструмент.
  - Функция, которая всегда бросает ошибку, имеет тип результата never.
  - Функция-предикат (item is T), сужение через in и instanceof —
    Блок 2.1.
*/
