/*
  Блок 1.6 · Тема 2: События и делегирование — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Разметку (MARKUP)
  менять нельзя. Проверять результат нужно РУКАМИ: кликать, вводить текст,
  нажимать клавиши — и смотреть в консоль.

  КАК ЗАПУСТИТЬ: в index.html раскомментируйте
  <script src="04_events.task.js"></script> (остальные закомментируйте),
  откройте index.html в браузере, DevTools → Console.
  Не подглядывайте в 03_events.demo.js, пока не попробуете сами.
*/

'use strict';

const app = document.querySelector('#app');

// Разметка-полигон. НЕ МЕНЯТЬ.
app.innerHTML = `
  <section id="practice">
    <h2>События — практика</h2>

    <div id="grandparent" class="box">
      grandparent
      <div id="parent" class="box">
        parent
        <button id="child" type="button">child <span id="icon">★</span></button>
      </div>
    </div>

    <h3>Список</h3>
    <ul id="list" class="row">
      <li class="item box" data-id="1">Первый <button class="remove" type="button" aria-label="Удалить">×</button></li>
      <li class="item box" data-id="2">Второй <button class="remove" type="button" aria-label="Удалить">×</button></li>
    </ul>
    <button id="add" type="button">Добавить пункт</button>

    <h3>Форма</h3>
    <form id="form">
      <input id="search" name="search" type="text" placeholder="поиск" />
      <button type="submit">Найти</button>
    </form>
    <p id="status" class="hint">статус: ожидание</p>
  </section>
`;


// ============================================================
// ЗАДАНИЕ 1: Повесьте на #child обработчик клика, печатающий 'клик!'.
// Используйте современный способ подписки, а не el.onclick — и объясните
// в комментарии, чем он лучше.
// ============================================================
document.querySelector('#child').addEventListener('click', () => {
  console.log('клик!');
});
/*
  Ответ (почему addEventListener, а не onclick):

  onclick — одно свойство: второе присваивание молча затирает первый
  обработчик (свой или чужой — библиотеки, другого модуля).
  addEventListener копит слушателей независимо, и у него есть опции:
  capture (фаза погружения), once, passive, signal (снять пачкой).
*/


// ============================================================
// ЗАДАНИЕ 2: Повесьте на #grandparent, #parent и #child обработчики,
// печатающие, кто сработал. Затем ПРЕДСКАЖИТЕ порядок вывода при клике
// по кнопке — до того, как кликнете.
// ============================================================
['#grandparent', '#parent', '#child'].forEach((selector) => {
  document.querySelector(selector).addEventListener('click', () => {
    console.log('сработал', selector);
  });
});
/*
  Ответ (порядок и почему):

  #child → #parent → #grandparent. По умолчанию обработчики вешаются на
  фазу всплытия: событие сначала доходит до цели (кнопки), а потом
  поднимается по предкам вверх до document и window.
*/


// ============================================================
// ЗАДАНИЕ 3: Добавьте на #grandparent ещё один обработчик — на фазе
// ПОГРУЖЕНИЯ. Проверьте, что теперь он срабатывает раньше всех.
// ============================================================
document.querySelector('#grandparent').addEventListener(
  'click',
  () => console.log('grandparent (погружение) — первым'),
  { capture: true }, // фаза погружения: window → ... → цель, до всплытия
);


// ============================================================
// ЗАДАНИЕ 4: Кликните по звёздочке ★ внутри кнопки и напечатайте
// event.target и event.currentTarget. Объясните в комментарии, почему
// они разные и в какой момент это становится источником багов.
// ============================================================
document.querySelector('#child').addEventListener('click', (event) => {
  console.log('target:', event.target, 'currentTarget:', event.currentTarget);
});
/*
  Ответ (target против currentTarget):

  target — самый глубокий элемент, по которому реально кликнули (<span>
  со звёздочкой). currentTarget — элемент, на котором висит ЭТОТ
  обработчик (кнопка). Баг появляется, когда пишут event.target.dataset.id
  или event.target.disabled, ожидая кнопку: клик по иконке внутри даёт
  <span>, и данные «пропадают». Нужна кнопка — берите currentTarget
  (или target.closest(...) при делегировании).
*/


// ============================================================
// ЗАДАНИЕ 5: Реализуйте удаление пунктов через ДЕЛЕГИРОВАНИЕ: ОДИН
// обработчик на #list, который удаляет пункт при клике по его «×».
// Требования:
//   — ни одного обработчика на самих кнопках;
//   — должно работать и для пунктов, добавленных позже (задание 6);
//   — клик мимо кнопки (по тексту пункта) ничего не делает.
// Подсказка: event.target может оказаться не кнопкой, а её потомком.
// ============================================================
const list = document.querySelector('#list');
list.addEventListener('click', (event) => {
  const removeButton = event.target.closest('.remove');
  if (!removeButton || !list.contains(removeButton)) return; // клик мимо «×»
  removeButton.closest('.item').remove();

  // Задание 12: сообщаем наружу, что список изменился.
  list.dispatchEvent(
    new CustomEvent('list:changed', {
      bubbles: true, // без этого до document событие не дойдёт
      detail: { count: list.querySelectorAll('.item').length },
    }),
  );
});


// ============================================================
// ЗАДАНИЕ 6: Кнопка #add должна добавлять новый пункт того же вида
// (с «×» и data-id). Удаление новых пунктов должно работать БЕЗ единой
// новой строки в обработчиках — если это не так, вернитесь к заданию 5.
// ============================================================
let nextId = 3;
document.querySelector('#add').addEventListener('click', () => {
  const item = document.createElement('li');
  item.className = 'item box';
  item.dataset.id = String(nextId);
  item.textContent = `Пункт ${nextId} `;

  const removeButton = document.createElement('button');
  removeButton.className = 'remove';
  removeButton.type = 'button';
  removeButton.setAttribute('aria-label', 'Удалить');
  removeButton.textContent = '×';

  item.append(removeButton);
  list.append(item); // удаление работает само: слушатель висит на #list
  nextId += 1;
});


// ============================================================
// ЗАДАНИЕ 7: Форма сейчас перезагружает страницу при отправке. Сделайте
// так, чтобы вместо этого в #status выводилось 'статус: ищем "<текст>"',
// а страница не перезагружалась. Значение поля возьмите из FormData.
// ============================================================
const form = document.querySelector('#form');
const status = document.querySelector('#status');
form.addEventListener('submit', (event) => {
  event.preventDefault(); // отменяем действие браузера — перезагрузку
  const query = new FormData(form).get('search'); // по атрибуту name
  status.textContent = `статус: ищем "${query}"`;
});


// ============================================================
// ЗАДАНИЕ 8: Живой поиск. На каждое изменение значения #search выводите
// в #status длину введённого текста. Выберите между событиями input и
// change осознанно и объясните выбор в комментарии.
// ============================================================
const search = document.querySelector('#search');
search.addEventListener('input', () => {
  status.textContent = `статус: введено ${search.value.length} симв.`;
});
/*
  Ответ (input против change):

  input срабатывает на КАЖДОЕ изменение значения — набор, удаление,
  вставку мышью, автозаполнение. change у текстового поля срабатывает
  только когда поле теряет фокус с изменённым значением (или по Enter),
  то есть «живого» поиска с ним не получится. change уместен для
  checkbox/select/итогового значения, input — для реакции по ходу ввода.
*/


// ============================================================
// ЗАДАНИЕ 9: Клавиатура. В поле #search:
//   — Escape очищает поле;
//   — Ctrl+Enter (или Cmd+Enter на Mac) печатает 'быстрая отправка'.
// Используйте свойство события, дающее логический символ клавиши,
// а не физическую кнопку.
// ============================================================
search.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    search.value = '';
    return;
  }
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault(); // иначе Enter в поле ещё и отправит форму
    console.log('быстрая отправка');
  }
});
// event.key — логический символ ('Escape', 'Enter', 'я' в русской
// раскладке), event.code — физическая клавиша ('KeyZ'). Для горячих
// клавиш «по смыслу» нужен key.


// ============================================================
// ЗАДАНИЕ 10: Обработчик ниже невозможно снять — removeEventListener
// ничего не делает. Найдите причину и почините так, чтобы вызов
// detach() действительно отписывал обработчик.
// ============================================================
const child = document.querySelector('#child');
const onMouseEnter = () => console.log('навёл');
child.addEventListener('mouseenter', onMouseEnter);
function detach() {
  child.removeEventListener('mouseenter', onMouseEnter);
}
// Проверка: навести на кнопку → 'навёл'; в консоли вызвать detach() →
// навести снова → тишина.
/*
  Ответ (почему исходный вариант не работает):

  removeEventListener ищет слушателя по ССЫЛКЕ на функцию (плюс тип и
  capture). Две одинаковые стрелки — два разных объекта, поэтому снимать
  было нечего. Функцию нужно сохранить в переменную и передать одну и ту
  же ссылку в add и remove.
*/


// ============================================================
// ЗАДАНИЕ 11: Снимите СРАЗУ НЕСКОЛЬКО обработчиков одним вызовом.
// Повесьте на #child три слушателя (click, mouseenter, mouseleave) так,
// чтобы их все можно было отключить одной строкой.
// Подсказка: тот же механизм используется в cleanup у useEffect.
// ============================================================
const childListeners = new AbortController();
const { signal } = childListeners;
child.addEventListener('click', () => console.log('11: click'), { signal });
child.addEventListener('mouseenter', () => console.log('11: enter'), { signal });
child.addEventListener('mouseleave', () => console.log('11: leave'), { signal });

// Снимаем через 10 секунд, чтобы успеть увидеть, что слушатели работали.
setTimeout(() => {
  childListeners.abort(); // одна строка — все три слушателя сняты
  console.log('Задание 11: все слушатели сняты');
}, 10_000);


// ============================================================
// ЗАДАНИЕ 12 (сложнее): Своё событие. Сделайте так, чтобы при удалении
// пункта (задание 5) список генерировал всплывающее событие
// 'list:changed' с detail = { count: <сколько осталось> }, а обработчик
// НА УРОВНЕ document ловил его и писал количество в #status.
// ============================================================
// Генерация события — в обработчике задания 5, сразу после remove().
document.addEventListener('list:changed', (event) => {
  status.textContent = `статус: в списке ${event.detail.count} пункт(ов)`;
});


// ============================================================
// ЗАДАНИЕ 13 (сложнее): Почему делегирование не сработает для события
// focus? Проверьте это: повесьте на #form обработчик 'focus' и убедитесь,
// что при фокусе на #search он не срабатывает. Затем почините, выбрав
// правильное событие.
// ============================================================
form.addEventListener('focus', () => {
  console.log('13: focus на форме'); // не выведется: focus не всплывает
});
form.addEventListener('focusin', (event) => {
  console.log('13: focusin на форме, фокус у', event.target.id);
});
/*
  Ответ (какие события не всплывают и чем их заменить):

  focus/blur, mouseenter/mouseleave, load/error у ресурсов, scroll у
  элемента — не всплывают, поэтому обработчик на предке их не видит.
  Для делегирования берут всплывающие парные события: focusin/focusout
  вместо focus/blur, mouseover/mouseout вместо mouseenter/mouseleave.
  (Запасной вариант — поймать не всплывающее событие на фазе погружения:
  { capture: true }.)
*/


// ============================================================
// ЗАДАНИЕ 14 (ревью-вопрос, без кода): Объясните словами (без
// документации), зачем нужно делегирование — назовите две разные выгоды,
// а не одну. Затем объясните, почему `event.target.closest('.remove')`
// надёжнее, чем `event.target.classList.contains('remove')`.
// Это часть "explain-to-a-friend" теста из Части 1 ROADMAP.md.
// ============================================================
/*
  Ответ:

  Выгода 1 — динамика: один слушатель на контейнере обслуживает и
  элементы, которых ещё нет (добавленные позже), — не надо вешать и
  снимать обработчики при каждом рендере.
  Выгода 2 — ресурсы и простота: один обработчик вместо сотни на
  длинном списке — меньше памяти, меньше кода подписки/отписки и
  утечек при удалении элементов.

  closest('.remove') поднимается от target вверх и находит кнопку, даже
  если кликнули по её потомку (иконке, <span>, <svg> внутри «×»).
  classList.contains проверяет только сам target — клик по вложенному
  элементу молча не сработает. Плюс проверка list.contains(...) отсекает
  совпадение с .remove где-то выше контейнера.
*/
