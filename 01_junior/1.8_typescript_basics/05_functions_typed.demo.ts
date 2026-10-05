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
// 5. Функция-предикат (type guard): item is T
// ------------------------------------------------------------
// Проблема: на полке два вида объектов — книги и фильмы (union из темы 2).
// Отберём книги обычной функцией, которая возвращает boolean. Книги-то
// она отберёт, но tsc об этом не узнает: тип результата так и останется
// Media[], и обратиться к pages (оно есть только у книг) нельзя.
interface Book {
  kind: 'book';
  title: string;
  pages: number;
}
interface Film {
  kind: 'film';
  title: string;
  minutes: number;
}
type Media = Book | Film;

const shelf: Media[] = [
  { kind: 'book', title: 'Нос', pages: 40 },
  { kind: 'film', title: 'Брат', minutes: 96 },
  { kind: 'book', title: 'Шинель', pages: 60 },
];

function isBookPlain(item: Media): boolean {
  return item.kind === 'book';
}
typeChecks(() => {
  const plainBooks = shelf.filter(isBookPlain); // тип: Media[]
  // @ts-expect-error — для tsc это всё ещё Media, а у Film нет pages
  plainBooks.map((book) => book.pages);
});

// Решение: та же самая проверка — меняется только возвращаемый тип:
// вместо boolean пишем item is Book.
function isBook(item: Media): item is Book {
  return item.kind === 'book';
}
const books = shelf.filter(isBook); // тип: Book[]
show(
  '5. guard:',
  books.map((book) => book.pages),
); // [40,60]

// Разбор:
//   boolean      — функция отвечает только «да / нет»;
//   item is Book — отвечает «да / нет» И сообщает tsc: «если да — это Book»;
//   filter умеет читать такой ответ и возвращает Book[], а не Media[].
// Тело функции — обычная проверка: ту же item.kind === 'book' вы писали
// в switch в теме 2. tsc ей верит на слово, так что проверка должна
// быть правильной.
// Запомнить: нужен filter, после которого tsc знает точный тип, —
// функция с возвращаемым типом item is Нужный_тип.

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
  if (Number.isNaN(n) || n <= 0) fail(`не положительное число: ${text}`);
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
// Проблема: function toggle(value: string | number): string | number —
// тогда и toggle('7') имеет тип string | number, и toggle('7') + 1
// не скомпилируется, хотя мы знаем, что там число.
// Решение: несколько сигнатур без тела + одна реализация. Снаружи видны
// только сигнатуры («строка → число», «число → строка»), реализация
// обязана подходить под все.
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
  - Guard для данных типа unknown (ответ сервера) проверяет каждое поле
    отдельно и выходит длинным. На практике для этого берут библиотеку
    валидации (Zod — Блок 2.10), руками такое пишут редко.
*/
