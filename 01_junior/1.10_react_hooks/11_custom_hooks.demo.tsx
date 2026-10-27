/*
  Блок 1.10 · Тема 6: свои хуки — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev → в
                  списке слева «11_custom_hooks.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 01 — код пункта здесь, результат на странице в
  рамке с тем же номером. Свой хук — базово: вынести повторяющийся код с
  хуками в функцию use…. Правила хуков (demo 07) действуют и внутри неё.
*/
import { useState } from 'react';
import './01_useEffect.demo.css';

// ------------------------------------------------------------
// 1. Свой хук: функция use…, внутри которой хуки
// ------------------------------------------------------------
// Проблема: «Подробнее / Свернуть» нужно описанию товара, «Показать /
// Скрыть» — фильтрам, и в каждом компоненте те же строки:
//   const [open, setOpen] = useState(false);
//   … onClick={() => setOpen(!open)}
// Их вынесли в обычную функцию:
function toggleState(initial: boolean): [boolean, () => void] {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- «Проблема» п. 1
  const [on, setOn] = useState(initial);
  return [on, () => setOn(!on)];
}

function DescriptionBroken() {
  const [open, toggle] = toggleState(false);
  return (
    <p className="shop-row">
      Тостер
      <button className="shop-button" type="button" onClick={toggle}>
        {open ? 'Свернуть' : 'Подробнее'}
      </button>
      {open && '2 слота, 800 Вт'}
    </p>
  );
}
// На странице это работает. Но ESLint (без директивы):
//   React Hook "useState" is called in function "toggleState" that is
//   neither a React function component nor a custom React Hook function.
//   React component names must start with an uppercase letter. React Hook
//   names must start with the word "use"
// npm run lint падает, а с ним и CI. Ошибка по делу: по имени toggleState
// не видно, что внутри хук. Её можно вызвать в обработчике или в if — и
// правила хуков (demo 07) никто не проверит.
// Решение: та же функция, но имя начинается с use — это свой хук.
function useToggle(initial: boolean): [boolean, () => void] {
  const [on, setOn] = useState(initial);
  return [on, () => setOn(!on)];
}

function Description() {
  const [open, toggle] = useToggle(false);
  return (
    <p className="shop-row">
      Тостер
      <button className="shop-button" type="button" onClick={toggle}>
        {open ? 'Свернуть' : 'Подробнее'}
      </button>
      {open && '2 слота, 800 Вт'}
    </p>
  );
}
// Нажмите «Подробнее» — по шагам:
//   на старте        Тостер [Подробнее]
//   «Подробнее»      Тостер [Свернуть] 2 слота, 800 Вт
//   «Свернуть»       Тостер [Подробнее]
// Разбор:
//   function useToggle(initial: boolean)
//       — свой хук: обычная функция, имя — use и большая буква. По имени
//         ESLint понимает: внутри хуки, — и проверяет правила хуков и в
//         ней, и там, где её вызывают (demo 07, п. 2);
//   : [boolean, () => void]
//       — возвращает кортеж (Блок 1.8, 01, п. 3), как useState: [значение,
//         функция]. Имена выбирает компонент: const [open, toggle] = …;
//   const [on, setOn] = useState(initial)
//       — внутри — обычный useState, правила те же: верхний уровень, без
//         if и циклов. Хук работает, только пока его вызывает компонент
//         при рендере;
//   () => setOn(!on)
//       — функция для onClick: компонент передаёт её как есть, без вызова
//         (Блок 1.9, 05, п. 1).
// Хук — только функция, внутри которой есть хуки. Без них use в имени не
// пишут: это обычная функция (react.dev → Reusing Logic with Custom Hooks).
// Запомнить: повторяющийся код с хуками — в функцию use…; она
// возвращает то, что нужно компоненту.

// ------------------------------------------------------------
// 2. У каждого вызова хука — свой state
// ------------------------------------------------------------
// Проблема: кнопка «Фильтры» — в шапке, панель — ниже, в другом
// компоненте. Обоим нужно «открыто ли», и каждый вызвал useToggle:
function FilterButtonBroken() {
  const [open, toggle] = useToggle(false);
  return (
    <button className="shop-button" type="button" onClick={toggle}>
      {open ? 'Скрыть фильтры' : 'Фильтры'}
    </button>
  );
}

function FilterPanelBroken() {
  const [open] = useToggle(false);
  return open && <p className="shop-row">Только в наличии · до 2000 ₽</p>;
}

function ShopHeaderBroken() {
  return (
    <div className="lesson__example">
      <FilterButtonBroken />
      <FilterPanelBroken />
    </div>
  );
}
// Нажмите «Фильтры» — по шагам:
//   на старте     [Фильтры]
//   «Фильтры»     [Скрыть фильтры]           ← панели нет
// Почему: свой хук делит код, а не state. Каждый вызов useToggle — свой
// useState в своём компоненте, как если бы useState написали в нём
// прямо. Кнопка открыла свой state, у панели state свой — false.
// Решение: один useToggle — в общем родителе, детям — props (поднятие
// состояния, Блок 1.9, 09, п. 1):
function FilterButton({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button className="shop-button" type="button" onClick={onToggle}>
      {open ? 'Скрыть фильтры' : 'Фильтры'}
    </button>
  );
}

function FilterPanel({ open }: { open: boolean }) {
  return open && <p className="shop-row">Только в наличии · до 2000 ₽</p>;
}

function ShopHeader() {
  const [open, toggle] = useToggle(false);
  return (
    <div className="lesson__example">
      <FilterButton open={open} onToggle={toggle} />
      <FilterPanel open={open} />
    </div>
  );
}
// Те же клики — по шагам:
//   на старте     [Фильтры]
//   «Фильтры»     [Скрыть фильтры] Только в наличии · до 2000 ₽
//   ещё раз       [Фильтры]
// Разбор:
//   const [open, toggle] = useToggle(false) — в ShopHeader
//       — один вызов — один state. Его читают оба ребёнка;
//   <FilterButton open={open} onToggle={toggle} />
//       — кнопка получает и значение, и функцию: по клику вызывает
//         onToggle, state меняется в ShopHeader (Блок 1.9, 09, п. 2);
//   <FilterPanel open={open} />
//       — панель только читает. Свой useToggle ей больше не нужен.
// Ребёнок глубоко внизу — тот же state кладут в контекст (demo 09, п. 2).
// Запомнить: два вызова хука — два независимых state; общий state —
// поднять в родителя.

// ------------------------------------------------------------
// 3. useLocalStorage: state, который переживает перезагрузку
// ------------------------------------------------------------
// Проблема: город доставки и сортировку каталога сохраняют в localStorage
// (Блок 1.6, 05). Чтение и запись написаны в каждом компоненте, и ключ —
// дважды: в getItem и в setItem.
function CityBroken() {
  const [city, setCity] = useState(
    localStorage.getItem('demo11:broken-city') ?? 'Москва',
  );
  function handleCity(next: string) {
    setCity(next);
    localStorage.setItem('demo11:broken-city', next);
  }
  return (
    <p className="shop-row">
      Доставка: {city}
      <button
        className="shop-button"
        type="button"
        onClick={() => handleCity('Казань')}
      >
        Казань
      </button>
    </p>
  );
}

function SortBroken() {
  const [sort, setSort] = useState(
    localStorage.getItem('demo11:broken-sort') ?? 'по цене',
  );
  function handleSort(next: string) {
    setSort(next);
    localStorage.setItem('demo11:broken-sorting', next); // копия с опечаткой
  }
  return (
    <p className="shop-row">
      Сортировка: {sort}
      <button
        className="shop-button"
        type="button"
        onClick={() => handleSort('по названию')}
      >
        По названию
      </button>
    </p>
  );
}
// Нажмите «Казань» и «По названию», затем перезагрузите страницу:
//   на старте           Доставка: Москва, Сортировка: по цене
//   после кликов        Доставка: Казань, Сортировка: по названию
//   перезагрузка        Доставка: Казань, Сортировка: по цене   ← сброс
// Сортировка пишется под одним ключом, а читается из другого. Ошибки нет
// ни в консоли, ни у tsc: оба ключа — просто строки.
// Решение: чтение и запись — в своём хуке, ключ — один параметр.
function useLocalStorage(
  key: string,
  initial: string,
): [string, (next: string) => void] {
  const [value, setValue] = useState(localStorage.getItem(key) ?? initial);
  function setStored(next: string) {
    setValue(next);
    localStorage.setItem(key, next);
  }
  return [value, setStored];
}

function City() {
  const [city, setCity] = useLocalStorage('demo11:city', 'Москва');
  return (
    <p className="shop-row">
      Доставка: {city}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCity('Казань')}
      >
        Казань
      </button>
    </p>
  );
}

function Sort() {
  const [sort, setSort] = useLocalStorage('demo11:sort', 'по цене');
  return (
    <p className="shop-row">
      Сортировка: {sort}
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
// Те же клики и перезагрузка — по шагам:
//   на старте           Доставка: Москва, Сортировка: по цене
//   после кликов        Доставка: Казань, Сортировка: по названию
//   перезагрузка        Доставка: Казань, Сортировка: по названию
// Разбор:
//   localStorage.getItem(key) ?? initial
//       — getItem возвращает строку или null, если ключа нет (Блок 1.6,
//         05); null → initial (?? — Блок 1.3, 01);
//   useState(…)
//       — начальное значение React берёт только в первом рендере. В
//         следующих getItem тоже вызывается, но результат React не
//         использует: state уже есть;
//   function setStored(next: string)
//       — своя функция вместо setValue: меняет state и сразу пишет в
//         localStorage. Её вызывает обработчик клика: «пользователь нажал»
//         — обработчик, эффект не нужен (demo 01, п. 6);
//   key
//       — один параметр и в getItem, и в setItem: разойтись им негде;
//   return [value, setStored]
//       — для компонента это как useState: [значение, функция]. Что внутри
//         есть localStorage, City не знает.
// Каждый вызов — свой state (п. 2): два компонента с одним ключом увидят
// новое значение друг друга только после перезагрузки. Нужен один state на
// двоих — поднять, как в п. 2.
// Для любопытных: useState(() => localStorage.getItem(key) ?? initial) —
// с функцией React вызовет её только в первом рендере. Не строки —
// JSON.stringify и JSON.parse (Блок 1.6, 05) и generic вместо string.
// Запомнить: свой хук прячет детали (localStorage, ключ) — компонент
// получает [значение, функция], как от useState.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function CustomHooksDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">11 · Свои хуки</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 11_custom_hooks.demo.tsx, здесь — живые примеры:
        нажимайте кнопки и сверяйте с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Свой хук: функция use…</h2>
        <div className="lesson__example">
          <DescriptionBroken />
        </div>
        <div className="lesson__example">
          <Description />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение»: на странице они работают
          одинаково, разница — в коде и в выводе npm run lint.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. У каждого вызова — свой state</h2>
        <ShopHeaderBroken />
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой нажмите «Фильтры».
        </p>
        <ShopHeader />
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. useLocalStorage</h2>
        <div className="lesson__example">
          <CityBroken />
          <SortBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой нажмите обе кнопки,
          затем перезагрузите страницу. Начать заново — удалить ключи demo11: в
          DevTools → Application → Local Storage.
        </p>
        <div className="lesson__example">
          <City />
          <Sort />
        </div>
      </section>
    </article>
  );
}
