/*
  Блок 1.6 · Тема 1: Выборка и изменение DOM — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Разметку внизу
  (переменная MARKUP) менять нельзя — задача в том, чтобы дотянуться до
  нужных узлов селекторами, а не переписать HTML под себя.

  КАК ЗАПУСТИТЬ: в index.html раскомментируйте
  <script src="02_dom_manipulation.task.js"></script> (и закомментируйте
  остальные), откройте index.html в браузере, DevTools → Console.
  Не подглядывайте в 01_dom_manipulation.demo.js, пока не попробуете сами.
*/

'use strict';

const app = document.querySelector('#app');

// Разметка-полигон. НЕ МЕНЯТЬ.
app.innerHTML = `
  <section id="board">
    <h2 id="board-title">Доска задач</h2>
    <ul id="tasks">
      <li class="task" data-id="1" data-done="false">Сверстать шапку</li>
      <li class="task" data-id="2" data-done="true">Настроить сетку</li>
      <li class="task" data-id="3" data-done="false">Проверить адаптив</li>
    </ul>
    <p class="hint">Подсказка внизу</p>
    <button id="add" type="button">Добавить</button>
    <div id="output" class="row"></div>
  </section>
`;

// ============================================================
// ЗАДАНИЕ 1: Достаньте узлы в переменные, используя querySelector:
//   title  — заголовок доски
//   tasks  — все элементы задач (все три)
//   done   — только задача, у которой data-done="true"
//   list   — сам <ul>
// ============================================================
const title = document.querySelector('#board-title');
const tasks = document.querySelectorAll('#tasks .task');
const done = document.querySelector('#tasks .task[data-done="true"]');
const list = document.querySelector('#tasks');
console.log('Задание 1:', title?.textContent, tasks?.length, done?.textContent);
// ожидается: 'Доска задач' 3 'Настроить сетку'

// ============================================================
// ЗАДАНИЕ 2: tasks — это NodeList, а не массив. Получите массив ТЕКСТОВ
// всех задач. Найдите два способа превратить NodeList в массив, второй
// запишите в комментарии.
// ============================================================
const texts = Array.from(tasks).map((el) => el.textContent);
console.log('Задание 2:', texts);
/*
  Ответ (второй способ преобразования NodeList → Array):

  Консоль: Задание 2: ['Сверстать шапку', 'Настроить сетку', 'Проверить адаптив']

  Второй способ — spread, NodeList итерируемый:
  [...tasks].map((el) => el.textContent)
*/

// ============================================================
// ЗАДАНИЕ 3: Предскажите ДО запуска, какие числа выведет строка ниже и
// почему они различаются. Потом раскомментируйте и проверьте.
// ============================================================
console.log('Задание 3:', list.childNodes.length, list.children.length);
/*
  YOUR ANSWER HERE (два числа + почему они разные):

  Задание 3: 7 3 — совпало с прогнозом. childNodes дал 7 узлов: 3 элемента <li> плюс 4 текстовых узла (перевод строки и отступы до первого <li>, между первым и вторым, между вторым и третьим, и после последнего). children дал 3 — только элементы-дети, текстовые узлы отброшены.
*/

// ============================================================
// ЗАДАНИЕ 4: Живая и статическая коллекции. Получите обе ДО вставки
// нового элемента, вставьте задачу с классом task — и покажите, что
// длины стали разными.
// ============================================================
const liveTasks = document.getElementsByClassName('task'); // HTMLCollection — живая
const staticTasks = document.querySelectorAll('#tasks .task'); // NodeList — статическая

const newTask = document.createElement('li');
newTask.className = 'task';
newTask.textContent = 'Новая задача';
list.append(newTask);
console.log('Задание 4:', liveTasks?.length, staticTasks?.length); // 4 3

// ============================================================
// ЗАДАНИЕ 5: Замените текст заголовка на 'Мои задачи'. Используйте
// свойство, которое НЕ парсит HTML, и объясните в комментарии, чем оно
// отличается от innerHTML с точки зрения безопасности.
// ============================================================
title.textContent = 'Мои задачи';
/*
  Ответ (чем безопаснее и почему):

  textContent кладёт строку в узел КАК ТЕКСТ: символы < > & становятся
  просто символами, парсер HTML не вызывается. innerHTML отдаёт строку
  парсеру, и любые теги в ней становятся живыми узлами — вместе с
  onerror/onload и <script>-подобными трюками. Пока строка целиком наша
  (как MARKUP выше), разницы нет; как только в неё попадают данные
  пользователя или ответ API — innerHTML превращается в XSS.
*/

// ============================================================
// ЗАДАНИЕ 6: Данные пришли от пользователя и содержат HTML-инъекцию.
// Вставьте их в #output так, чтобы теги ОТОБРАЗИЛИСЬ КАК ТЕКСТ, а
// обработчик onerror не выполнился.
// ============================================================
const userInput = '<img src=x onerror="console.log(\'XSS!\')"> привет';
const output = document.querySelector('#output');
const safeNote = document.createElement('p');
safeNote.textContent = userInput; // тег стал текстом, onerror не существует
output.append(safeNote);
// Проверка: в консоли не должно появиться 'XSS!', а на странице должен
// быть виден сам текст с тегом.

// ============================================================
// ЗАДАНИЕ 7: Работа с data-атрибутами и классами. Для КАЖДОЙ задачи:
//   — если data-done === 'true', добавьте классы 'box' и 'box--done';
//   — иначе только 'box';
//   — запишите в data-атрибут index её порядковый номер (с единицы).
// Классы добавляйте через classList, не через className.
// ============================================================
document.querySelectorAll('#tasks .task').forEach((el, i) => {
  el.classList.add('box');
  el.classList.toggle('box--done', el.dataset.done === 'true');
  el.dataset.index = String(i + 1); // data-index="1", "2", ...
});
console.log('Задание 7:', document.querySelector('.task')?.dataset?.index); // '1'

// ============================================================
// ЗАДАНИЕ 8: Кнопка #add сейчас без ARIA-состояния. Установите ей
// атрибут aria-expanded="false" и свойство disabled = true.
// В комментарии объясните, почему одно ставится как АТРИБУТ, а другое —
// как СВОЙСТВО.
// ============================================================
const addBtn = document.querySelector('#add');
addBtn.setAttribute('aria-expanded', 'false');
addBtn.disabled = true;
console.log(
  'Задание 8:',
  addBtn?.getAttribute('aria-expanded'),
  addBtn?.disabled,
);
/*
  Ответ (атрибут против свойства):

  aria-* читают ассистивные технологии прямо из разметки — у них нет
  JS-свойства-двойника, поэтому только setAttribute. disabled — булев
  атрибут: его наличие = true, значение неважно. Свойство el.disabled
  отражает актуальное состояние и само синхронизирует атрибут
  (true → добавит, false → снимет); через setAttribute('disabled', 'false')
  кнопка осталась бы выключенной, потому что атрибут всё ещё есть.
*/

// ============================================================
// ЗАДАНИЕ 9: Создайте карточку БЕЗ innerHTML: <div class="box"> с текстом
// 'Создано через createElement' и вставьте её в #output первым элементом
// (не последним).
// ============================================================
const card = document.createElement('div');
card.className = 'box';
card.textContent = 'Создано через createElement';
output.prepend(card); // prepend — первым ребёнком, append — последним

// ============================================================
// ЗАДАНИЕ 10: Добавьте в список 20 новых задач так, чтобы вставка в DOM
// произошла ОДИН раз, а не двадцать. Тексты: 'Задача 4' … 'Задача 23'.
// Подсказка: нужен «невидимый контейнер», который растворяется при вставке.
// ============================================================
const fragment = document.createDocumentFragment();
for (let n = 4; n <= 23; n += 1) {
  const li = document.createElement('li');
  li.className = 'task';
  li.textContent = `Задача ${n}`;
  fragment.append(li); // в DOM пока ничего не происходит
}
list.append(fragment); // одна вставка: фрагмент растворяется, остаются <li>
console.log('Задание 10:', document.querySelectorAll('#tasks .task').length);

// ============================================================
// ЗАДАНИЕ 11: Код ниже — layout thrashing: он чередует чтение геометрии и
// запись стилей, заставляя браузер пересчитывать раскладку на каждой
// итерации. Перепишите в два прохода: сначала все чтения, потом все записи.
// ============================================================
const items = [...document.querySelectorAll('#tasks .task')];
const widths = items.map((el) => el.offsetWidth); // проход 1: только чтение
items.forEach((el, i) => {
  el.style.minWidth = `${widths[i] + 10}px`; // проход 2: только запись
});
// Было: чтение offsetWidth после записи style заставляло браузер применять
// отложенные стили и пересчитывать раскладку на КАЖДОЙ итерации (N reflow).
// Стало: все чтения идут по одной актуальной раскладке, записи копятся и
// применяются один раз (1 reflow).
console.log('Задание 11: готово');

// ============================================================
// ЗАДАНИЕ 12 (сложнее): Напишите функцию renderTask(task), которая по
// объекту { id, text, done } возвращает готовый DOM-узел:
//   <li class="task box" data-id="..." data-done="..."> с текстом задачи
//   и вложенной <button class="remove" aria-label="Удалить"> внутри.
// Ограничения: без innerHTML вообще; вернуть узел, а не строку.
// Затем отрендерите этим три объекта в #output одной вставкой.
// ============================================================
function renderTask(task) {
  const li = document.createElement('li');
  li.classList.add('task', 'box');
  li.classList.toggle('box--done', task.done);
  li.dataset.id = String(task.id);
  li.dataset.done = String(task.done); // data-done="true" | "false"
  li.append(task.text); // строка → текстовый узел, HTML не парсится

  const remove = document.createElement('button');
  remove.type = 'button'; // иначе внутри <form> кнопка станет submit
  remove.className = 'remove';
  remove.setAttribute('aria-label', 'Удалить');
  remove.textContent = '×';
  li.append(remove);

  return li;
}
const sample = [
  { id: 10, text: 'Первая', done: false },
  { id: 11, text: 'Вторая', done: true },
  { id: 12, text: 'Третья', done: false },
];
const sampleList = document.createElement('ul');
sampleList.append(...sample.map(renderTask)); // ul ещё вне DOM — вставок нет
output.append(sampleList); // одна вставка
console.log('Задание 12:', output.querySelectorAll('li.task .remove').length); // 3

// ============================================================
// ЗАДАНИЕ 13 (ревью-вопрос, без кода): Объясните словами (без
// документации), какие ДВЕ разные проблемы создаёт `container.innerHTML +=
// '<div>...</div>'` — одна про безопасность, вторая про уже существующие
// узлы страницы. Что использовать вместо этого в каждом из случаев?
// Это часть "explain-to-a-friend" теста из Части 1 ROADMAP.md.
// ============================================================
/*
  Ответ:

  1. Безопасность. Строка уходит в HTML-парсер, и если в ней есть хоть
     кусок чужих данных (имя пользователя, текст комментария, ответ API),
     теги из этих данных станут живыми узлами: <img onerror=...> выполнит
     код. Это XSS. Вместо этого — createElement + textContent (или
     el.append(строка)): данные кладутся как текст и никогда не парсятся.

  2. Существующие узлы. `+=` — это чтение innerHTML в строку, конкатенация
     и запись обратно. Браузер выбрасывает ВСЁ старое содержимое контейнера
     и парсит его заново. Старые узлы уничтожаются вместе с обработчиками
     событий, фокусом, введённым в инпуты текстом и ссылками на них в JS
     (переменные теперь указывают на мёртвые элементы). Плюс это дорого:
     перепарсить N узлов, чтобы добавить один. Вместо этого — append /
     insertAdjacentHTML('beforeend', html) для доверенной строки: они
     добавляют рядом, не трогая соседей.
*/
