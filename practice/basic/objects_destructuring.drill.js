/*
  Тренажёр · Объекты, деструктуризация, spread/rest

  Блок 1.4, тема 03. Цель не «понять», а довести до автоматизма: нужная
  строка пишется без паузы. Поэтому упражнений много и они мелкие —
  это тренажёр, а не task-файл (свободная практика, см. practice/README.md).

  Как работать:
    1) ЧАСТЬ A — предсказание. Прочитайте код, впишите вывод в
       комментарий `// ПРЕДСКАЗ:` и только потом запускайте файл.
    2) ЧАСТЬ B — код. Пишите на месте `// YOUR CODE HERE`, сверяйте
       вывод со строкой «ожидается».
    3) ЧАСТЬ C — спринт: три задачи, где тема нужна целиком, и один
       ревью-вопрос.

  Повтор: через день пройдите ЧАСТЬ A заново, не подглядывая в первый
  проход — именно это и даёт автоматизм. Застряли — сверьтесь с
  03_objects_destructuring.demo.js, а не с готовым ответом.

  КАК ЗАПУСТИТЬ: node practice/basic/objects_destructuring.drill.js
*/

'use strict';

// ============================================================
// ЧАСТЬ A — ПРЕДСКАЗАНИЕ (20 штук, по 5–10 секунд на каждое)
// Сначала ответ в комментарий, потом запуск.
// ============================================================

console.log('\n--- A. Предсказание ---');

// ---------- A1. Точечная и скобочная нотация
const user1 = { name: 'Аня', 'likes-count': 5 };
console.log('[A1]', user1.name, user1['likes-count']); // ПРЕДСКАЗ: 'Аня', 5

// ---------- A2. Вычисляемое имя свойства
const key2 = 'city';
const user2 = { [key2]: 'Казань' };
console.log('[A2]', user2.city, user2[key2]); // ПРЕДСКАЗ: 'Казань', 'Казань'

// ---------- A3. «Свойства нет» против «значение undefined»
const box3 = { x: undefined };
console.log('[A3]', 'x' in box3, box3.x === undefined); // ПРЕДСКАЗ: true, true

// ---------- A4. Object.hasOwn на том же объекте
console.log(
  '[A4]',
  Object.hasOwn({ x: undefined }, 'x'),
  Object.hasOwn({}, 'x'),
); // ПРЕДСКАЗ: true, false

// ---------- A5. delete на копии
const original5 = { a: 1, b: 2 };
const copy5 = { ...original5 };
delete copy5.a;
console.log('[A5]', 'a' in original5, 'a' in copy5); // ПРЕДСКАЗ: true, false

// ---------- A6. Порядок ключей
const mixed6 = { 10: 'a', 2: 'b', name: 'c' };
console.log('[A6]', Object.keys(mixed6)); // ПРЕДСКАЗ: ['2', '10', 'name'];

// ---------- A7. Object.values + reduce
const scores7 = { аня: 1, борис: 2, вера: 3 };
console.log(
  '[A7]',
  Object.values(scores7).reduce((sum, n) => sum + n, 0),
); // ПРЕДСКАЗ: 6

// ---------- A8. entries → map → fromEntries
const doubled8 = Object.fromEntries(
  Object.entries({ a: 1, b: 2 }).map(([key, value]) => [key, value * 2]),
);
console.log('[A8]', doubled8); // ПРЕДСКАЗ: { a: 2, b: 4 }

// ---------- A9. Дефолт при отсутствии ключа
const { role: role9 = 'guest' } = { name: 'Аня' };
console.log('[A9]', role9); // ПРЕДСКАЗ: 'guest';

// ---------- A10. Дефолт при null
const { role: role10 = 'guest' } = { role: null };
console.log('[A10]', role10); // ПРЕДСКАЗ: null

// ---------- A11. Вложенная деструктуризация
const {
  data: {
    author: { name: name11 },
  },
} = { data: { author: { name: 'Аня' } } };
console.log('[A11]', name11); // ПРЕДСКАЗ: 'Аня';

// ---------- A12. Пропуск позиции в массиве
const [, , third12] = [10, 20, 30];
console.log('[A12]', third12); // ПРЕДСКАЗ: 30

// ---------- A13. Первый и остальные
const [head13, ...tail13] = [1, 2, 3];
console.log('[A13]', head13, tail13); // ПРЕДСКАЗ: 1, [2, 3]

// ---------- A14. Rest в объекте
const { status: status14, ...rest14 } = { status: 200, ok: true };
console.log('[A14]', status14, Object.keys(rest14)); // ПРЕДСКАЗ: 200, ['ok'];

// ---------- A15. Порядок в слиянии
console.log('[A15]', { ...{ theme: 'light', lang: 'ru' }, theme: 'dark' }); // ПРЕДСКАЗ: { theme: 'dark', lang: 'ru' }

// ---------- A16. Поверхностность spread
const base16 = { user: { name: 'Аня' } };
const next16 = { ...base16 };
console.log('[A16]', next16.user === base16.user); // ПРЕДСКАЗ: true

// ---------- A17. Сравнение объектов
const obj17a = { id: 1 };
const obj17b = { id: 1 };
console.log('[A17]', obj17a === obj17b, base16 === base16); // ПРЕДСКАЗ: false, true;

// ---------- A18. Map с объектом-ключом
const key18 = { id: 1 };
const cache18 = new Map();
cache18.set(key18, 'ok');
console.log('[A18]', cache18.get(key18), cache18.get({ id: 1 })); // ПРЕДСКАЗ: 'ok', undefined

// ---------- A19. Set выбрасывает повторы
const tags19 = new Set(['js', 'css', 'js']);
console.log('[A19]', [...tags19], tags19.size); // ПРЕДСКАЗ: ['js', 'css'], 2;

// ---------- A20. Дефолты в параметрах функции
function likes20({ likes = 0 } = {}) {
  return likes;
}
console.log('[A20]', likes20(), likes20({ likes: 5 })); // ПРЕДСКАЗ: 0, 5

// ============================================================
// ЧАСТЬ B — КОД (15 штук)
// Пишите на месте // YOUR CODE HERE, сверяйте с «ожидается».
// ============================================================

console.log('\n--- B. Код ---');

// ---------- B1. Вычисляемое имя свойства
const field1 = 'title';
const post1 = {
  author: 'Аня',
  [field1]: 'Сетки',
};
console.log('[B1]', post1.title); // ожидается: 'Сетки'

// ---------- B2. Скобочная нотация для ключа с дефисом
const headers2 = { 'content-type': 'application/json', accept: '*/*' };
const contentType2 = headers2['content-type'];
console.log('[B2]', contentType2); // ожидается: 'application/json'

// ---------- B3. Наличие свойства
// true только если свойство существует — даже когда значение undefined.
function hasOwnProperty3(obj, key) {
  return Object.hasOwn(obj, key);
}
console.log(
  '[B3]',
  hasOwnProperty3({ x: undefined }, 'x'),
  hasOwnProperty3({}, 'x'),
); // ожидается: true false

// ---------- B4. Сумма значений объекта
const scores4 = { аня: 90, борис: 75, вера: 88 };
const total4 = Object.values(scores4).reduce((sum, score) => sum + score, 0);
console.log('[B4]', total4); // ожидается: 253

// ---------- B5. Объект → массив строк (entries + map)
const prices5 = { кофе: 250, чай: 150 };
const menu5 = Object.entries(prices5).map(
  ([key, value]) => `${key} — ${value} ₽`,
);
console.log('[B5]', menu5); // ожидается: ['кофе — 250 ₽', 'чай — 150 ₽']

// ---------- B6. Переименование + дефолт
// Достаньте serverPort как port, а host — по умолчанию 'localhost'.
const server6 = { serverPort: 8080 };
const { serverPort: port6, host: host6 = 'localhost' } = server6;
console.log('[B6]', port6, host6); // ожидается: 8080 'localhost'

// ---------- B7. Вложенная деструктуризация
// Только authorName, без промежуточных meta и author.
const article7 = { meta: { author: { name: 'Аня' } } };
const {
  meta: {
    author: { name: authorName7 },
  },
} = article7;
console.log('[B7]', authorName7); // ожидается: 'Аня'

// ---------- B8. Убрать поле через rest (без delete)
const account8 = { id: 1, login: 'anya', password: 'secret' };
const { password, ...safe8 } = account8;
console.log('[B8]', safe8); // ожидается: { id: 1, login: 'anya' }
console.log(password);

// ---------- B9. Деструктуризация в параметрах
// name по умолчанию 'гость', city — 'Москва'; вызов без аргумента не падает.
// greet9({ name: 'Аня' }) → 'Аня (Москва)'
// greet9()               → 'гость (Москва)'
function greet9({ name = 'гость', city = 'Москва' } = {}) {
  return `${name} (${city})`;
}
console.log('[B9]', greet9({ name: 'Аня' }), '|', greet9()); // 'Аня (Москва) | гость (Москва)'

// ---------- B10. Обновление вложенного поля без мутации
const settings10 = { theme: 'light', user: { name: 'Аня', role: 'admin' } };
const next10 = { ...settings10, user: { ...settings10.user, name: 'Борис' } };
console.log('[B10]', settings10.user.name, next10.user.name); // 'Аня' 'Борис'

// ---------- B11. Обмен значениями
let left11 = 'первый';
let right11 = 'второй';
[left11, right11] = [right11, left11];
console.log('[B11]', left11, right11); // ожидается: 'второй' 'первый'

// ---------- B12. Слияние настроек
// prefs12 перекрывают defaults12, оригиналы не меняются.
const defaults12 = { theme: 'light', lang: 'ru', size: 14 };
const prefs12 = { theme: 'dark', size: 16 };
const merged12 = { ...defaults12, ...prefs12 };
console.log('[B12]', merged12, defaults12.theme); // { theme: 'dark', lang: 'ru', size: 16 } 'light'

// ---------- B13. Глубокая копия
const snapshot13 = { user: { name: 'Аня' } };
const clone13 = structuredClone(snapshot13);
clone13.user.name = 'Борис';
console.log('[B13]', snapshot13.user.name, clone13.user.name); // 'Аня' 'Борис'

// ---------- B14. Map: ключ — сам объект
const cache14 = new Map();
const userKey14 = { id: 1 };
cache14.set(userKey14, 'данные Ани');
console.log('[B14]', cache14.get(userKey14), cache14.get({ id: 1 })); // 'данные Ани' undefined

// ---------- B15. Set: только уникальные
const raw15 = ['js', 'css', 'js', 'html', 'css'];
const unique15 = [...new Set(raw15)];
console.log('[B15]', unique15); // ожидается: ['js', 'css', 'html']

// ============================================================
// ЧАСТЬ C — СПРИНТ
// ============================================================

console.log('\n--- C. Спринт ---');

// ---------- C1. Нормализация ответа API
// Соберите плоский объект { id, title, authorName, ok }, где ok = true,
// если status < 400. Исходный объект не менять.
const responseC1 = {
  status: 200,
  data: { id: 42, title: 'Сетки', author: { name: 'Аня' } },
};
const { data } = responseC1;
const normalizedC1 = {
  id: data.id,
  title: data.title,
  authorName: data.author.name,
  ok: responseC1.status < 400,
};
console.log('[C1]', normalizedC1);
// ожидается: { id: 42, title: 'Сетки', authorName: 'Аня', ok: true }

// ---------- C2. Подсчёт частот
const votesC2 = ['js', 'css', 'js', 'html', 'js', 'css'];
const countsC2 = votesC2.reduce((acc, vote) => {
  acc[vote] = (acc[vote] ?? 0) + 1;
  return acc;
}, {});
console.log('[C2]', countsC2); // ожидается: { js: 3, css: 2, html: 1 }

// ---------- C3. Найдите и исправьте мутацию
// Функция должна вернуть НОВЫЙ объект с count + 1, не меняя исходный.
function incrementC3(state) {
  const newState = { ...state };
  newState.count += 1;
  return newState;
}
const beforeC3 = { count: 1 };
const afterC3 = incrementC3(beforeC3);
console.log('[C3]', beforeC3.count, afterC3.count, beforeC3 === afterC3); // ожидается: 1 2 false

// ---------- C4 (ревью-вопрос, без кода)
/*
  Объясните в 2–3 строках, чем `'key' in obj` отличается от
  `obj.key === undefined`, и приведите объект, где разница видна.

  Ответ:

  'key' in obj проверяет НАЛИЧИЕ ключа в объекте (включая унаследованные
  свойства прототипа), а obj.key === undefined проверяет, что значение
  отсутствует или равно undefined. Разница видна на объекте
  { key: undefined }: 'key' in obj → true, а obj.key === undefined → true,
  но ключ-то есть. Лучше использовать Object.hasOwn(obj, 'key').
*/
