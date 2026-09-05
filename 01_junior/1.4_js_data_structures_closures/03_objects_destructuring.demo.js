/*
  Блок 1.4 · Тема 2: Объекты, деструктуризация, spread/rest

  ГЛАВНАЯ ИДЕЯ: объект — это набор пар «ключ → значение», и почти вся
  работа с ним сводится к трём операциям: достать нужное, собрать новое,
  сравнить. JS даёт для этого компактный синтаксис (деструктуризация и
  spread), который в React-коде встречается буквально в каждой строке —
  props, состояние, ответы API.

  Два правила, которые надо усвоить намертво:
    1) spread копирует ПОВЕРХНОСТНО — вложенные объекты остаются общими;
    2) объекты сравниваются по ссылке, а не по содержимому — поэтому
       «обновить состояние» значит «создать новый объект», а не «поменять
       поле в старом».

  КАК ЗАПУСТИТЬ: node 03_objects_destructuring.demo.js
*/

'use strict';

// ============================================================
// 1. СОЗДАНИЕ И ДОСТУП
// ============================================================

console.log('--- 1. Основы ---');

const key = 'city';
const user = {
  name: 'Аня',
  age: 28,
  [key]: 'Казань',          // вычисляемое имя свойства
  'complex-key': true,      // ключ с дефисом — только через кавычки
  greet() {                 // сокращённая запись метода
    return `Привет, я ${this.name}`;
  },
};

console.log(user.name);          // точечная нотация — когда ключ известен
console.log(user['complex-key']); // скобочная — когда ключ в переменной
console.log(user[key]);           //   или невалиден как идентификатор
console.log(user.greet());

// Сокращённая запись при совпадении имён
const name = 'Борис';
const age = 35;
console.log({ name, age }); // вместо { name: name, age: age }

// Проверка наличия свойства
console.log('age' in user);                          // true
console.log(user.missing === undefined);             // true, но ненадёжно:
console.log(Object.hasOwn({ x: undefined }, 'x'));   // true — свойство ЕСТЬ,
//   просто со значением undefined. Отличать это от «свойства нет» умеет
//   только in / Object.hasOwn.

// Удаление
const copy = { ...user };
delete copy.age;
console.log('age' in copy); // false

// ============================================================
// 2. ПЕРЕБОР ОБЪЕКТА
// ============================================================

console.log('\n--- 2. Перебор ---');

const scores = { аня: 90, борис: 75, вера: 88 };

console.log(Object.keys(scores));    // ['аня','борис','вера']
console.log(Object.values(scores));  // [90, 75, 88]
console.log(Object.entries(scores)); // [['аня',90], ...]

for (const [player, score] of Object.entries(scores)) {
  console.log(`${player}: ${score}`);
}

// Объект → массив → обработка → обратно в объект
const doubled = Object.fromEntries(
  Object.entries(scores).map(([k, v]) => [k, v * 2])
);
console.log(doubled);

/*
  ПОРЯДОК КЛЮЧЕЙ: целочисленные ключи идут первыми по возрастанию, потом
  строковые — в порядке добавления. Поэтому объект с числовыми ключами
  «сортируется» сам:
*/
console.log(Object.keys({ 10: 'a', 2: 'b', b: 'c', a: 'd' })); // ['2','10','b','a']

// ============================================================
// 3. ДЕСТРУКТУРИЗАЦИЯ ОБЪЕКТА
// ============================================================

console.log('\n--- 3. Деструктуризация объекта ---');

const response = {
  data: { id: 1, title: 'Пост', author: { name: 'Аня', email: 'a@b.ru' } },
  status: 200,
};

// Базовая
const { status, data } = response;
console.log(status, data.id);

// Переименование + значение по умолчанию
const { status: httpCode, error = 'нет ошибки' } = response;
console.log(httpCode, error);

// Вложенная деструктуризация
const { data: { author: { name: authorName } } } = response;
console.log(authorName);
// ВНИМАНИЕ: переменной `data` и `author` здесь НЕ создаётся — только
// authorName. Вложенные скобки — это путь, а не объявление.

// Дефолт срабатывает ТОЛЬКО на undefined (как у параметров функции)
const { a = 'дефолт' } = { a: null };
console.log(a); // null, а не 'дефолт'

// Rest — «всё остальное» в новый объект. Идиома «убрать одно поле»:
const { status: _omit, ...withoutStatus } = response;
console.log(Object.keys(withoutStatus));

// Деструктуризация в параметрах функции — самый частый случай в React
function renderCard({ title, author: { name: an } = {}, likes = 0 }) {
  return `${title} — ${an} (${likes})`;
}
console.log(renderCard({ title: 'Пост', author: { name: 'Аня' } }));

// Защита от undefined-аргумента: дефолт на весь параметр
function safeRender({ title = 'без названия' } = {}) {
  return title;
}
console.log(safeRender()); // без ` = {}` был бы TypeError

// ============================================================
// 4. ДЕСТРУКТУРИЗАЦИЯ МАССИВА
// ============================================================

console.log('\n--- 4. Деструктуризация массива ---');

const coords = [10, 20, 30];
const [x, y] = coords;
const [, , third] = coords;    // пропуск позиции
const [first, ...others] = coords;
console.log(x, y, third, others);

// Обмен значениями без временной переменной
let p = 1;
let q = 2;
[p, q] = [q, p];
console.log(p, q);

// Дефолты по позиции
const [width = 100, height = 100] = [50];
console.log(width, height);

// Именно так работает useState в React: const [value, setValue] = useState()
// — это деструктуризация массива из двух элементов.

// ============================================================
// 5. SPREAD: КОПИРОВАНИЕ И СЛИЯНИЕ
// ============================================================

console.log('\n--- 5. spread ---');

const base = { theme: 'dark', lang: 'ru' };
const merged = { ...base, lang: 'en', extra: true };
console.log(merged); // порядок важен: правое перекрывает левое

// Обновление поля без мутации — базовая операция состояния в React
const state = { user: { name: 'Аня' }, count: 1 };
const nextState = { ...state, count: state.count + 1 };
console.log(state.count, nextState.count); // 1 2

/*
  ГЛАВНАЯ ЛОВУШКА: spread копирует ПОВЕРХНОСТНО.
  nextState.user — тот же самый объект, что и state.user.
*/
console.log(nextState.user === state.user); // true

// Поэтому вложенное поле обновляют «по пути», разворачивая каждый уровень:
const deepUpdate = {
  ...state,
  user: { ...state.user, name: 'Борис' },
};
console.log(state.user.name, deepUpdate.user.name); // 'Аня' 'Борис'

// Глубокая копия целиком (когда структура заранее неизвестна):
const cloned = structuredClone(state);
cloned.user.name = 'Вера';
console.log(state.user.name); // 'Аня' — оригинал цел

/*
  Object.assign(target, ...sources) — то же слияние, но МУТИРУЕТ target:
    Object.assign({}, a, b)   ← безопасно (новый объект)
    Object.assign(a, b)       ← мутирует a
  В новом коде почти всегда spread.
*/

// ============================================================
// 6. СРАВНЕНИЕ ОБЪЕКТОВ
// ============================================================

console.log('\n--- 6. Сравнение ---');

console.log({ a: 1 } === { a: 1 });  // false — разные ссылки
const same = { a: 1 };
console.log(same === same);          // true

// Поверхностное сравнение «по содержимому» — как это делает React.memo
function shallowEqual(objA, objB) {
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => objA[k] === objB[k]);
}
console.log(shallowEqual({ a: 1, b: 2 }, { a: 1, b: 2 })); // true
console.log(shallowEqual({ o: {} }, { o: {} }));           // false — вложенные ссылки

/*
  ЧЕГО НЕ ДЕЛАТЬ: JSON.stringify(a) === JSON.stringify(b) — сравнение
  «на глазок». Ломается на разном порядке ключей, теряет undefined,
  функции и Symbol, падает на циклических ссылках и на BigInt.
*/

// ============================================================
// 7. MAP И SET — когда обычного объекта мало
// ============================================================

console.log('\n--- 7. Map / Set ---');

/*
  Объект: ключи только строки и Symbol (число 1 станет '1').
  Map:    ключом может быть ЧТО УГОДНО, включая объект; хранит порядок
          вставки; знает свой размер; удобно перебирается.
  Set:    множество уникальных значений — дедупликация и быстрый has().
*/
const cache = new Map();
const userKey = { id: 1 };
cache.set(userKey, 'данные пользователя');
cache.set('строковый ключ', 42);
console.log(cache.get(userKey), cache.size, cache.has('нет')); // работает по ссылке

const tags = new Set(['js', 'css', 'js']);
tags.add('html');
console.log([...tags], tags.size, tags.has('css'));

/*
  МИНИ-ШПАРГАЛКА

  ДОСТУП:
    obj.key / obj['key'] / obj[variable]
    'key' in obj              — есть ли свойство (включая undefined-значение)
    Object.hasOwn(obj, 'key') — только собственное свойство

  ПЕРЕБОР:
    Object.keys / values / entries
    Object.fromEntries(pairs) — обратно в объект

  ДЕСТРУКТУРИЗАЦИЯ:
    const { a, b: renamed, c = 1, ...rest } = obj
    const { data: { author } } = obj   — путь, промежуточных переменных нет
    const [first, , third, ...others] = arr
    function f({ a, b = 1 } = {}) {}   — защита от вызова без аргумента
    дефолт срабатывает только на undefined

  SPREAD:
    { ...a, ...b }        — слияние, правое перекрывает левое
    { ...state, k: v }    — обновление без мутации
    ПОВЕРХНОСТНО: вложенные объекты остаются общими
    вложенное обновление — разворачивать каждый уровень
    structuredClone(obj)  — глубокая копия

  СРАВНЕНИЕ:
    объекты — по ссылке; shallowEqual по ключам; JSON.stringify — не годится

  MAP / SET:
    Map — любые ключи, порядок, .size
    Set — уникальные значения, быстрый .has

  ОЖИДАЕМЫЙ ВЫВОД: запусти `node 03_objects_destructuring.demo.js`.
  Ключевая строка для сверки — раздел 5: `nextState.user === state.user`
  печатает true. Это и есть поверхностность spread.
*/
