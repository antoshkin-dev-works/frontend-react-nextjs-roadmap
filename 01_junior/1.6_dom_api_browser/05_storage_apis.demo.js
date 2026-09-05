/*
  Блок 1.6 · Тема 3: localStorage и sessionStorage

  ГЛАВНАЯ ИДЕЯ: браузерное хранилище — это синхронный словарь «строка →
  строка», привязанный к ОРИГИНУ (протокол + домен + порт). Три следствия,
  из которых растут все практические правила:

    1) значения ТОЛЬКО строки — объекты нужно сериализовать самому, и
       обратный разбор может упасть на испорченных данных;
    2) операции СИНХРОННЫЕ — большая запись блокирует поток и подвешивает
       интерфейс, поэтому хранилище не для мегабайтов;
    3) данные пользовательские — их может не быть, они могут быть
       изменены руками через DevTools, а сам API может БРОСИТЬ исключение
       (приватный режим, запрет сторонних данных, переполнение квоты).

  Отсюда правило: любое обращение к storage оборачивается в try/catch и
  имеет разумное поведение при отсутствии данных.

  localStorage   — живёт до явного удаления, общий для всех вкладок оригина
  sessionStorage — живёт до закрытия ВКЛАДКИ, у каждой вкладки свой

  КАК ЗАПУСТИТЬ: в index.html раскомментируйте
  <script src="05_storage_apis.demo.js"></script>, откройте в браузере,
  DevTools → Console и вкладка Application → Local Storage.
*/

'use strict';

const app = document.querySelector('#app');

app.innerHTML = `
  <section id="storage-demo">
    <h2>Хранилища</h2>
    <form id="prefs" class="row">
      <label>Имя: <input name="name" type="text" /></label>
      <label>Тема:
        <select name="theme">
          <option value="light">светлая</option>
          <option value="dark">тёмная</option>
        </select>
      </label>
    </form>
    <p id="state" class="box">состояние: —</p>
    <button id="reset" type="button">Сбросить</button>
  </section>
`;

// ============================================================
// 1. БАЗОВЫЙ API
// ============================================================

console.log('--- 1. Базовый API ---');

localStorage.setItem('demo:greeting', 'привет');
console.log(localStorage.getItem('demo:greeting'));   // 'привет'
console.log(localStorage.getItem('demo:отсутствует')); // null, не undefined

localStorage.removeItem('demo:greeting');
console.log('после removeItem:', localStorage.getItem('demo:greeting')); // null

// Всё приводится к строке МОЛЧА — источник трудноуловимых багов:
localStorage.setItem('demo:number', 42);
localStorage.setItem('demo:flag', false);
localStorage.setItem('demo:nothing', null);
console.log(typeof localStorage.getItem('demo:number'));  // 'string'
console.log(localStorage.getItem('demo:flag') === 'false'); // строка!
console.log(Boolean(localStorage.getItem('demo:flag')));  // true — 'false' истинна
// Печатаем с typeof, иначе в консоли не отличить строку 'null' от null:
console.log(localStorage.getItem('demo:nothing'), typeof localStorage.getItem('demo:nothing'));
// → null string — записали null, а прочитали СТРОКУ из четырёх букв

/*
  ПРАВИЛА ИМЕНОВАНИЯ: хранилище одно на весь оригин, и его делят все
  скрипты страницы, включая сторонние. Поэтому ключи всегда с префиксом
  приложения: 'myapp:user', 'myapp:theme' — иначе рано или поздно
  случится коллизия с чужим 'user'.
*/

// Перебор — как у обычного объекта, но через свой API:
console.log('ключей всего:', localStorage.length);
console.log('все ключи:', Object.keys(localStorage).filter((k) => k.startsWith('demo:')));

// ============================================================
// 2. ОБЪЕКТЫ: JSON И ЕГО ПОДВОДНЫЕ КАМНИ
// ============================================================

console.log('\n--- 2. Объекты ---');

const settings = { theme: 'dark', fontSize: 16, tags: ['js', 'css'] };
localStorage.setItem('demo:settings', JSON.stringify(settings));

const restored = JSON.parse(localStorage.getItem('demo:settings'));
console.log(restored.tags[0], typeof restored.fontSize); // 'js' 'number'

/*
  ЧТО JSON ТЕРЯЕТ: undefined, функции, Symbol — просто исчезают;
  Date превращается в строку и обратно сам НЕ восстанавливается;
  Map/Set становятся пустыми объектами; циклическая ссылка бросает ошибку.
*/
const lossy = { fn: () => {}, undef: undefined, when: new Date(), set: new Set([1]) };
console.log(JSON.parse(JSON.stringify(lossy)));
// { when: '2026-...' , set: {} } — fn и undef пропали, Set опустел

// ============================================================
// 3. БЕЗОПАСНАЯ ОБЁРТКА — ТО, ЧТО ПИШУТ В РЕАЛЬНОМ ПРОЕКТЕ
// ============================================================

console.log('\n--- 3. Безопасная обёртка ---');

const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;      // ключа нет — это не ошибка
      return JSON.parse(raw);
    } catch {
      // Сюда попадаем при испорченном JSON (пользователь правил руками)
      // или когда доступ к storage запрещён вовсе.
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      // QuotaExceededError — квота (обычно ~5 МБ) исчерпана, либо
      // приватный режим Safari. Приложение не должно от этого падать.
      console.warn('не удалось сохранить:', err.name);
      return false;
    }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* игнорируем */ }
  },
};

localStorage.setItem('demo:broken', '{это не json}');
console.log('битые данные →', storage.get('demo:broken', { safe: true }));
console.log('нет ключа   →', storage.get('demo:missing', 'дефолт'));

// ============================================================
// 4. ПРАКТИКА: СОХРАНЕНИЕ ФОРМЫ
// ============================================================

const form = document.querySelector('#prefs');
const stateBox = document.querySelector('#state');
const KEY = 'demo:prefs';

function render(prefs) {
  stateBox.textContent = `состояние: имя="${prefs.name}", тема=${prefs.theme}`;
}

// Восстановление при загрузке — с дефолтами на случай пустого хранилища
const prefs = storage.get(KEY, { name: '', theme: 'light' });
form.elements.name.value = prefs.name;
form.elements.theme.value = prefs.theme;
render(prefs);

// Сохранение на каждое изменение. Событие input всплывает, поэтому один
// обработчик на форме обслуживает все поля — то же делегирование из темы 2.
form.addEventListener('input', () => {
  const next = {
    name: form.elements.name.value,
    theme: form.elements.theme.value,
  };
  storage.set(KEY, next);
  render(next);
});

document.querySelector('#reset').addEventListener('click', () => {
  storage.remove(KEY);
  form.reset();
  render({ name: '', theme: 'light' });
  console.log('настройки сброшены');
});

/*
  ЗАМЕЧАНИЕ О ЧАСТОТЕ ЗАПИСИ: setItem синхронный. Писать на каждое нажатие
  клавиши в большом объекте — плохая идея; в реальном проекте это
  оборачивают в debounce (Блок 1.4, тема 3).
*/

// ============================================================
// 5. SESSIONSTORAGE И СИНХРОНИЗАЦИЯ ВКЛАДОК
// ============================================================

console.log('\n--- 5. session и вкладки ---');

sessionStorage.setItem('demo:tab-visit', String(Date.now()));
console.log('sessionStorage живёт до закрытия вкладки:',
  sessionStorage.getItem('demo:tab-visit') !== null);

/*
  Событие storage — единственный штатный способ узнать, что ДРУГАЯ вкладка
  того же оригина изменила localStorage. Важно: в той вкладке, где
  изменение произошло, событие НЕ срабатывает — только у «соседей».
  Именно так синхронизируют выход из аккаунта во всех вкладках сразу.
*/
window.addEventListener('storage', (event) => {
  console.log('другая вкладка изменила', event.key,
    'было:', event.oldValue, 'стало:', event.newValue);
});
console.log('открой эту же страницу во второй вкладке и поменяй форму —');
console.log('здесь появится сообщение от события storage');

// ============================================================
// 6. ЧТО КУДА КЛАСТЬ
// ============================================================

/*
  localStorage    — настройки интерфейса, черновики форм, «не показывать
                    снова», кэш некритичных данных. До закрытия не исчезнет.
  sessionStorage  — состояние одного сценария в одной вкладке: шаг визарда,
                    возврат на предыдущий экран.
  cookie          — то, что нужно СЕРВЕРУ на каждом запросе (сессия). Уходит
                    в каждый HTTP-запрос, поэтому мал по объёму.
  IndexedDB       — большие объёмы и асинхронный доступ (офлайн-данные).

  ЧЕГО НЕ КЛАСТЬ В localStorage НИКОГДА:
    токены доступа и любые секреты. Хранилище читается любым JS на
    странице, включая внедрённый через XSS. Сессионные токены —
    в httpOnly-cookie, куда JS не дотянется.
    Персональные данные — тоже не стоит: они остаются на чужом компьютере
    после закрытия браузера.
*/

// Уборка демо-ключей, чтобы не мусорить в хранилище браузера
['demo:number', 'demo:flag', 'demo:nothing', 'demo:settings', 'demo:broken']
  .forEach((key) => localStorage.removeItem(key));
console.log('\nдемо-ключи убраны, prefs оставлены намеренно');

/*
  МИНИ-ШПАРГАЛКА

  API (одинаков у local и session):
    setItem(key, value) / getItem(key) / removeItem(key) / clear()
    length, key(i)
    getItem у отсутствующего ключа → null (не undefined)

  ТИПЫ:
    хранятся ТОЛЬКО строки, всё остальное приводится молча
    объекты: JSON.stringify при записи, JSON.parse при чтении
    JSON теряет undefined/функции/Symbol, ломает Date, опустошает Map/Set

  НАДЁЖНОСТЬ:
    всегда try/catch: битый JSON, QuotaExceededError, приватный режим
    всегда значение по умолчанию при отсутствии данных
    ключи с префиксом приложения: 'myapp:theme'
    setItem синхронный — частые записи через debounce

  ОБЛАСТЬ ДЕЙСТВИЯ:
    привязано к оригину (протокол + домен + порт)
    localStorage — все вкладки, до явного удаления
    sessionStorage — одна вкладка, до её закрытия
    событие 'storage' — приходит только в ДРУГИЕ вкладки

  БЕЗОПАСНОСТЬ:
    никаких токенов и секретов — читается любым JS, включая XSS
    сессия — в httpOnly-cookie

  ОЖИДАЕМОЕ ПОВЕДЕНИЕ: открой index.html с этим скриптом, введи имя и
  выбери тему — обнови страницу, значения восстановятся. В DevTools →
  Application → Local Storage виден ключ demo:prefs. Разделы 1–3 в консоли:
  обрати внимание, что Boolean(getItem('demo:flag')) даёт true, хотя
  записывали false.
*/
