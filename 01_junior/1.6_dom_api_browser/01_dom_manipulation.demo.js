/*
  Блок 1.6 · Тема 1: Выборка и изменение DOM

  ГЛАВНАЯ ИДЕЯ: DOM — это не HTML-текст, а дерево ОБЪЕКТОВ, которое браузер
  построил, прочитав разметку. Менять его можно двумя способами:
    — как строку (innerHTML) — быстро писать, но легко открыть XSS-дыру и
      уничтожить существующие узлы вместе с их обработчиками;
    — как объекты (createElement / textContent / append) — многословнее,
      зато безопасно и точечно.

  Второе, что определяет качество кода: каждое обращение к DOM стоит дорого,
  а изменение может вызвать пересчёт раскладки (reflow). Поэтому правило:
  читать и писать пачками, вставлять одним куском, а не по элементу.

  КАК ЗАПУСТИТЬ: откройте index.html в браузере (в нём этот файл уже
  подключён), DevTools → Console. Node.js здесь не подойдёт — нужен DOM.
*/

'use strict';

const app = document.querySelector('#app');

// Разметка, с которой работает демо. Создаём из строки — единственное
// место, где innerHTML уместен: строка полностью наша, без данных
// пользователя (подробнее про XSS — в разделе 4).
app.innerHTML = `
  <section id="demo">
    <h2 id="title">Демо DOM API</h2>
    <p class="text">Первый абзац</p>
    <p class="text" data-role="highlight">Второй абзац</p>
    <ul id="list">
      <li class="item">Пункт 1</li>
      <li class="item">Пункт 2</li>
    </ul>
    <button id="btn" type="button" disabled>Кнопка</button>
    <div class="row" id="playground"></div>
  </section>
`;

// ============================================================
// 1. ВЫБОРКА
// ============================================================

console.log('--- 1. Выборка ---');

// querySelector / querySelectorAll — универсальный способ, синтаксис CSS.
// Работают от любого узла, не только от document.
const title = document.querySelector('#title');
const firstText = document.querySelector('.text');
const allTexts = document.querySelectorAll('.text');
const highlighted = document.querySelector('[data-role="highlight"]');
const nested = document.querySelector('#list .item'); // любой CSS-селектор

console.log(title.textContent, allTexts.length, highlighted.textContent);

// Старые методы быстрее на микроуровне, но разница неощутима:
console.log(document.getElementById('title') === title); // true

/*
  ВАЖНОЕ РАЗЛИЧИЕ — «живые» и «мёртвые» коллекции:
    querySelectorAll → статический NodeList: снимок на момент вызова
    getElementsByClassName / getElementsByTagName → HTMLCollection: живая,
      сама обновляется при изменении DOM. Живая коллекция в цикле —
      классический источник бесконечных циклов.
*/
const liveItems = document.getElementsByClassName('item');
const staticItems = document.querySelectorAll('.item');
const extraItem = document.createElement('li');
extraItem.className = 'item';
extraItem.textContent = 'Пункт 3';
document.querySelector('#list').append(extraItem);
// Обе коллекции получены ДО вставки, но живая уже знает о новом элементе:
console.log('живая:', liveItems.length, 'статическая:', staticItems.length); // 3 2

// NodeList — не массив: у него есть forEach, но нет map/filter.
console.log(Array.from(allTexts).map((el) => el.textContent));
console.log([...allTexts].filter((el) => el.dataset.role));

// Поиск вверх по дереву — незаменим в делегировании событий (тема 2)
console.log(firstText.closest('section').id); // 'demo'
console.log(firstText.matches('.text'));      // true

// Навигация по дереву: *Element*-версии пропускают текстовые узлы
// (переносы строк в разметке — тоже узлы, и это частый сюрприз)
const list = document.querySelector('#list');
console.log(list.childNodes.length, list.children.length); // разные числа!
console.log(list.firstElementChild.textContent);

// ============================================================
// 2. ТЕКСТ И СОДЕРЖИМОЕ
// ============================================================

console.log('\n--- 2. Текст ---');

title.textContent = 'Заголовок изменён';

/*
  textContent — текст как есть, без парсинга HTML. Безопасно и быстро.
  innerText   — «как видит пользователь»: учитывает CSS, скрытый текст
                не попадает, но чтение вызывает reflow. Дороже.
  innerHTML   — парсит строку как HTML. Мощно и опасно (раздел 4).
*/
const probe = document.createElement('p');
probe.textContent = '<b>это не станет жирным</b>';
console.log(probe.textContent);
console.log(probe.innerHTML); // теги экранированы: &lt;b&gt;...

// ============================================================
// 3. АТРИБУТЫ, СВОЙСТВА, КЛАССЫ, СТИЛИ
// ============================================================

console.log('\n--- 3. Атрибуты и классы ---');

const btn = document.querySelector('#btn');

// Атрибут (в разметке) и свойство (в объекте) — не одно и то же.
// Для булевых атрибутов важно именно свойство:
btn.disabled = false;                      // работает
btn.setAttribute('aria-pressed', 'false'); // а ARIA живёт в атрибутах
console.log(btn.getAttribute('disabled')); // null — атрибут снят
console.log(btn.hasAttribute('type'), btn.type);

// data-атрибуты — штатный способ хранить данные на элементе.
// data-user-id в разметке → dataset.userId в JS (kebab → camel).
btn.dataset.userId = '42';
console.log(btn.dataset.userId, btn.outerHTML);

// classList вместо ручной склейки className
btn.classList.add('box');
btn.classList.toggle('box--done');           // вкл/выкл
btn.classList.toggle('box--done', true);     // принудительно включить
console.log(btn.classList.contains('box'), [...btn.classList]);

/*
  СТИЛИ: element.style.* меняет ИНЛАЙН-стиль, то есть перебивает таблицу
  стилей и потом трудно снимается. Правильный подход — переключать класс,
  а сами значения держать в CSS. Инлайн-стиль оправдан только для
  вычисляемых на лету значений (координаты, проценты прогресса).
*/
btn.style.setProperty('--progress', '40%');  // CSS-переменная из JS
console.log(getComputedStyle(btn).display);  // итоговое значение, только чтение

// ============================================================
// 4. СОЗДАНИЕ И ВСТАВКА
// ============================================================

console.log('\n--- 4. Создание ---');

const playground = document.querySelector('#playground');

// Безопасный путь: создать узел, положить текст, вставить
const card = document.createElement('div');
card.className = 'box';
card.textContent = 'Создан через createElement';
playground.append(card);

/*
  ПОЧЕМУ НЕ innerHTML С ДАННЫМИ: строка парсится как HTML, поэтому любые
  теги из данных выполнятся. Это XSS.
*/
const userInput = '<img src=x onerror="console.log(\'XSS выполнен\')">';
const unsafe = document.createElement('div');
unsafe.textContent = `Безопасно: ${userInput}`; // тег стал текстом
playground.append(unsafe);
// unsafe.innerHTML = userInput;  ← так делать НЕЛЬЗЯ: код из данных выполнится

// Вторая беда innerHTML += : браузер пересоздаёт ВСЁ содержимое, старые
// узлы уничтожаются вместе с навешанными обработчиками, а не дополняются.

// Методы вставки:
const before = document.createElement('span');
before.textContent = '[до] ';
card.before(before);                    // перед элементом
card.after(document.createTextNode(' [после]'));
card.prepend('→ ');                     // первым ребёнком (строка тоже можно)
// insertAdjacentHTML — компромисс: парсит HTML, но НЕ трогает существующие
// узлы. Для доверенной строки это нормально:
playground.insertAdjacentHTML('beforeend', '<span class="box">вставлен строкой</span>');

// Клонирование
const clone = card.cloneNode(true); // true — вместе с потомками
clone.textContent = 'Клон';
playground.append(clone);

// Удаление и замена
const temp = document.createElement('div');
playground.append(temp);
temp.remove();
console.log('детей в playground:', playground.children.length);

// ============================================================
// 5. ПАКЕТНАЯ ВСТАВКА И ПРОИЗВОДИТЕЛЬНОСТЬ
// ============================================================

console.log('\n--- 5. Производительность ---');

/*
  ПЛОХО: вставка в цикле по одному — каждая вставка потенциально вызывает
  пересчёт раскладки.

    for (const item of items) list.append(makeLi(item));  // N вставок

  ХОРОШО: собрать всё вне документа и вставить ОДИН раз.
  DocumentFragment — «невидимый контейнер»: при вставке в DOM он
  растворяется, оставляя только детей.
*/
const fragment = document.createDocumentFragment();
for (let i = 4; i <= 6; i += 1) {
  const li = document.createElement('li');
  li.className = 'item';
  li.textContent = `Пункт ${i}`;
  fragment.append(li);
}
list.append(fragment); // одна вставка вместо трёх
console.log('пунктов в списке:', list.children.length);

/*
  LAYOUT THRASHING — вторая типовая беда: чередование чтения и записи.
  Каждое чтение геометрии (offsetWidth, getBoundingClientRect,
  getComputedStyle) заставляет браузер применить все отложенные изменения.

    ПЛОХО:  for (el of els) { el.style.width = el.offsetWidth + 10 + 'px'; }
    ХОРОШО: const widths = els.map(el => el.offsetWidth);   // сначала читаем
            els.forEach((el, i) => el.style.width = widths[i] + 10 + 'px');
*/
const widths = [...list.children].map((el) => el.offsetWidth); // читаем все
console.log('ширины пунктов прочитаны пачкой:', widths.length);

// ============================================================
// 6. РАЗМЕРЫ И КООРДИНАТЫ
// ============================================================

console.log('\n--- 6. Геометрия ---');

const rect = card.getBoundingClientRect();
console.log('позиция относительно вьюпорта:', Math.round(rect.top), Math.round(rect.width));
console.log('прокрутка страницы:', window.scrollY);
console.log('размер вьюпорта:', window.innerWidth, '×', window.innerHeight);

/*
  МИНИ-ШПАРГАЛКА

  ВЫБОРКА:
    querySelector / querySelectorAll — CSS-селекторы, статический NodeList
    getElementById — самый быстрый по id
    getElementsByClassName — ЖИВАЯ коллекция (осторожно в циклах)
    el.closest('.sel') — вверх по дереву; el.matches('.sel') — проверка
    el.children (элементы) против el.childNodes (включая текстовые узлы)
    NodeList → массив: Array.from(nodes) или [...nodes]

  СОДЕРЖИМОЕ:
    textContent — текст, безопасно (по умолчанию)
    innerText   — «как видит пользователь», дороже (reflow)
    innerHTML   — парсит HTML: только для доверенных строк

  АТРИБУТЫ И КЛАССЫ:
    el.disabled / el.value — свойства (актуальное состояние)
    get/set/hasAttribute — атрибуты (в том числе ARIA)
    el.dataset.userId ↔ data-user-id
    classList: add / remove / toggle(cls, force) / contains
    стили — через класс; el.style только для вычисляемых значений
    getComputedStyle(el) — итоговое значение, только чтение

  СОЗДАНИЕ И ВСТАВКА:
    createElement + textContent + append — безопасный путь
    append / prepend / before / after / replaceWith / remove
    insertAdjacentHTML(where, html) — не рушит существующие узлы
    cloneNode(true) — с потомками
    DocumentFragment — собрать вне DOM, вставить одним куском

  ПРОИЗВОДИТЕЛЬНОСТЬ:
    не вставлять по одному в цикле
    не чередовать чтение геометрии и запись стилей (layout thrashing)

  ОЖИДАЕМОЕ ПОВЕДЕНИЕ: открой index.html — на странице появится демо-блок,
  список из шести пунктов и несколько карточек в playground. В консоли —
  разделы 1–6. Ключевое для сверки: в разделе 1 живая коллекция показывает
  3, статическая — 2, хотя обе получены до вставки нового элемента.
*/
