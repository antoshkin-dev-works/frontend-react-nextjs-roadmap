/*
  Блок 1.9 · Тема 3: useState и события — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck не показывает ошибок
  в этом задании. any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «06_state_basics.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck (там же); в заданиях 1 и 4 — ещё
                  npm run lint
  Всё решается материалом 05_state_basics.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 4;
  з.4 ← п. 5; з.5 ← п. 6; з.6 ← п. 7; з.7 ← п. 8; з.8 ← п. 5 и
  Блок 1.4 (03, п. 5: вложенный объект); з.9 ← п. 3.
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).

  checkActions(…) под каждым заданием — проверка из check.tsx для state:
  сама нажимает кнопки и вводит текст (что именно — серой строкой
  «Проверка: …» под заголовком), потом сравнивает разметку посимвольно.
  Компонент над проверкой — живой: нажимайте сами. Сценарий проверка
  прогоняет дважды, с нуля: если второй прогон дал другую разметку,
  компонент или обработчик меняет данные снаружи. Здесь HTML снимает
  браузер — <input> в нём записан без /.
*/
import { useState } from 'react';
import type { ChangeEvent } from 'react';
import './05_state_basics.demo.css';
import { checkActions } from './check';

// ============================================================
// ЗАДАНИЕ 1 (обработчик события, п. 1): Кнопки выбора размера S, M, L.
// tsc подчёркивает все три onClick, проверка показывает ошибку
// отрисовки, а ESLint молчит только из-за пары директив вокруг
// компонента. Исправьте три onClick (pickSize не трогайте) и удалите
// обе директивы: npm run lint без ошибок в этом задании.
// ============================================================

function SizePicker() {
  const [size, setSize] = useState('M');
  function pickSize(next: string) {
    setSize(next);
  }
  // исправьте три onClick
  return (
    <>
      <p>Размер: {size}</p>
      <p className="shop-row">
        <button
          className="shop-button"
          type="button"
          onClick={() => pickSize('S')}
        >
          S
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => pickSize('M')}
        >
          M
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => pickSize('L')}
        >
          L
        </button>
      </p>
    </>
  );
}

const task1 = checkActions(
  'Задание 1',
  <SizePicker />,
  [{ click: 'L' }, { click: 'S' }],
  '<p>Размер: S</p><p class="shop-row"><button class="shop-button" type="button">S</button><button class="shop-button" type="button">M</button><button class="shop-button" type="button">L</button></p>',
);

// ============================================================
// ЗАДАНИЕ 2 (useState, п. 2): Напишите FavoriteButton — абзац с
// классом shop-row: «В избранном: 0» и кнопка «♡» (класс shop-button,
// type="button"). Клик по кнопке — +1. Разметка — как у Quantity в
// п. 2 demo.
// ============================================================
// state, обработчик и разметка FavoriteButton
function FavoriteButton() {
  const [favorites, setFavorites] = useState(0);
  function addFavorites() {
    setFavorites(favorites + 1);
  }
  return (
    <p className="shop-row">
      В избранном: {favorites}
      <button className="shop-button" type="button" onClick={addFavorites}>
        ♡
      </button>
    </p>
  );
}
const task2 = checkActions(
  'Задание 2',
  <FavoriteButton />,
  [{ click: '♡' }, { click: '♡' }, { click: '♡' }],
  '<p class="shop-row">В избранном: 3<button class="shop-button" type="button">♡</button></p>',
);

// ============================================================
// ЗАДАНИЕ 3 (функция-обновитель, п. 4): Кнопка «+2» начисляет два
// бонусных балла — двумя вызовами setPoints: каждый вызов — отдельное
// начисление. Но баллы растут на 1. Исправьте оба вызова; не заменяйте
// их одним setPoints(points + 2).
// ============================================================
function BonusPoints() {
  const [points, setPoints] = useState(0);
  function handleBonus() {
    // исправьте оба вызова
    setPoints((p) => p + 1);
    setPoints((p) => p + 1);
  }
  return (
    <p className="shop-row">
      Баллы: {points}
      <button className="shop-button" type="button" onClick={handleBonus}>
        +2
      </button>
    </p>
  );
}
const task3 = checkActions(
  'Задание 3',
  <BonusPoints />,
  [{ click: '+2' }, { click: '+2' }],
  '<p class="shop-row">Баллы: 4<button class="shop-button" type="button">+2</button></p>',
);

// ============================================================
// ЗАДАНИЕ 4 (объект в state, п. 5): «Переименовать» должна сменить
// название товара на «Чайник электрический», но на странице ничего не
// меняется. Исправьте обработчик и удалите директиву: npm run lint без
// ошибок и предупреждений в этом задании.
// ============================================================
function RenameProduct() {
  const [product, setProduct] = useState({ title: 'Чайник', price: 1500 });
  function handleRename() {
    // исправьте обработчик
    setProduct({ ...product, title: 'Чайник электрический' });
  }
  return (
    <p className="shop-row">
      {product.title}: {product.price} ₽
      <button className="shop-button" type="button" onClick={handleRename}>
        Переименовать
      </button>
    </p>
  );
}
const task4 = checkActions(
  'Задание 4',
  <RenameProduct />,
  [{ click: 'Переименовать' }],
  '<p class="shop-row">Чайник электрический: 1500 ₽<button class="shop-button" type="button">Переименовать</button></p>',
);

// ============================================================
// ЗАДАНИЕ 5 (массив в state, п. 6): Список желаний. «+ Лампа» должна
// добавить лампу в конец списка, но экран не обновляется. Исправьте
// handleAddLamp и напишите handleRemoveMug — убрать из списка «Кружка».
// ============================================================
function Wishlist() {
  const [items, setItems] = useState(['Чайник', 'Кружка']);
  function handleAddLamp() {
    // исправьте добавление
    setItems([...items, 'Лампа']);
  }
  function handleRemoveMug() {
    // уберите «Кружка» из списка
    setItems(items.filter((item) => item !== 'Кружка'));
  }
  return (
    <p className="shop-row">
      Хочу: {items.join(', ')}
      <button className="shop-button" type="button" onClick={handleAddLamp}>
        + Лампа
      </button>
      <button className="shop-button" type="button" onClick={handleRemoveMug}>
        − Кружка
      </button>
    </p>
  );
}
const task5 = checkActions(
  'Задание 5',
  <Wishlist />,
  [{ click: '+ Лампа' }, { click: '− Кружка' }],
  '<p class="shop-row">Хочу: Чайник, Лампа<button class="shop-button" type="button">+ Лампа</button><button class="shop-button" type="button">− Кружка</button></p>',
);

// ============================================================
// ЗАДАНИЕ 6 (тип события, п. 7): Поле промокода: под полем — код,
// заглавными буквами: ввели «sale» — «Код: SALE». Напишите handleChange
// отдельной функцией, с типом события. Тип импортируйте сами — строка
// импорта есть в п. 7 demo. Заглавные буквы — метод строки
// toUpperCase() (Блок 1.3).
// ============================================================
function PromoCode() {
  const [code, setCode] = useState('');
  // параметр с типом и тело handleChange
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const userInput = e.target.value;
    setCode(userInput.toUpperCase());
  }
  return (
    <>
      <label className="shop-field">
        Промокод
        <input
          className="shop-field__input"
          type="text"
          onChange={handleChange}
        />
      </label>
      <p>Код: {code}</p>
    </>
  );
}
const task6 = checkActions(
  'Задание 6',
  <PromoCode />,
  [{ type: 'sale', into: 'Промокод' }],
  '<label class="shop-field">Промокод<input class="shop-field__input" type="text"></label><p>Код: SALE</p>',
);

// ============================================================
// ЗАДАНИЕ 7 (useState<T>, п. 8): «Недавно смотрели» — список, который
// начинается пустым. На странице уже ✓: в JS типов нет, и код
// работает. Но tsc подчёркивает оба вызова setViewed. Исправьте одну
// строку — с useState; задание решено, когда tsc в нём молчит.
// ============================================================
function RecentlyViewed() {
  // исправьте строку с useState
  const [viewed, setViewed] = useState<string[]>([]);
  return (
    <p className="shop-row">
      Смотрели: {viewed.join(', ')}
      <button
        className="shop-button"
        type="button"
        onClick={() => setViewed([...viewed, 'Чайник'])}
      >
        Чайник
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setViewed([...viewed, 'Кружка'])}
      >
        Кружка
      </button>
    </p>
  );
}
const task7 = checkActions(
  'Задание 7',
  <RecentlyViewed />,
  [{ click: 'Чайник' }, { click: 'Кружка' }],
  '<p class="shop-row">Смотрели: Чайник, Кружка<button class="shop-button" type="button">Чайник</button><button class="shop-button" type="button">Кружка</button></p>',
);

// ============================================================
// ЗАДАНИЕ 8 (сложнее, п. 5 и Блок 1.4, 03, п. 5): Город доставки
// лежит во вложенном объекте delivery. Коллега скопировал заказ
// spread'ом и поменял город в копии. Экран обновился, а проверка — ✗:
// второй прогон начинается уже с Казани. Начальное значение state —
// объект firstOrder из модуля: useState хранит ссылку на него, а не
// копию. Исправьте обработчик так, чтобы firstOrder остался прежним.
// ============================================================
const firstOrder = {
  title: 'Чайник',
  delivery: { city: 'Москва', days: 2 },
};

function OrderDelivery() {
  const [order, setOrder] = useState(firstOrder);
  function handleMove() {
    // исправьте обработчик
    const next = { ...order, delivery: { ...order.delivery, city: 'Казань' } };
    setOrder(next);
  }
  return (
    <p className="shop-row">
      {order.title}: {order.delivery.city}, {order.delivery.days} дн.
      <button className="shop-button" type="button" onClick={handleMove}>
        В Казань
      </button>
    </p>
  );
}
const task8 = checkActions(
  'Задание 8',
  <OrderDelivery />,
  [{ click: 'В Казань' }],
  '<p class="shop-row">Чайник: Казань, 2 дн.<button class="shop-button" type="button">В Казань</button></p>',
);

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): Коллега на ревью пишет: «После
// каждого setQuantity React перерисовывает всю страницу заново. Поэтому
// текст в поле комментария (п. 3 demo) надо хранить в state — иначе он
// пропадёт при клике на +1». Прав ли он? Что на самом деле происходит
// после setQuantity — по шагам, 2–3 фразы.
// ============================================================
/*
  Ответ (прав ли коллега и что происходит после setQuantity):

  Это не так, Реакт не перерисовыват всю страницу, он с помощью фаз render и commit определает что именно изменилось и сравнивает с тем что было, и перерисовывает только то что действительно изменилось.
  render - вызывает QuantityWithNote и получает его jsx, в этот момент ничего не меняется на странице.
  commit - React сравнивает новый JSX с прошлым и меняет в DOM только разницу
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function StateBasicsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">06 · useState и события — задания</h1>
      <p className="lesson__lead">
        ✓ — разметка после действий совпала посимвольно, ✗ — под заданием видно,
        чем она отличается. Задание 9 — письменное, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
      {task8}
    </article>
  );
}
