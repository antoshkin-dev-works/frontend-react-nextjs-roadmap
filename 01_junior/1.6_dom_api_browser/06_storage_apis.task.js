/*
  Блок 1.6 · Тема 3: localStorage и sessionStorage — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Разметку менять
  нельзя. Проверяйте себя в DevTools → Application → Local Storage:
  там видно, что реально записалось.

  КАК ЗАПУСТИТЬ: в index.html раскомментируйте
  <script src="06_storage_apis.task.js"></script> (остальные
  закомментируйте), откройте index.html в браузере, DevTools → Console.
  Не подглядывайте в 05_storage_apis.demo.js, пока не попробуете сами.
*/

'use strict';

const app = document.querySelector('#app');

// Разметка-полигон. НЕ МЕНЯТЬ.
app.innerHTML = `
  <section id="practice">
    <h2>Хранилища — практика</h2>
    <form id="settings" class="row">
      <label>Ник: <input name="nick" type="text" /></label>
      <label>Размер шрифта: <input name="fontSize" type="number" min="10" max="30" /></label>
      <label><input name="compact" type="checkbox" /> компактный режим</label>
    </form>
    <p id="view" class="box">настройки: —</p>
    <div class="row">
      <button id="save" type="button">Сохранить</button>
      <button id="clear" type="button">Очистить</button>
    </div>
  </section>
`;


// ============================================================
// ЗАДАНИЕ 1: Предскажите ДО запуска, что напечатают эти три строки, и
// почему вторая и третья именно такие. Потом раскомментируйте.
// ============================================================
localStorage.setItem('task:count', 10);
localStorage.setItem('task:flag', false);
console.log('Задание 1:', typeof localStorage.getItem('task:count')); // 'string'
console.log('Задание 1:', localStorage.getItem('task:flag') === false); // false
console.log('Задание 1:', Boolean(localStorage.getItem('task:flag'))); // true
/*
  Ответ (три значения + почему false ведёт себя так):

  'string', false, true. Storage хранит ТОЛЬКО строки: setItem приводит
  значение через String(), поэтому 10 → '10', false → 'false'. Строка
  'false' не равна булеву false, а Boolean от любой непустой строки —
  true. Итог: «сохранил false — прочитал true», классический баг флагов.
*/


// ============================================================
// ЗАДАНИЕ 2: Прочитайте число из хранилища так, чтобы получить именно
// ЧИСЛО 10, а не строку '10'. Затем — прочитайте флаг так, чтобы
// получить булево false.
// ============================================================
const count = Number(localStorage.getItem('task:count'));
const flag = localStorage.getItem('task:flag') === 'true'; // или JSON.parse(...)
console.log('Задание 2:', count === 10, flag === false); // true true


// ============================================================
// ЗАДАНИЕ 3: Сохраните объект в localStorage и прочитайте обратно так,
// чтобы вложенный массив и число остались настоящими (не строками).
// ============================================================
const config = { theme: 'dark', fontSize: 16, tags: ['js', 'css'] };
localStorage.setItem('task:config', JSON.stringify(config)); // записать
const restored = JSON.parse(localStorage.getItem('task:config')); // прочитать
console.log('Задание 3:', restored?.tags?.[0], typeof restored?.fontSize); // 'js' 'number'


// ============================================================
// ЗАДАНИЕ 4: Что потеряется при сохранении этого объекта через JSON?
// Предскажите, потом проверьте, потом объясните каждую потерю.
// ============================================================
const tricky = { when: new Date(), fn: () => {}, undef: undefined, set: new Set([1, 2]) };
console.log('Задание 4:', JSON.parse(JSON.stringify(tricky)));
/*
  Ответ (что пропало, что изменило тип и почему):

  Результат: { when: '2026-...T...Z', set: {} }.
  — when: Date превратилась в СТРОКУ ISO — у Date есть toJSON(), и
    обратно JSON.parse её в Date не соберёт (нужен new Date(str)).
  — fn и undef: ключи пропали целиком — в JSON нет ни функций, ни
    undefined, stringify такие свойства молча выкидывает (в массиве
    они стали бы null).
  — set: стал пустым объектом {} — у Set нет перечислимых свойств,
    элементы теряются. Сохранять как массив: [...set], читать new Set(arr).
  (Map ведёт себя так же, как Set.)
*/


// ============================================================
// ЗАДАНИЕ 5: Напишите безопасную обёртку storage с методами:
//   get(key, fallback)  — вернуть распарсенное значение; если ключа нет
//                         ИЛИ данные испорчены — вернуть fallback, не упасть;
//   set(key, value)     — сериализовать и записать; при ошибке (например,
//                         превышена квота) вернуть false, а не сломать
//                         приложение;
//   remove(key)         — удалить, не падая.
// ============================================================
const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key); // сам доступ тоже может бросить
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback; // битый JSON или хранилище недоступно
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false; // QuotaExceededError, запрет хранилища и т. п.
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // хранилище недоступно — удалять нечего, падать незачем
    }
  },
};

localStorage.setItem('task:broken', '{это не json}');
console.log('Задание 5:',
  storage.get('task:broken', { safe: true }),  // { safe: true }
  storage.get('task:missing', 'дефолт'),       // 'дефолт'
  storage.set('task:ok', { a: 1 })             // true
);


// ============================================================
// ЗАДАНИЕ 6: Ключи ниже названы плохо — они могут столкнуться с ключами
// стороннего скрипта на той же странице. Переименуйте их по конвенции и
// объясните в комментарии, почему это не паранойя.
//   'user', 'theme', 'token'
// ============================================================
/*
  Ответ (как назвать и почему это важно):

  Префикс приложения + двоеточие: 'task:user', 'task:theme' (в реальном
  проекте — 'myapp:user', иногда с версией схемы: 'myapp:v2:user').
  Токен в localStorage не кладём вообще — см. задание 13.

  Это не паранойя: localStorage один на ВЕСЬ origin. В нём пишут
  аналитика, виджеты чата, A/B-тесты, соседнее приложение на том же
  домене — и 'user'/'theme' у них встречаются постоянно. Столкновение
  не даёт ошибки: чужой скрипт молча перезапишет ваше значение (или вы —
  его). Префикс ещё и позволяет найти и удалить только свои ключи
  (задание 9).
*/


// ============================================================
// ЗАДАНИЕ 7: Восстановление формы. При загрузке страницы заполните поля
// значениями из localStorage (ключ 'task:settings'), а если их нет —
// используйте значения по умолчанию: nick '', fontSize 14, compact false.
// ============================================================
const form = document.querySelector('#settings');
const view = document.querySelector('#view');
const KEY = 'task:settings';

function render(settings) {
  view.textContent = `настройки: ник="${settings.nick}", шрифт=${settings.fontSize}, компактный=${settings.compact}`;
}
const DEFAULTS = { nick: '', fontSize: 14, compact: false };

function fillForm(settings) {
  form.elements.nick.value = settings.nick;
  form.elements.fontSize.value = String(settings.fontSize);
  form.elements.compact.checked = settings.compact; // чекбокс — checked, не value
  render(settings);
}

// Спред поверх дефолтов: если в сохранённом объекте нет какого-то поля
// (старая версия настроек), оно возьмётся из DEFAULTS, а не станет undefined.
fillForm({ ...DEFAULTS, ...storage.get(KEY, {}) });


// ============================================================
// ЗАДАНИЕ 8: Сохранение по кнопке #save. Соберите значения формы в объект
// и запишите через свою обёртку. Обратите внимание на два поля: число
// должно сохраниться числом, чекбокс — булевым значением, а не строкой.
// ============================================================
function readForm() {
  const { nick, fontSize, compact } = form.elements;
  return {
    nick: nick.value,
    // valueAsNumber — сразу число; пустое поле даёт NaN → берём дефолт
    fontSize: Number.isNaN(fontSize.valueAsNumber) ? DEFAULTS.fontSize : fontSize.valueAsNumber,
    compact: compact.checked, // булево; value у чекбокса всегда 'on'
  };
}

function saveSettings() {
  const settings = readForm();
  storage.set(KEY, settings);
  render(settings);
}

document.querySelector('#save').addEventListener('click', saveSettings);


// ============================================================
// ЗАДАНИЕ 9: Кнопка #clear должна удалять ТОЛЬКО ключи этого приложения
// (с вашим префиксом), не трогая остальное хранилище. Метод clear()
// использовать НЕЛЬЗЯ — объясните в комментарии, почему.
// ============================================================
const PREFIX = 'task:';
document.querySelector('#clear').addEventListener('click', () => {
  // Сначала собираем ключи, потом удаляем: удаление во время обхода
  // по индексу key(i) сдвигает индексы, и часть ключей проскочит.
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .forEach((key) => storage.remove(key));
  fillForm(DEFAULTS);
});
/*
  Ответ (чем плох localStorage.clear() в реальном приложении):

  clear() стирает ВСЁ хранилище origin'а, а оно общее: вместе с нашими
  настройками улетят данные аналитики, согласие на cookies, черновики
  соседнего приложения на том же домене. Пользователь нажал «сбросить
  настройки», а у него разлогинился чат поддержки и снова всплыл
  cookie-баннер. Удаляем только своё — по префиксу.
*/


// ============================================================
// ЗАДАНИЕ 10: Автосохранение на каждое изменение формы — но так, чтобы
// запись происходила не чаще раза в 300 мс. Используйте debounce
// (Блок 1.4, тема 3) — напишите его здесь заново, это две строки.
// В комментарии объясните, зачем ограничивать частоту записи.
// ============================================================
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// input всплывает от любого поля до формы — один слушатель на всё
// (делегирование из темы 2). У чекбокса тоже есть input.
form.addEventListener('input', debounce(saveSettings, 300));
/*
  Ответ (почему нельзя писать на каждое нажатие клавиши):

  localStorage СИНХРОННЫЙ: setItem блокирует главный поток до записи на
  диск, плюс каждый раз JSON.stringify всего объекта. На каждую клавишу
  это лишняя работа, от которой на слабых устройствах лагает ввод. Ещё
  каждая запись рассылает событие storage во все другие вкладки
  (задание 12) — без debounce они будут перерисовываться на каждый символ.
  Промежуточные значения («Ж», «Жи», «Жил») никому не нужны — нужно
  последнее, и debounce сохраняет ровно его.
*/


// ============================================================
// ЗАДАНИЕ 11: Положите в sessionStorage отметку времени открытия вкладки.
// Затем объясните в комментарии, чем результат будет отличаться от
// localStorage, если открыть страницу в двух вкладках и в новом окне.
// ============================================================
const OPENED_KEY = 'task:openedAt';
// Пишем только если отметки ещё нет: при перезагрузке вкладки
// sessionStorage сохраняется, и «время открытия» не должно сбрасываться.
if (sessionStorage.getItem(OPENED_KEY) === null) {
  sessionStorage.setItem(OPENED_KEY, new Date().toISOString());
}
console.log('Задание 11: вкладка открыта', sessionStorage.getItem(OPENED_KEY));
/*
  Ответ (local против session в двух вкладках):

  localStorage — один на origin: обе вкладки и новое окно видят одни и
  те же данные, и они живут, пока их не удалят (переживают закрытие
  браузера).
  sessionStorage — свой у КАЖДОЙ вкладки: во второй вкладке и в новом
  окне будет своя отметка времени, со своим значением. Живёт, пока жива
  вкладка: переживает перезагрузку, умирает при закрытии.
  Нюанс: «Дублировать вкладку» копирует sessionStorage — у копии
  окажется та же отметка, но дальше они живут раздельно.
*/


// ============================================================
// ЗАДАНИЕ 12 (сложнее): Синхронизация вкладок. Сделайте так, чтобы при
// изменении настроек в ДРУГОЙ вкладке этого же сайта форма здесь
// обновлялась автоматически.
// Проверка: открыть index.html в двух вкладках, поменять в одной,
// посмотреть на другую.
// ============================================================
// Событие storage приходит только в ДРУГИЕ вкладки того же origin —
// в той, что записала, оно не срабатывает. Цикла с автосохранением
// (задание 10) тоже нет: программная запись .value/.checked не
// генерирует событие input.
window.addEventListener('storage', (event) => {
  if (event.storageArea !== localStorage) return;
  // key === null — в другой вкладке вызвали clear()
  if (event.key !== KEY && event.key !== null) return;
  fillForm({ ...DEFAULTS, ...storage.get(KEY, {}) });
});


// ============================================================
// ЗАДАНИЕ 13 (ревью-вопрос, без кода): Объясните словами (без
// документации), почему токен авторизации нельзя хранить в localStorage
// и куда его кладут вместо этого. Отдельно: назовите три ситуации, в
// которых обращение к localStorage может БРОСИТЬ исключение — и что из
// этого следует для кода, который его читает.
// Это часть "explain-to-a-friend" теста из Части 1 ROADMAP.md.
// ============================================================
/*
  YOUR ANSWER HERE:
  ...
*/
