/*
  Блок 1.10 · Тема 6: свои хуки — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений. any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev →
                  в списке слева «12_custom_hooks.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 11_custom_hooks.demo.tsx, з.5 — ещё
  07_rules_of_hooks.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 2 и п. 3 (Разбор: «Каждый вызов — свой state»); з.5 ← п. 1,
  п. 3 и demo 07, п. 2 (Разбор: «можно — верхний уровень своего хука»);
  з.6 ← п. 1 (Разбор: «Хук — только функция, внутри которой есть хуки»).
  Ярусы: задания 1–4 — база; 5 — (сложнее), необязательное;
  6 — (ревью-вопрос).

  Проверки — из check.tsx: checkActions рисует компонент в StrictMode,
  выполняет действия и сравнивает разметку сразу после них, как в
  Блоке 1.9. Живые примеры под проверками пишут в localStorage ключи
  task12: — начать заново: удалить их в DevTools → Application → Local
  Storage.
*/
import { useState } from 'react';
import './01_useEffect.demo.css';
import { checkActions } from './check';

// ============================================================
// ЗАДАНИЕ 1 (свой хук, п. 1): Отзывы о тостере открываются и
// закрываются кнопкой. Reviews уже вызывает useToggle, но хук пока
// ничего не переключает. Допишите useToggle.
// ============================================================
function useToggle(initial: boolean): [boolean, () => void] {
  // state и функция-переключатель
  const [on, setOn] = useState(initial);
  return [on, () => setOn(!on)];
}

function Reviews() {
  const [open, toggle] = useToggle(false);
  return (
    <p className="shop-row">
      Отзывы: 2
      <button className="shop-button" type="button" onClick={toggle}>
        {open ? 'Скрыть отзывы' : 'Показать отзывы'}
      </button>
      {open && '«Быстро греет» · «Тихий»'}
    </p>
  );
}
const task1 = checkActions(
  'Задание 1',
  <Reviews />,
  [{ click: 'Показать отзывы' }, { click: 'Скрыть отзывы' }],
  '<p class="shop-row">Отзывы: 2<button class="shop-button" type="button">Показать отзывы</button></p>',
);

// ============================================================
// ЗАДАНИЕ 2 (свой state у каждого вызова, п. 2): По ♥ число на кнопке
// растёт, а строка «Понравилось» всё время показывает 0. useCounter
// готов и работает — его не меняйте. Сделайте так, чтобы кнопка и
// строка показывали одно и то же число.
// ============================================================
function useCounter(initial: number): [number, () => void] {
  const [count, setCount] = useState(initial);
  return [count, () => setCount(count + 1)];
}

function LikeButton({ likes, onLike }: { likes: number; onLike: () => void }) {
  return (
    <button
      className="shop-button"
      type="button"
      aria-label="Нравится"
      onClick={onLike}
    >
      ♥ {likes}
    </button>
  );
}

function LikesBadge({ likes }: { likes: number }) {
  return <p className="shop-row">Понравилось: {likes}</p>;
}

function ProductCard() {
  // один useCounter на кнопку и строку
  const [likes, like] = useCounter(0);
  return (
    <div>
      <LikeButton likes={likes} onLike={like} />
      <LikesBadge likes={likes} />
    </div>
  );
}
const task2 = checkActions(
  'Задание 2',
  <ProductCard />,
  [{ click: 'Нравится' }, { click: 'Нравится' }],
  '<div><button class="shop-button" type="button" aria-label="Нравится">♥ 2</button><p class="shop-row">Понравилось: 2</p></div>',
);

// ============================================================
// ЗАДАНИЕ 3 (useLocalStorage, п. 3): Сортировка каталога должна
// пережить перезагрузку страницы, но после неё всегда «по цене».
// CatalogSort уже вызывает useLocalStorage — допишите хук: начальное
// значение — из localStorage, запись — при каждом изменении.
// ============================================================
function useLocalStorage(
  key: string,
  initial: string,
): [string, (next: string) => void] {
  // читать из localStorage и записывать в него
  const [value, setValue] = useState(localStorage.getItem(key) ?? initial);
  function setStored(next: string) {
    setValue(next);
    localStorage.setItem(key, next);
  }
  return [value, setStored];
}

function CatalogSort() {
  const [sort, setSort] = useLocalStorage('task12:sort', 'по цене');
  return (
    <p className="shop-row">
      Сортировка: {sort}
      <button
        className="shop-button"
        type="button"
        onClick={() => setSort('по цене')}
      >
        По цене
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setSort('по названию')}
      >
        По названию
      </button>
    </p>
  );
}
const task3 = checkActions(
  'Задание 3',
  <CatalogSort />,
  [{ click: 'По названию' }, { reload: true }],
  '<p class="shop-row">Сортировка: по названию<button class="shop-button" type="button">По цене</button><button class="shop-button" type="button">По названию</button></p>',
);

// ============================================================
// ЗАДАНИЕ 4 (п. 2 и п. 3 — Разбор): HeaderCity и CityPicker — соседи на
// странице, и оба вызывают useLocalStorage с одним ключом:
//   function HeaderCity() {
//     const [city] = useLocalStorage('task12:city', 'Москва');
//     return <p className="shop-row">Доставка: {city}</p>;
//   }
//   function CityPicker() {
//     const [city, setCity] = useLocalStorage('task12:city', 'Москва');
//     return (
//       <p className="shop-row">
//         Город: {city}
//         <button type="button" onClick={() => setCity('Казань')}>
//           Казань
//         </button>
//       </p>
//     );
//   }
// В CityPicker нажали «Казань». Что покажет HeaderCity сразу после
// клика и что — после перезагрузки страницы? Одной фразой — почему.
// ============================================================
/*
  Ответ (сразу после клика / после перезагрузки и почему):

  Сразу после клика — «Москва», после перезагрузки — «Казань».

  Почему: у каждого вызова useLocalStorage свой state, а localStorage
  читается только при первой отрисовке.
*/

// ============================================================
// ЗАДАНИЕ 5 (сложнее; свой хук из своего хука — п. 1, п. 3 и demo 07,
// п. 2): Фильтр «Только в наличии» должен пережить перезагрузку.
// Допишите useStoredToggle: снаружи — как useToggle, а значение хранится
// в localStorage. Внутри вызовите useLocalStorage из з.3 — сначала
// решите з.3.
// Подсказка: localStorage хранит строки — храните 'true' / 'false' и
// сравнивайте с 'true' (Блок 1.6, 05).
// ============================================================
function useStoredToggle(key: string): [boolean, () => void] {
  const [value, setValue] = useLocalStorage(key, 'false');
  const isOn = value === 'true';
  const toggle = () => setValue(isOn ? 'false' : 'true');

  return [isOn, toggle];
}

function StockFilter() {
  const [inStock, toggle] = useStoredToggle('task12:in-stock');
  return (
    <button className="shop-button" type="button" onClick={toggle}>
      Только в наличии: {inStock ? 'да' : 'нет'}
    </button>
  );
}
const task5 = checkActions(
  'Задание 5',
  <StockFilter />,
  [{ click: 'Только в наличии: нет' }, { reload: true }],
  '<button class="shop-button" type="button">Только в наличии: да</button>',
);

// ============================================================
// ЗАДАНИЕ 6 (ревью-вопрос, без кода): В PR функцию
//   function formatPrice(price: number) {
//     return `${price} ₽`;
//   }
// переименовали в useFormatPrice: «в React всё переиспользуемое — хуки».
// Хуков внутри нет. Одной-двумя фразами: что вы ответите?
// ============================================================
/*
  Ответ (что ответить):

  Верните имя formatPrice: use в имени — только у функции, внутри
  которой есть хуки. Иначе ESLint начнёт проверять её по правилам хуков
  и запретит обычный вызов, например useFormatPrice(p.price) внутри map.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function CustomHooksTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">12 · Свои хуки — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задания
        4 и 6 — письменные, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task5}
    </article>
  );
}
