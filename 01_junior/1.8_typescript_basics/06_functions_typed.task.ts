/*
  Блок 1.8 · Тема 3: типизированные функции — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда node печатает ровно ожидаемое И tsc по папке не показывает
  ошибок в этом задании (включая «Unused '@ts-expect-error'»).

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/06_functions_typed.task.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
  Всё решается материалом 05_functions_typed.demo.ts.
  Карта (задание ← пункт demo): з.1–2 ← п. 2; з.3 ← п. 3; з.4 ← п. 4;
  з.5 ← п. 4 (sortedBy — сортировка с колбэком); з.6 ← п. 5; з.7 ← п. 1;
  з.8 ← п. 6 (addPrice); з.9 ← п. 4 («чего НЕ писать»).
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

// ============================================================
// ЗАДАНИЕ 1 (точные строки): Фамилия необязательна. Сделайте last
// необязательным параметром и верните ровно 'Иван' или 'Иван Петров' —
// без лишних пробелов и без 'undefined'.
// ============================================================
function fullName(first: string, last?: string): string {
  return last === undefined ? first : `${first} ${last}`;
}
show('Задание 1:', [fullName('Иван'), fullName('Иван', 'Петров')]);
// ожидается: ["Иван","Иван Петров"]

// ============================================================
// ЗАДАНИЕ 2 (значение по умолчанию): Сколько страниц нужно для total
// элементов, если на странице perPage штук (по умолчанию 20)?
// Аннотируйте параметры и возвращаемый тип.
// ============================================================
function pageCount(total: number, perPage: number = 20): number {
  return Math.ceil(total / perPage);
}
show('Задание 2:', [pageCount(45), pageCount(45, 10), pageCount(0)]);
// ожидается: [3,5,0]
typeChecks(() => {
  // @ts-expect-error — perPage строкой не принимается
  pageCount(45, '10');
});

// ============================================================
// ЗАДАНИЕ 3 (rest + на чём сломается): Среднее любого количества
// чисел. Без аргументов — 0 (а не NaN).
// ============================================================
function average(...others: number[]): number {
  // параметры тоже ваши
  const sum = others.reduce((acc, num) => {
    acc += num;
    return acc;
  }, 0);
  return others.length === 0 ? 0 : sum / others.length;
}
show('Задание 3:', [average(2, 4, 9), average(5)]);
// ожидается: [5,5]
show('Задание 3:', average());
// ожидается: 0

// ============================================================
// ЗАДАНИЕ 4 (тип функции): Опишите тип Validator — функция, которая
// принимает строку и возвращает boolean. Напишите два валидатора этого
// типа: notEmpty (строка не пустая) и hasAt (есть символ '@'),
// и validateAll — true, только если ВСЕ валидаторы вернули true.
// ============================================================
type Validator = (value: string) => boolean;

const notEmpty: Validator = (value) => value !== '';
const hasAt: Validator = (value) => value.includes('@');

function validateAll(value: string, validators: Validator[]): boolean {
  return validators.every((validator) => validator(value));
}
show('Задание 4:', [
  validateAll('a@b.ru', [notEmpty, hasAt]),
  validateAll('ab.ru', [notEmpty, hasAt]),
  validateAll('', [notEmpty]),
]);
// ожидается: [true,false,false]
typeChecks(() => {
  // @ts-expect-error — валидатор принимает строку, а не число
  const byLength: Validator = (value: number) => value > 0;
  void byLength;
});

// ============================================================
// ЗАДАНИЕ 5 (колбэк): sortBy возвращает НОВЫЙ массив, отсортированный
// по возрастанию числа, которое возвращает getKey. Исходный не менять.
// Типизируйте getKey и допишите тело.
// ============================================================
interface Item {
  title: string;
  price: number;
  rating: number;
}
const items: Item[] = [
  { title: 'Чайник', price: 1500, rating: 4 },
  { title: 'Кружка', price: 350, rating: 5 },
  { title: 'Тостер', price: 2500, rating: 3 },
];

function sortBy(list: Item[], getKey: (item: Item) => number): Item[] {
  return [...list].sort((a, b) => getKey(a) - getKey(b));
}
show(
  'Задание 5:',
  sortBy(items, (item) => item.price).map((item) => item.title),
);
// ожидается: ["Кружка","Чайник","Тостер"]
show(
  'Задание 5:',
  sortBy(items, (item) => item.rating).map((item) => item.title),
);
// ожидается: ["Тостер","Чайник","Кружка"]
show(
  'Задание 5:',
  items.map((item) => item.title),
);
// ожидается: ["Чайник","Кружка","Тостер"]

// ============================================================
// ЗАДАНИЕ 6 (union в параметре): padLeft добавляет отступ слева.
// padding — либо число (столько пробелов добавить), либо строка (её и
// добавить). Подсказка: ' '.repeat(3) — строка из трёх пробелов.
// ============================================================
function padLeft(value: string, padding: number | string): string {
  if (typeof padding === 'number') {
    return ' '.repeat(padding) + value;
  }
  return padding + value;
}
show('Задание 6:', [padLeft('чай', 2), padLeft('чай', '→ ')]);
// ожидается: ["  чай","→ чай"]
typeChecks(() => {
  // @ts-expect-error — boolean в union не входит
  padLeft('чай', true);
});

// ============================================================
// ЗАДАНИЕ 7 (объясните в комментарии): tsc и так выводит возвращаемый
// тип. Зачем у функции, которую вызывают из других файлов, писать его
// явно? Одной-двумя фразами.
// ============================================================
/*
  Ответ (зачем явно писать возвращаемый тип):

  Это делают для того чтобы отловить ошибку в теле функции перед тем как кто то вызовет ее.

  Уточнение с ревью: важно, ГДЕ всплывёт ошибка.
  - Без явного типа tsc выводит его из того, что функция фактически
    вернула. Ошибка в теле молча меняет выведенный тип, и красными
    становятся места вызова в других файлах (или ничего, если тип
    случайно совпал).
  - С явным типом ошибка подсвечивается в одном месте — на неправильном
    return внутри функции. Явный тип — обещание «возвращаю вот это».
*/

// ============================================================
// ЗАДАНИЕ 8 (сложнее, intersection в результате): withContacts
// получает человека и его контакты и возвращает один объект со всеми
// полями. Исправьте возвращаемый тип и допишите тело — так, чтобы у
// результата было доступно и name, и email.
// ============================================================
type Person = { name: string };
type Contacts = { email: string };

function withContacts(person: Person, contacts: Contacts): Person & Contacts {
  // и возвращаемый тип тоже
  return { ...person, ...contacts };
}
const anna = withContacts({ name: 'Аня' }, { email: 'a@b.ru' });
show('Задание 8:', anna);
// ожидается: {"name":"Аня","email":"a@b.ru"}
typeChecks(() => {
  // Пока результат — просто Person, этой строке tsc не даст скомпилироваться.
  const email: string = anna.email;
  void email;
});

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): В PR пришло:
//   function onMessage(handler: Function) { ... }
//   onMessage((data: any) => console.log(data.titel));
// Одной-двумя фразами: что здесь не так и как бы вы типизировали
// handler, если сообщение — { title: string }?
// ============================================================
/*
  YOUR ANSWER HERE:
  ...
*/
