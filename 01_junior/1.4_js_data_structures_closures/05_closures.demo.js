/*
  Блок 1.4 · Тема 3: Замыкания

  ГЛАВНАЯ ИДЕЯ: функция в JS запоминает не значения, а МЕСТО, где она была
  создана. Пока живёт функция — живёт и её лексическое окружение, даже если
  внешняя функция давно завершилась. Это и есть замыкание.

  Формально: замыкание = функция + ссылка на область видимости, в которой
  она объявлена. Практически: это механизм, на котором держатся приватные
  данные, фабрики функций, мемоизация, debounce/throttle — и все хуки
  React (useState хранит состояние ровно так же).

  Ключевая проверка понимания: замыкание захватывает ПЕРЕМЕННУЮ, а не её
  значение на момент создания. Раздел 4 показывает, к чему это приводит.

  КАК ЗАПУСТИТЬ: node 05_closures.demo.js
*/

'use strict';

// ============================================================
// 1. МИНИМАЛЬНЫЙ ПРИМЕР
// ============================================================

console.log('--- 1. Что это такое ---');

function makeCounter() {
  let count = 0;              // локальная переменная makeCounter

  return function increment() {
    count += 1;               // функция обращается к переменной РОДИТЕЛЯ
    return count;
  };
}

const counter = makeCounter();
console.log(counter(), counter(), counter()); // 1 2 3

/*
  WHY count не обнуляется: makeCounter завершилась, но её локальная
  переменная не была удалена сборщиком мусора — на неё ссылается
  возвращённая функция. Область видимости продолжает жить, пока жива
  функция.
*/

// Каждый вызов фабрики создаёт НОВОЕ, независимое окружение:
const counterA = makeCounter();
const counterB = makeCounter();
console.log(counterA(), counterA(), counterB()); // 1 2 1

// ============================================================
// 2. ПРИВАТНОЕ СОСТОЯНИЕ
// ============================================================

console.log('\n--- 2. Приватность ---');

function createBankAccount(initial = 0) {
  let balance = initial;      // недоступна снаружи никаким способом

  return {
    deposit(amount) {
      if (amount <= 0) return balance;
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) return 'недостаточно средств';
      balance -= amount;
      return balance;
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createBankAccount(100);
console.log(account.deposit(50));    // 150
console.log(account.withdraw(500));  // 'недостаточно средств'
console.log(account.getBalance());   // 150
console.log(account.balance);        // undefined — снаружи поля просто нет

/*
  Это модульный паттерн: наружу выставлен только интерфейс, данные внутри.
  До появления #private-полей в классах — единственный способ инкапсуляции
  в JS. Сегодня оба варианта легальны.
*/

// ============================================================
// 3. ФАБРИКИ И ЧАСТИЧНОЕ ПРИМЕНЕНИЕ
// ============================================================

console.log('\n--- 3. Фабрики ---');

const makeMultiplier = (factor) => (n) => n * factor;
const double = makeMultiplier(2);
const triple = makeMultiplier(3);
console.log(double(10), triple(10)); // 20 30

// Конфигурация «один раз» вместо передачи в каждый вызов
function createLogger(prefix) {
  return (message) => `[${prefix}] ${message}`;
}
const logApi = createLogger('API');
console.log(logApi('запрос ушёл'));

// Частичное применение: зафиксировать часть аргументов
const partial = (fn, ...fixed) => (...rest) => fn(...fixed, ...rest);
const greet = (greeting, name) => `${greeting}, ${name}!`;
const hello = partial(greet, 'Привет');
console.log(hello('Аня'));

// ============================================================
// 4. ГЛАВНАЯ ЛОВУШКА: ЗАХВАТ ПЕРЕМЕННОЙ, А НЕ ЗНАЧЕНИЯ
// ============================================================

console.log('\n--- 4. var в цикле ---');

// С var переменная ОДНА на весь цикл — все три функции смотрят на неё же
const withVar = [];
for (var i = 0; i < 3; i += 1) {
  withVar.push(() => i);
}
console.log(withVar.map((fn) => fn())); // [3, 3, 3] — цикл давно закончился

// С let на каждой итерации создаётся НОВАЯ привязка
const withLet = [];
for (let j = 0; j < 3; j += 1) {
  withLet.push(() => j);
}
console.log(withLet.map((fn) => fn())); // [0, 1, 2]

// Как это чинили до let — IIFE, создающая отдельную область на итерацию:
const withIife = [];
for (var k = 0; k < 3; k += 1) {
  withIife.push(((captured) => () => captured)(k));
}
console.log(withIife.map((fn) => fn())); // [0, 1, 2]

/*
  Это ровно тот же механизм, что даёт «устаревшее замыкание» (stale closure)
  в React: колбэк, созданный на одном рендере, видит переменные ТОГО
  рендера. Отсюда правила зависимостей useEffect/useCallback (Блок 1.10).
*/

// ============================================================
// 5. ПРАКТИЧЕСКИЕ ПАТТЕРНЫ НА ЗАМЫКАНИЯХ
// ============================================================

console.log('\n--- 5. Паттерны ---');

// 5.1 Мемоизация — кэш живёт в замыкании
function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log('из кэша:', key);
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}
const slowSquare = (n) => { for (let z = 0; z < 1e6; z += 1); return n * n; };
const fastSquare = memoize(slowSquare);
console.log(fastSquare(9), fastSquare(9));

// 5.2 Одноразовый вызов
function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (called) return result;
    called = true;
    result = fn(...args);
    return result;
  };
}
const init = once(() => { console.log('инициализация'); return 'готово'; });
console.log(init(), init()); // 'инициализация' печатается один раз

// 5.3 Генератор уникальных id
const makeIdGenerator = (prefix = 'id') => {
  let n = 0;
  return () => `${prefix}-${(n += 1)}`;
};
const nextId = makeIdGenerator('user');
console.log(nextId(), nextId());

// 5.4 Debounce — отложить вызов, пока события не прекратятся.
// Таймер и последний аргумент хранятся в замыкании. Реальное применение —
// поиск по вводу (Блок 1.12).
function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}
const search = debounce((query) => console.log('ищем:', query), 50);
search('к'); search('кл'); search('клав'); // выполнится только последний

// ============================================================
// 6. ЦЕПОЧКА ОБЛАСТЕЙ ВИДИМОСТИ
// ============================================================

console.log('\n--- 6. Scope chain ---');

const globalVar = 'глобальная';

function outer() {
  const outerVar = 'внешняя';

  function middle() {
    const middleVar = 'средняя';

    function inner() {
      // Поиск идёт снизу вверх: своя область → middle → outer → модуль.
      // Останавливается на первом совпадении — поэтому вложенная
      // переменная с тем же именем «затеняет» внешнюю (shadowing).
      return [globalVar, outerVar, middleVar].join(' → ');
    }
    return inner();
  }
  return middle();
}
console.log(outer());

// Затенение:
const shadowed = 'внешняя';
function shadowDemo() {
  const shadowed = 'внутренняя';
  return shadowed;
}
console.log(shadowDemo(), shadowed);

// ============================================================
// 7. КОГДА ЗАМЫКАНИЕ — ЭТО УТЕЧКА
// ============================================================

console.log('\n--- 7. Осторожно ---');

/*
  Замыкание удерживает ВСЮ область видимости, а не только использованную
  переменную. Если в ней лежит что-то тяжёлое (большой массив, DOM-узел),
  оно не будет собрано, пока жива функция.

  Практика:
    — не держать ссылки на обработчики дольше, чем нужно
      (removeEventListener, clearInterval, cleanup в useEffect);
    — если из большого объекта нужен один флаг — захватывать флаг,
      а не весь объект.
*/
function leaky() {
  const huge = new Array(1e6).fill('данные'); // удерживается целиком
  return () => huge.length;
}
function tidy() {
  const huge = new Array(1e6).fill('данные');
  const size = huge.length;                    // захватываем только число
  return () => size;
}
console.log(leaky()(), tidy()());

/*
  МИНИ-ШПАРГАЛКА

  ОПРЕДЕЛЕНИЕ:
    замыкание = функция + область видимости, где она была СОЗДАНА
    захватывается ПЕРЕМЕННАЯ, а не её значение на тот момент
    каждый вызов фабрики создаёт независимое окружение

  ЗАЧЕМ НА ПРАКТИКЕ:
    приватное состояние (модульный паттерн)
    фабрики функций и частичное применение
    memoize / once / debounce / throttle
    генераторы id, счётчики
    хуки React — тот же механизм

  ЛОВУШКИ:
    var в цикле → все колбэки видят последнее значение (let чинит)
    stale closure — колбэк помнит переменные своего рендера
    удержание тяжёлых объектов → утечка памяти

  ОБЛАСТИ ВИДИМОСТИ:
    поиск снизу вверх, останавливается на первом совпадении
    вложенное имя затеняет внешнее (shadowing)

  ОЖИДАЕМЫЙ ВЫВОД: запусти `node 05_closures.demo.js`. Ключевые строки —
  раздел 4: [3,3,3] против [0,1,2]. Если понятно, почему var даёт три
  тройки, тема усвоена.
*/
