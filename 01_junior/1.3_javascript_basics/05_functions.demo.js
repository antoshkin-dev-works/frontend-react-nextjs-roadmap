/*
  Блок 1.3 · Тема 3: Функции (объявления, выражения, стрелочные)

  ГЛАВНАЯ ИДЕЯ: в JS функция — это обычное значение. Её можно положить в
  переменную, передать аргументом, вернуть из другой функции и хранить в
  массиве. Отсюда весь функциональный стиль языка (колбэки, map/filter,
  хуки React) — и отсюда же три вещи, которые надо развести в голове:
    1) КАК объявлена функция → когда она доступна (hoisting);
    2) ЧТО такое this внутри неё → и почему у стрелочной его нет;
    3) КАК передаются аргументы → значения по копии, объекты по ссылке.

  КАК ЗАПУСТИТЬ: node 05_functions.demo.js
*/

'use strict';

// ============================================================
// 1. ТРИ СПОСОБА ОБЪЯВИТЬ
// ============================================================

console.log('--- 1. Способы объявления ---');

// Function declaration — всплывает ЦЕЛИКОМ: можно вызвать до объявления.
console.log(sum(2, 3)); // 5 — работает, хотя объявление ниже
function sum(a, b) {
  return a + b;
}

// Function expression — в переменную. Всплывает только объявление
// переменной, поэтому до этой строки — TDZ (как у let из темы 1).
const multiply = function (a, b) {
  return a * b;
};
console.log(multiply(2, 3));

// Arrow function — короткая запись выражения. Тоже expression, тоже TDZ.
const divide = (a, b) => a / b;      // неявный return для одного выражения
const square = (n) => n * n;         // одна скобка вокруг аргумента — стиль
const makeUser = (name) => ({ name }); // объект возвращаем в скобках,
//   иначе { } будет прочитан как тело функции, а не как объект
console.log(divide(10, 2), square(4), makeUser('Аня'));

const withBody = (a, b) => {
  const result = a + b;
  return result;  // с фигурными скобками return обязателен
};
console.log(withBody(1, 2));

/*
  ЧТО ВЫБИРАТЬ НА ПРАКТИКЕ:
    — стрелочные для колбэков и коротких утилит (по умолчанию);
    — declaration для «настоящих» именованных функций уровня модуля:
      их видно в стеке ошибок и не важен порядок объявления;
    — метод объекта, которому нужен this, — НЕ стрелочный (раздел 4).
*/

// ============================================================
// 2. АРГУМЕНТЫ
// ============================================================

console.log('\n--- 2. Аргументы ---');

// Значения по умолчанию. Срабатывают ТОЛЬКО на undefined, не на null и не
// на любое falsy — это важное отличие от старого `x = x || default`.
function greet(name = 'Гость', greeting = 'Привет') {
  return `${greeting}, ${name}!`;
}
console.log(greet());
console.log(greet(undefined, 'Здравствуйте')); // дефолт сработал
console.log(greet(null));                      // 'Привет, null!' — не сработал

// Значение по умолчанию вычисляется при каждом вызове и может ссылаться
// на предыдущие параметры:
function makeId(prefix = 'id', suffix = prefix.length) {
  return `${prefix}-${suffix}`;
}
console.log(makeId(), makeId('user'));

// Rest — «все остальные аргументы» в НАСТОЯЩИЙ массив. Всегда последний.
function total(...prices) {
  let acc = 0;
  for (const price of prices) acc += price;
  return acc;
}
console.log(total(10, 20, 30));

// Spread — разложить массив обратно в аргументы
const prices = [5, 15, 25];
console.log(total(...prices));

/*
  arguments — псевдомассив, доступный в обычных функциях (не в стрелочных).
  Легаси: у него нет методов массива и он мешает оптимизации. В новом коде
  всегда rest-параметр.
*/

// Объект как именованные аргументы — приём против «булевых параметров»,
// смысл которых не виден на месте вызова:
//   createUser('Аня', true, false)   ← что такое true и false?
function createUser({ name, isAdmin = false, notify = true } = {}) {
  return { name, isAdmin, notify };
}
console.log(createUser({ name: 'Аня', isAdmin: true }));

// ============================================================
// 3. ПЕРЕДАЧА АРГУМЕНТОВ: КОПИЯ ПРОТИВ ССЫЛКИ
// ============================================================

console.log('\n--- 3. Копия против ссылки ---');

function tryReassign(value, obj) {
  value = 999;          // меняем ЛОКАЛЬНУЮ копию — снаружи не видно
  obj.count = 999;      // меняем объект ПО ССЫЛКЕ — видно снаружи
  obj = { count: 0 };   // переприсваиваем локальную ссылку — не видно
}
let num = 1;
const box = { count: 1 };
tryReassign(num, box);
console.log(num, box.count); // 1 999

/*
  WHY: в JS аргументы всегда передаются по значению — просто для объекта
  «значение» и есть ссылка. Поэтому изменить содержимое можно, а подменить
  сам объект для вызывающей стороны — нельзя.

  ПРАКТИКА: функция, которая молча мутирует переданный объект, — источник
  трудноуловимых багов. Чистая функция возвращает НОВЫЙ объект:
*/
const addItemBad = (cart, item) => { cart.items.push(item); return cart; };
const addItemGood = (cart, item) => ({ ...cart, items: [...cart.items, item] });

const cart = { items: ['книга'] };
const nextCart = addItemGood(cart, 'ручка');
console.log(cart.items.length, nextCart.items.length); // 1 2 — оригинал цел

// ============================================================
// 4. THIS И ПОЧЕМУ СТРЕЛКА ВЕДЁТ СЕБЯ ИНАЧЕ
// ============================================================

console.log('\n--- 4. this ---');

/*
  У обычной функции this определяется В МОМЕНТ ВЫЗОВА — тем, что стоит
  слева от точки. У стрелочной своего this нет вообще: она берёт его из
  окружающей области видимости в момент СОЗДАНИЯ и уже не меняет.
*/

const counter = {
  count: 0,
  incrementRegular() {
    this.count += 1;      // this === counter
    return this.count;
  },
  incrementArrow: () => {
    // this здесь — НЕ counter, а this внешней области (в модуле — {} или
    // undefined). Поэтому методы объектов стрелками не пишут.
    return typeof this;
  },
};
console.log(counter.incrementRegular()); // 1
console.log(counter.incrementArrow());   // 'object' (не counter!)

// Классическая ловушка: метод, переданный как колбэк, теряет this
const detached = counter.incrementRegular;
try {
  detached(); // this === undefined в strict mode
} catch (err) {
  console.log('потерянный this:', err.constructor.name); // TypeError
}
// Решения: bind, стрелка-обёртка, или стрелочный метод в классе
const bound = counter.incrementRegular.bind(counter);
console.log(bound()); // 2
console.log(counter.incrementRegular.call({ count: 100 })); // 101 — подмена this

/*
  И наоборот — внутри колбэка стрелка СПАСАЕТ:
    setTimeout(function () { this.count }, 0)  ← this потерян
    setTimeout(() => { this.count }, 0)        ← this из окружения, всё ок
  Ровно поэтому в React-компонентах колбэки почти всегда стрелочные.
*/

// ============================================================
// 5. ФУНКЦИЯ КАК ЗНАЧЕНИЕ
// ============================================================

console.log('\n--- 5. Функции высшего порядка ---');

// Функция-аргумент (колбэк)
function repeat(times, action) {
  for (let i = 0; i < times; i += 1) action(i);
}
repeat(3, (i) => console.log('шаг', i));

// Функция-результат — фабрика функций (полноценно разбирается в Блоке 1.4)
function makeMultiplier(factor) {
  return (n) => n * factor;
}
const double = makeMultiplier(2);
console.log(double(21));

// Функции в структуре данных — та же замена switch, но с логикой
const operations = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
};
console.log(operations['+'](2, 3));

// ЛОВУШКА ВЫЗОВА: скобки вызывают функцию НЕМЕДЛЕННО.
//   setTimeout(sayHi(), 100)   — вызовется сразу, в таймер уйдёт результат
//   setTimeout(sayHi, 100)     — передана сама функция, верно
//   setTimeout(() => sayHi('Аня'), 100) — нужны аргументы → обёртка

// ============================================================
// 6. РЕКУРСИЯ
// ============================================================

console.log('\n--- 6. Рекурсия ---');

// Базовый случай обязателен, иначе RangeError: Maximum call stack exceeded
function countdown(n) {
  if (n <= 0) return ['пуск'];
  return [n, ...countdown(n - 1)];
}
console.log(countdown(3).join(' → '));

// Уместна там, где данные сами рекурсивны (дерево, вложенные комментарии):
function countNodes(node) {
  if (!node) return 0;
  let count = 1;
  for (const child of node.children ?? []) count += countNodes(child);
  return count;
}
console.log(countNodes({ children: [{ children: [{}] }, {}] })); // 4

/*
  МИНИ-ШПАРГАЛКА

  ОБЪЯВЛЕНИЕ:
    function f() {}          — declaration, всплывает целиком
    const f = function () {} — expression, TDZ до строки объявления
    const f = () => {}       — arrow, TDZ, нет своего this/arguments
    const f = (n) => n * 2   — неявный return
    const f = () => ({ a: 1 })— объект в скобках

  АРГУМЕНТЫ:
    (a = 1)                  — дефолт срабатывает только на undefined
    (...rest)                — настоящий массив, всегда последний
    f(...arr)                — spread на вызове
    ({ name, flag = false })  — именованные аргументы вместо булевых
    примитив — копия, объект — по ссылке (мутация видна снаружи)

  THIS:
    обычная функция — this определяется в момент вызова
    стрелочная      — берёт this из окружения, не меняется
    методы объекта — обычные; колбэки — стрелочные
    bind / call / apply — явная привязка this

  ФУНКЦИЯ КАК ЗНАЧЕНИЕ:
    колбэки, фабрики, словари функций
    передавать `f`, а не `f()`

  ОЖИДАЕМЫЙ ВЫВОД: запусти `node 05_functions.demo.js`. Ключевые места для
  сверки — раздел 4: incrementArrow печатает 'object', а не 1, и
  detached() падает с TypeError. Оба «странных» результата — точка темы.
*/
