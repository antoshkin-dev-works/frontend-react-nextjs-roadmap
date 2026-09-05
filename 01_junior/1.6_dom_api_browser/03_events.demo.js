/*
  Блок 1.6 · Тема 2: События и делегирование

  ГЛАВНАЯ ИДЕЯ: событие в браузере не «случается на элементе» — оно
  ПУТЕШЕСТВУЕТ по дереву в три фазы:
    1) capturing — от document вниз к цели;
    2) target    — на самой цели;
    3) bubbling  — от цели обратно вверх к document.
  По умолчанию обработчики срабатывают на всплытии (фаза 3). Именно из
  всплытия вырастает делегирование: один обработчик на контейнере
  обслуживает любое число потомков, включая ещё не созданные.

  Практический смысл: 500 кнопок — это 1 обработчик, а не 500. Плюс не
  нужно навешивать и снимать слушатели при каждом изменении списка.

  КАК ЗАПУСТИТЬ: в index.html раскомментируйте
  <script src="03_events.demo.js"></script>, откройте в браузере,
  DevTools → Console, и покликайте по элементам на странице.
*/

'use strict';

const app = document.querySelector('#app');

app.innerHTML = `
  <section id="events-demo">
    <h2>События</h2>

    <div id="outer" class="box">
      outer
      <div id="middle" class="box">
        middle
        <button id="inner" type="button">inner (кликни)</button>
      </div>
    </div>

    <h3>Делегирование</h3>
    <ul id="todo" class="row"></ul>
    <button id="add" type="button">Добавить пункт</button>

    <h3>Форма</h3>
    <form id="form">
      <input id="query" name="query" type="text" placeholder="поиск" />
      <button type="submit">Отправить</button>
    </form>

    <h3>Своё событие</h3>
    <div id="custom" class="box">жду сигнала…</div>
  </section>
`;

// ============================================================
// 1. addEventListener: ОСНОВА
// ============================================================

console.log('--- 1. Основы ---');

const inner = document.querySelector('#inner');

function onInnerClick(event) {
  console.log('клик по inner. Цель:', event.target.id);
}
inner.addEventListener('click', onInnerClick);

/*
  ПОЧЕМУ НЕ onclick=... и не el.onclick:
    — onclick в разметке смешивает поведение с разметкой и не работает при
      строгой CSP;
    — el.onclick хранит ровно ОДИН обработчик: второе присваивание молча
      затирает первое.
  addEventListener позволяет несколько независимых обработчиков и умеет
  опции (capture, once, passive, signal).
*/

// Снятие: нужна ТА ЖЕ ссылка на функцию. Анонимную стрелку снять нельзя —
// это самая частая причина «утёкших» обработчиков.
// inner.removeEventListener('click', onInnerClick);

// Современный способ снять пачку слушателей разом — AbortController:
const controller = new AbortController();
inner.addEventListener('mouseenter', () => console.log('навёл мышь'), {
  signal: controller.signal,
});
// controller.abort(); ← снимет все слушатели, созданные с этим signal.
// Ровно этот приём используется в cleanup у useEffect (Блок 1.10).

// once — обработчик снимется сам после первого срабатывания
inner.addEventListener('dblclick', () => console.log('двойной клик, больше не сработает'), {
  once: true,
});

// ============================================================
// 2. ФАЗЫ: ВСПЛЫТИЕ И ПОГРУЖЕНИЕ
// ============================================================

const outer = document.querySelector('#outer');
const middle = document.querySelector('#middle');

outer.addEventListener('click', () => console.log('  [всплытие] outer'));
middle.addEventListener('click', () => console.log('  [всплытие] middle'));
inner.addEventListener('click', () => console.log('  [всплытие] inner'));

// Третий аргумент true (или { capture: true }) — фаза погружения
outer.addEventListener('click', () => console.log('  [погружение] outer'), true);
middle.addEventListener('click', () => console.log('  [погружение] middle'), true);

/*
  Порядок при клике по кнопке:
    погружение outer → погружение middle → всплытие inner
    → всплытие middle → всплытие outer
  Обработчики на самой цели срабатывают в порядке их добавления,
  независимо от фазы.
*/

// event.target против event.currentTarget — ключевая пара:
outer.addEventListener('click', (event) => {
  console.log('  target (где кликнули):', event.target.id);
  console.log('  currentTarget (где висит обработчик):', event.currentTarget.id);
});

// stopPropagation — остановить дальнейшее движение события.
// Применять осознанно: соседний код, рассчитывающий на всплытие
// (закрытие модалки по клику вне, аналитика), молча перестанет работать.
// inner.addEventListener('click', (e) => e.stopPropagation());

// ============================================================
// 3. ДЕЛЕГИРОВАНИЕ — ГЛАВНЫЙ ПАТТЕРН ТЕМЫ
// ============================================================

console.log('\n--- 3. Делегирование ---');

const todo = document.querySelector('#todo');
let nextId = 1;

function addTodo() {
  const li = document.createElement('li');
  li.className = 'box';
  li.dataset.id = String(nextId);
  li.textContent = `Пункт ${nextId}`;

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'remove';
  removeBtn.textContent = '×';
  removeBtn.setAttribute('aria-label', `Удалить пункт ${nextId}`);

  li.append(' ', removeBtn);
  todo.append(li);
  nextId += 1;
}
addTodo(); addTodo(); addTodo();

document.querySelector('#add').addEventListener('click', addTodo);

/*
  ОДИН обработчик на контейнере обслуживает все кнопки удаления — включая
  те, что появятся позже. Ключ к этому — closest(): он поднимается от
  реальной цели клика вверх, пока не найдёт подходящий элемент.
*/
todo.addEventListener('click', (event) => {
  // Клик мог прийти по любому потомку — сначала проверяем, наш ли это узел
  const removeButton = event.target.closest('.remove');
  if (!removeButton) return;              // клик мимо — молча выходим

  const item = removeButton.closest('li');
  console.log('удаляем:', item.dataset.id);
  item.remove();
});

/*
  ЛОВУШКА: event.target — это САМЫЙ ГЛУБОКИЙ элемент под курсором. Если бы
  внутри кнопки была иконка <svg>, target оказался бы svg, и проверка
  event.target.matches('.remove') провалилась бы. closest() решает это.

  ГДЕ ДЕЛЕГИРОВАНИЕ НЕ РАБОТАЕТ: события, которые не всплывают —
  focus, blur, mouseenter, mouseleave. У них есть всплывающие аналоги:
  focusin / focusout, mouseover / mouseout.
*/

// ============================================================
// 4. ОБЪЕКТ СОБЫТИЯ
// ============================================================

const form = document.querySelector('#form');
const queryInput = document.querySelector('#query');

form.addEventListener('submit', (event) => {
  // preventDefault отменяет действие браузера по умолчанию: здесь —
  // перезагрузку страницы при отправке формы.
  event.preventDefault();
  console.log('\n--- 4. Форма ---');
  console.log('отправлено:', new FormData(form).get('query'));
});

// input — на каждое изменение значения; change — по завершении (потеря
// фокуса или выбор в select). Для живого поиска нужен input.
queryInput.addEventListener('input', (event) => {
  console.log('ввод:', event.target.value);
});

// Клавиатура: event.key — символ ('Enter', 'a'), event.code — физическая
// клавиша ('KeyA'). Для горячих клавиш — key плюс модификаторы.
queryInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.target.value = '';
    console.log('поле очищено по Escape');
  }
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    console.log('Ctrl/Cmd + Enter');
  }
});

/*
  PASSIVE-СЛУШАТЕЛИ: для scroll/touchmove браузер обязан ждать, вызовет ли
  обработчик preventDefault, и это тормозит прокрутку. Обещание не вызывать
  его снимает задержку:
    window.addEventListener('scroll', onScroll, { passive: true });
*/

// ============================================================
// 5. СВОИ СОБЫТИЯ
// ============================================================

const customBox = document.querySelector('#custom');

customBox.addEventListener('app:ready', (event) => {
  customBox.textContent = `получен сигнал: ${event.detail.message}`;
  customBox.classList.add('box--done');
  console.log('\n--- 5. Своё событие ---');
  console.log('detail:', event.detail);
});

// CustomEvent: данные кладутся в detail; bubbles нужен, чтобы событие
// всплывало (по умолчанию свои события НЕ всплывают).
customBox.dispatchEvent(new CustomEvent('app:ready', {
  detail: { message: 'данные загружены' },
  bubbles: true,
}));

// Программный клик — тем же механизмом, что и настоящий:
setTimeout(() => {
  console.log('\n--- 6. Программный клик по inner ---');
  inner.click(); // сработают все обработчики цепочки, как при живом клике
}, 300);

/*
  МИНИ-ШПАРГАЛКА

  ПОДПИСКА:
    el.addEventListener(type, handler, options)
    options: { capture, once, passive, signal }
    removeEventListener — нужна ТА ЖЕ ссылка на функцию
    AbortController + signal — снять пачку слушателей разом

  ФАЗЫ:
    погружение (capture) → цель → всплытие (bubbling, по умолчанию)
    event.target        — где реально произошло
    event.currentTarget — где висит обработчик
    stopPropagation()   — остановить движение (применять осознанно)
    preventDefault()    — отменить действие браузера

  ДЕЛЕГИРОВАНИЕ:
    один обработчик на контейнере + event.target.closest('.sel')
    работает для элементов, созданных позже
    НЕ всплывают: focus/blur/mouseenter/mouseleave
      → аналоги: focusin/focusout, mouseover/mouseout

  СОБЫТИЯ ФОРМ:
    submit + preventDefault
    input (каждое изменение) против change (по завершении)
    new FormData(form).get('name')

  КЛАВИАТУРА:
    event.key ('Enter', 'Escape') против event.code ('KeyA')
    event.ctrlKey / metaKey / shiftKey / altKey

  СВОИ СОБЫТИЯ:
    new CustomEvent('app:ready', { detail, bubbles: true })
    el.dispatchEvent(event)

  ОЖИДАЕМОЕ ПОВЕДЕНИЕ: открой index.html с этим скриптом. В консоли сразу
  появятся разделы 1, 5 и (через 300 мс) 6 — программный клик печатает всю
  цепочку фаз. Кликни по кнопке inner вручную и сверь порядок:
  погружение outer → погружение middle → всплытие inner → middle → outer.
  Понажимай «×» у пунктов — их удаляет ОДИН обработчик на списке.
*/
