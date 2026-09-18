/*
  Блок 1.4 · Тема 2: Объекты, деструктуризация, spread/rest — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задания на
  «предскажи вывод» — сначала ответ в комментарий, потом запуск.

  КАК ЗАПУСТИТЬ: node 04_objects_destructuring.task.js
  Не подглядывайте в 03_objects_destructuring.demo.js, пока не попробуете.
*/

'use strict';

const response = {
  status: 200,
  data: {
    id: 42,
    title: 'Как верстать сетки',
    author: { name: 'Аня', email: 'anya@example.com' },
    tags: ['css', 'grid', 'layout'],
  },
};

// ============================================================
// ЗАДАНИЕ 1: Одной строкой достаньте status и data.title в переменные
// `status` и `title` (именно с такими именами).
// ============================================================
// YOUR CODE HERE

const {
  status,
  data: { title },
} = response;
console.log('Задание 1:', status, title);

// ============================================================
// ЗАДАНИЕ 2: Достаньте имя автора в переменную `authorName`, не создавая
// промежуточных переменных data и author.
// ============================================================
// YOUR CODE HERE

const {
  data: {
    author: { name: authorName },
  },
} = response;
console.log('Задание 2:', authorName);

// ============================================================
// ЗАДАНИЕ 3: Достаньте поле `error`, которого в ответе нет, со значением
// по умолчанию 'ошибок нет'. Затем проверьте: сработает ли этот дефолт,
// если в ответе будет error: null? Ответ — в комментарий.
// ============================================================
// YOUR CODE HERE

const { error = 'ошибок нет' } = response;
console.log('Задание 3:', error);
/*
  YOUR ANSWER HERE (сработает ли дефолт при null и почему):
  
  Нет, не сработает. При error: null в переменную попадёт null.

  Дефолты в деструктуризации срабатывают ТОЛЬКО на undefined —
  то есть когда ключа нет вообще или он явно равен undefined.
  null для деструктуризации — это полноценное значение,
  его подменять не на что.
*/

// ============================================================
// ЗАДАНИЕ 4: Соберите новый объект без поля `status` — не используя
// delete и не мутируя response. Одна строка деструктуризации.
// ============================================================

const { status: _omit, ...withoutStatus } = response; // YOUR CODE HERE
console.log('Задание 4:', Object.keys(withoutStatus ?? {})); // ['data']

// ============================================================
// ЗАДАНИЕ 5: Функция должна принимать объект и возвращать строку
// 'Как верстать сетки — Аня (0 лайков)'. Требования:
//   — деструктуризация прямо в параметрах;
//   — likes по умолчанию 0;
//   — вызов renderPost() БЕЗ аргумента не должен падать.
// ============================================================
function renderPost({
  title = 'без названия',
  author: { name } = { name: 'Вася' },
  likes = 0,
} = {}) {
  // YOUR CODE HERE
  return `${title} — ${name} (${likes} лайков)`;
}
console.log(
  'Задание 5:',
  renderPost({ title: 'Как верстать сетки', author: { name: 'Аня' } }),
  '|',
  renderPost(),
);

// ============================================================
// ЗАДАНИЕ 6: Работа с массивом через деструктуризацию.
// ============================================================
const coords = [10, 20, 30, 40];
// 6.1 — достаньте первые два в x и y
// YOUR CODE HERE
const [x, y] = coords;
// 6.2 — достаньте третий элемент в z, пропустив первые два
// YOUR CODE HERE
const [, , z] = coords;
// 6.3 — достаньте первый в head, остальные в tail
// YOUR CODE HERE
const [head, ...tail] = coords;
// 6.4 — поменяйте местами значения a и b без временной переменной
let a = 'первый';
let b = 'второй';
// YOUR CODE HERE
[a, b] = [b, a];
console.log('Задание 6:', a, b);

// ============================================================
// ЗАДАНИЕ 7: Слейте настройки: базовые + пользовательские, при этом
// пользовательские должны перекрывать базовые. Исходные объекты не менять.
// ============================================================
const defaults = { theme: 'light', lang: 'ru', fontSize: 14 };
const userPrefs = { theme: 'dark', fontSize: 16 };
const settings = { ...defaults, ...userPrefs }; // YOUR CODE HERE
console.log('Задание 7:', settings, defaults.theme === 'light'); // theme:'dark', true

// ============================================================
// ЗАДАНИЕ 8: Предскажите вывод ДО запуска.
// ============================================================
const state = { user: { name: 'Аня', role: 'admin' }, count: 1 };
const next = { ...state, count: 2 };
next.user.name = 'Борис';
console.log('Задание 8:', state.user.name, next.user === state.user);
/*
  YOUR ANSWER HERE (что печатается и почему spread не защитил user):
  
  Борис true, потому что спред делает поверхностное копирование (shallow copy) и вложенные объекты поэтому мутировались
*/

// ============================================================
// ЗАДАНИЕ 9: Обновите ВЛОЖЕННОЕ поле user.name на 'Вера', не мутируя
// исходный state и не используя structuredClone. Проверка ниже должна
// показать, что оригинал цел.
// ============================================================
const original = { user: { name: 'Аня', role: 'admin' }, count: 1 };
const updated = {
  ...original,
  user: {
    ...original.user,
    name: 'Вера',
  },
}; // YOUR CODE HERE
console.log(
  'Задание 9:',
  original.user.name, // 'Аня'
  updated?.user?.name, // 'Вера'
  updated?.user?.role, // 'admin' — остальные поля не потеряны
);

// ============================================================
// ЗАДАНИЕ 10: Напишите shallowEqual(objA, objB) — поверхностное сравнение
// по ключам и значениям (===). Именно так сравнивает пропсы React.memo.
// Затем в комментарии объясните, почему нельзя вместо этого написать
// JSON.stringify(a) === JSON.stringify(b) — назовите минимум две причины.
// ============================================================
function shallowEqual(objA, objB) {
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);

  if (keysA.length !== keysB.length) return false;

  return keysA.every((k) => objA[k] === objB[k]);
}
console.log(
  'Задание 10:',
  shallowEqual({ a: 1, b: 2 }, { a: 1, b: 2 }), // true
  shallowEqual({ a: 1 }, { a: 1, b: 2 }), // false
  shallowEqual({ o: {} }, { o: {} }), // false
);
/*
  YOUR ANSWER HERE (почему JSON.stringify — плохой способ сравнения):
  
  потому что он ломается на разном порядке ключей, теряет undefined,
  функции и Symbol, падает на циклических ссылках и на BigInt
*/

// ============================================================
// ЗАДАНИЕ 11: Отличите «свойства нет» от «свойство есть, но undefined».
// Напишите две функции с разным поведением на объекте { x: undefined }.
// ============================================================
const tricky = { x: undefined };
function hasProperty(obj, key) {
  // YOUR CODE HERE — true, если свойство существует, пусть и с undefined
  return key in obj;
}
function hasValue(obj, key) {
  // YOUR CODE HERE — true, только если значение не undefined
  return obj[key] !== undefined;
}
console.log(
  'Задание 11:',
  hasProperty(tricky, 'x'), // true
  hasValue(tricky, 'x'), // false
  hasProperty(tricky, 'y'), // false
);

// ============================================================
// ЗАДАНИЕ 12: Переверните объект «ключ → значение» в «значение → ключ».
// Используйте Object.entries + Object.fromEntries, одна строка.
// ============================================================

const codes = { ru: 'Россия', kz: 'Казахстан', by: 'Беларусь' };
const inverted = Object.fromEntries(
  Object.entries(codes).map(([k, v]) => [v, k]),
); // YOUR CODE HERE
console.log('Задание 12:', inverted); // { Россия: 'ru', ... }

// ============================================================
// ЗАДАНИЕ 13: Для каждой ситуации выберите Map или Set и реализуйте.
// В комментарии обоснуйте выбор одной фразой на каждый пункт.
// ============================================================
// 13.1 — кэш «объект-пользователь → его последний ответ сервера»
//        (ключ — сам объект, не его id)
// YOUR CODE HERE
const responseCache = new Map();

const userA = { id: 1, name: 'Anton' };
const userB = { id: 2, name: 'Olga' };

responseCache.set(userA, { status: 200, data: 'profile A' });
responseCache.set(userB, { status: 404, data: null });

console.log('13.1:', responseCache.get(userA)); // { status: 200, data: 'profile A' }
console.log('13.1:', responseCache.has(userB)); // true
console.log('13.1:', responseCache.get({ id: 1 }));

// 13.2 — список уникальных тегов из массива с повторами
const rawTags = ['js', 'css', 'js', 'html', 'css'];
const uniqueTags = [...new Set(rawTags)]; // YOUR CODE HERE
console.log('Задание 13:', uniqueTags); // ['js','css','html']
/*
  YOUR ANSWER HERE (почему для 13.1 Map, а для 13.2 Set):
  
  13.1 — Map: хранит пары «ключ → значение» и принимает объект как ключ,
  тогда как обычный {} превратил бы ключ в строку '[object Object]'.
  13.2 — Set: хранит только значения и сам выбрасывает повторы, а пары здесь не нужны.
*/

// ============================================================
// ЗАДАНИЕ 14 (сложнее): Напишите pick(obj, keys) и omit(obj, keys) —
// две классические утилиты: первая оставляет только перечисленные ключи,
// вторая убирает их. Обе возвращают НОВЫЙ объект, оригинал не трогают.
// ============================================================
function pick(obj, keys) {
  // YOUR CODE HERE
  return Object.fromEntries(
    Object.entries(obj).filter(([k]) => keys.includes(k)),
  );
}
function omit(obj, keys) {
  // YOUR CODE HERE
  return Object.fromEntries(
    Object.entries(obj).filter(([k]) => !keys.includes(k)),
  );
}
const record = { id: 1, name: 'Аня', email: 'a@b.ru', password: 'секрет' };
console.log(
  'Задание 14:',
  pick(record, ['id', 'name']), // { id: 1, name: 'Аня' }
  omit(record, ['password']), // всё, кроме password
);

// ============================================================
// ЗАДАНИЕ 15 (ревью-вопрос, без кода): Объясните словами (без
// документации), что означает «spread копирует поверхностно» и почему
// из-за этого в React приходится разворачивать каждый уровень вложенности
// при обновлении состояния. Как связаны между собой «сравнение по ссылке»
// и «ре-рендер не произошёл»?
// Это часть "explain-to-a-friend" теста из Части 1 ROADMAP.md.
// ============================================================
/*
  YOUR ANSWER HERE:
  ...
*/
