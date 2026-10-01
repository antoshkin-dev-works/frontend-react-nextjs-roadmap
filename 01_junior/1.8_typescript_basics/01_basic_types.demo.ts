/*
  Блок 1.8 · Тема 1: базовые типы — теория

  TypeScript = JavaScript + типы, которые проверяются ДО запуска.
  В рантайме типов нет: node стирает их и выполняет обычный JS.

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/01_basic_types.demo.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
  node ошибки типов НЕ видит — их показывает только tsc.
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

// ------------------------------------------------------------
// 0. Как в этом блоке проверяются типы: typeChecks + @ts-expect-error
// ------------------------------------------------------------
// Тело колбэка tsc проверяет, а node его никогда не вызывает. Поэтому
// внутри можно писать заведомо неверный код — он не упадёт в рантайме.
function typeChecks(checks: () => void): void {
  void checks;
}

// // @ts-expect-error говорит tsc: «на следующей строке ДОЛЖНА быть ошибка».
// Ошибки нет → tsc ругается сам: «Unused '@ts-expect-error' directive».
// WHY: положительная проверка («правильное принимается») пройдёт и со
// слишком широким типом. Отрицательная («неправильное отвергается») —
// нет. Это та же мысль, что «а на чём это сломается?», только для типов.

// ------------------------------------------------------------
// 1. Примитивы и аннотации
// ------------------------------------------------------------
const title: string = 'Чайник';
const price: number = 1500; // и целые, и дробные — один number
const inStock: boolean = true;
show('1. примитивы:', [title, price, inStock]); // ["Чайник",1500,true]

// ------------------------------------------------------------
// 2. Вывод типов (inference): аннотируйте параметры, а не всё подряд
// ------------------------------------------------------------
const qty = 2; // tsc сам вывел тип — аннотация тут шум
// Параметры функции tsc вывести не может — их аннотируем всегда.
// Без аннотации в strict-режиме: «Parameter 'a' implicitly has an 'any' type».
function multiply(a: number, b: number) {
  return a * b; // возвращаемый тип выведен: number
}
show('2. вывод:', multiply(price, qty)); // 3000

// const и let выводятся по-разному:
let mutableSize = 'M'; //   тип string — let можно переприсвоить любой строкой
const fixedSize = 'M'; //   тип 'M'    — литеральный тип, значение не изменится
show('2. let/const:', [mutableSize, fixedSize]); // ["M","M"]
mutableSize = 'L';
show('2. let после присваивания:', mutableSize); // "L"

typeChecks(() => {
  const counter = { n: 5 }; // тип поля выведен: n: number
  // @ts-expect-error — строку в number не присвоить
  counter.n = 'пять';
});

// ------------------------------------------------------------
// 3. Массивы и кортежи
// ------------------------------------------------------------
const prices: number[] = [100, 250]; // массив любой длины, все number
const point: [number, number] = [10, 20]; // кортеж: ровно 2, по позициям
const entry: [string, number] = ['Чайник', 1500]; // типы по позициям разные
show('3. массив/кортеж:', [prices, point, entry]);

typeChecks(() => {
  // @ts-expect-error — в кортеже ровно два элемента
  const bad: [number, number] = [1, 2, 3];
  void bad;
});

// ------------------------------------------------------------
// 4. Объектные типы, необязательные и readonly-поля
// ------------------------------------------------------------
// type — имя для типа (подробно type vs interface — тема 3).
type Product = {
  title: string;
  price: number;
  discount?: number; // необязательное: number | undefined
  readonly sku: string; // после создания не меняется
};

const kettle: Product = { title: 'Чайник', price: 1500, sku: 'K-1' };
show('4. объект:', kettle); // {"title":"Чайник","price":1500,"sku":"K-1"}

typeChecks(() => {
  // @ts-expect-error — лишнее/опечатанное поле: name вместо title
  const typo: Product = { name: 'Чайник', price: 1500, sku: 'K-2' };
  // @ts-expect-error — readonly-поле не переприсвоить
  kettle.sku = 'K-9';
  void typo;
});

// readonly для массива: запрещены мутирующие методы.
const tags: readonly string[] = ['кухня', 'новинка'];
typeChecks(() => {
  // @ts-expect-error — push нет у readonly string[]
  tags.push('скидка');
});
show('4. readonly:', tags); // ["кухня","новинка"]

// ------------------------------------------------------------
// 5. null и undefined в strict-режиме
// ------------------------------------------------------------
// strict включает strictNullChecks: null не «влезает» в string сам по
// себе. Если значение может отсутствовать, это пишут явно: string | null
// (знак | — объединение типов, подробно в теме 3).
function greet(name: string | null): string {
  if (name === null) return 'Привет, гость';
  return `Привет, ${name}`; // здесь tsc уже знает: name — string
}
show('5. null:', [greet('Аня'), greet(null)]); // ["Привет, Аня","Привет, гость"]

// ------------------------------------------------------------
// 6. any vs unknown, сужение (narrowing)
// ------------------------------------------------------------
// any выключает проверку: с ним можно всё, и tsc молчит. В своём коде —
// запрещён (ESLint: no-explicit-any).
// unknown — «что-то пришло, но что — неизвестно»: пользоваться можно
// только ПОСЛЕ проверки. Проверка сужает тип внутри ветки.
function describe(value: unknown): string {
  if (typeof value === 'string') return `строка из ${value.length} симв.`;
  if (typeof value === 'number') return `число ${value.toFixed(1)}`;
  if (Array.isArray(value)) return `массив из ${value.length} эл.`;
  return 'что-то другое';
}
show('6. unknown:', [
  describe('abc'),
  describe(2),
  describe([1]),
  describe(null),
]);
// ["строка из 3 симв.","число 2.0","массив из 1 эл.","что-то другое"]

typeChecks(() => {
  const data: unknown = 'текст';
  // @ts-expect-error — без проверки у unknown ничего вызвать нельзя
  data.toUpperCase();
});

// ------------------------------------------------------------
// 7. as const: самые узкие типы + тип из значения
// ------------------------------------------------------------
// as const делает массив readonly-кортежем литералов:
// readonly ['admin', 'editor', 'viewer'] вместо string[].
const ROLES = ['admin', 'editor', 'viewer'] as const;

// typeof ROLES — тип значения; [number] — «тип любого элемента».
// Итог: 'admin' | 'editor' | 'viewer'. Список ролей живёт в одном месте:
// добавили роль в массив — тип обновился сам.
type Role = (typeof ROLES)[number];

const myRole: Role = 'editor';
show('7. as const:', [ROLES, myRole]); // [["admin","editor","viewer"],"editor"]

typeChecks(() => {
  // @ts-expect-error — такой роли нет в ROLES
  const bad: Role = 'owner';
  void bad;
});

/*
  Для любопытных:
  - enum в этом блоке не используем: это не «просто тип», он генерирует
    JS-код, и node без флага его не запустит (erasableSyntaxOnly в
    tsconfig). Замена — union литералов или as const, как в п. 7.
  - never — тип «значения не бывает»: функция, которая всегда бросает,
    или ветка, до которой нельзя дойти. Встретится в файлах 03 и 05.
*/
