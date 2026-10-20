/*
  Блок 1.10 · Тема 2: useRef — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev → в
                  списке слева «03_useRef.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 01 — код пункта здесь, результат на странице в
  рамке с тем же номером; примеры живые, нажимайте. Слова «рендер» и
  «commit» — из словаря в начале demo 01.
*/
import { useRef, useState } from 'react';
import './01_useEffect.demo.css';
import './03_useRef.demo.css';

// ------------------------------------------------------------
// 1. useRef: значение, которое живёт между рендерами
// ------------------------------------------------------------
// Проблема: секундомер сборки заказа. «Старт» заводит таймер, «Стоп»
// останавливает его по номеру (Блок 1.5, 01, п. 6.3). Номер таймера
// хранят в обычной переменной компонента.
function PackingTimerBroken() {
  const [seconds, setSeconds] = useState(0);
  let id: number | undefined;
  function handleStart() {
    window.clearInterval(id);
    // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 1
    id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  }
  function handleStop() {
    window.clearInterval(id);
  }
  return (
    <p className="shop-row">
      Без ref: {seconds} с
      <button
        className="shop-button"
        type="button"
        // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 1
        onClick={handleStart}
      >
        Старт
      </button>
      <button className="shop-button" type="button" onClick={handleStop}>
        Стоп
      </button>
    </p>
  );
}
// Нажмите «Старт», подождите пару секунд и нажмите «Стоп» — счёт идёт
// дальше. Каждый тик зовёт setSeconds, а это повторный рендер: функция
// компонента вызывается заново, и let id в ней — новая переменная, снова
// undefined. «Стоп» берёт handleStop из повторного рендера, и тот видит
// эту новую id, а не ту, куда записали номер. Остановить теперь можно только
// обновлением страницы (F5).
// «Стоп» сразу после «Старт», до первого тика, сработает: рендера ещё не
// было, id та же. Поэтому ошибка и коварная.
// ESLint это ловит. Без директив он скажет у присваивания:
//   Error: Cannot reassign variable after render completes
//   Reassigning `id` after render has completed can cause inconsistent
//   behavior on subsequent renders. Consider using state instead.
// и то же правило — у onClick={handleStart}: эта функция меняет id.
// Решение: ref — объект { current: … }, который React хранит между
// рендерами, как state. Его создаёт useRef из пакета react.
function PackingTimer() {
  const [seconds, setSeconds] = useState(0);
  const idRef = useRef<number | undefined>(undefined);
  function handleStart() {
    window.clearInterval(idRef.current);
    idRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  }
  function handleStop() {
    window.clearInterval(idRef.current);
  }
  return (
    <p className="shop-row">
      С ref: {seconds} с
      <button className="shop-button" type="button" onClick={handleStart}>
        Старт
      </button>
      <button className="shop-button" type="button" onClick={handleStop}>
        Стоп
      </button>
    </p>
  );
}
// Разбор:
//   useRef<number | undefined>(undefined)
//       — в первом рендере React создаёт объект { current: undefined },
//         в каждом следующем возвращает тот же самый объект. Тип в <…> —
//         как у useState<T> (Блок 1.9, 05, п. 8): number или undefined,
//         пока таймера нет;
//   idRef.current = window.setInterval(…)
//       — номер кладут в поле current. Объект один на все рендеры,
//         поэтому handleStop из любого рендера видит этот номер;
//   window.clearInterval(idRef.current)  (первая строка handleStart)
//       — второй «Старт» сначала остановит прошлый таймер, а не заведёт
//         второй. clearInterval(undefined) ничего не делает.
// window.setInterval — тот же таймер браузера, что setInterval. Просто
// в этой папке tsc видит ещё и типы Node.js (их подключает Vite), а там
// setInterval возвращает объект Timeout, а не число. С window. tsc знает:
// таймер браузерный, номер — number.
// Если знаете классовые компоненты: ref — как поле экземпляра
// this.timerId.
// ESLint советовал state — тоже сработает, но номер таймера на странице не
// показывают. Для таких значений и есть ref — разница в п. 2.
// Для любопытных: уйдите со страницы при запущенном секундомере — таймер
// останется. Его останавливают в cleanup эффекта (01, п. 3).
// Запомнить: значение нужно между рендерами, но не на странице —
// useRef, читать и писать через .current.

// ------------------------------------------------------------
// 2. ref не вызывает рендер: что на странице — state
// ------------------------------------------------------------
// Проблема: число «Нравится» хранят в ref и показывают на странице.
function LikesBroken() {
  const likesRef = useRef(0);
  function handleLike() {
    likesRef.current = likesRef.current + 1;
    console.log('в ref:', likesRef.current);
  }
  // eslint-disable-next-line react-hooks/refs -- «Проблема» п. 2
  const likes = likesRef.current;
  return (
    <p className="shop-row">
      В ref: ♥ {likes}
      <button className="shop-button" type="button" onClick={handleLike}>
        Нравится
      </button>
    </p>
  );
}
// Нажмите несколько раз: в консоли 1, 2, 3, а на странице 0. Запись в
// current — просто запись в поле объекта: React о ней не знает, рендера
// нет, на странице остаётся прошлый JSX. ESLint это ловит (без директивы
// над строкой):
//   Error: Cannot access refs during render
//   React refs are values that are not needed for rendering. Refs should
//   only be accessed outside of render, such as in event handlers or
//   effects. Accessing a ref value (the `current` property) during render
//   can cause your component not to update as expected
// Решение: то, что видно на странице, — state.
function Likes() {
  const [likes, setLikes] = useState(0);
  return (
    <p className="shop-row">
      В state: ♥ {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setLikes(likes + 1)}
      >
        Нравится
      </button>
    </p>
  );
}
// Разбор — state и ref:
//   state  — setX → повторный рендер → commit: страница обновилась (Блок
//            1.9, 05, п. 3);
//   ref    — current = … → рендера нет: значение лежит в объекте, пока его
//            не прочитают.
// Поэтому ref читают и пишут в обработчиках и эффектах, а не в теле
// компонента и не в JSX — это и сказал ESLint.
// Запомнить: видно на странице — state; нужно только обработчикам и
// эффектам — ref.

// ------------------------------------------------------------
// 3. ref на DOM-элемент: фокус в поле
// ------------------------------------------------------------
// Проблема: по кнопке «Найти» курсор должен встать в поле поиска.
// focus() — метод элемента: ставит в него курсор, как клик по полю (в
// Блоке 1.6 были события focus/blur, а это метод, который фокус даёт).
// Элемент ищут, как в Блоке 1.6 (01, п. 1), — по id в документе:
function SearchBroken({ label }: { label: string }) {
  function handleFind() {
    document.getElementById('search')?.focus();
  }
  return (
    <p className="shop-row">
      <label className="shop-field">
        {label}
        <input id="search" className="shop-field__input" type="search" />
      </label>
      <button className="shop-button" type="button" onClick={handleFind}>
        Найти
      </button>
    </p>
  );
}
// Компонент на странице дважды. Нажмите «Найти» во второй строке — курсор
// встанет в первое поле. getElementById ищет по всему документу и
// находит первый id="search": компонент не знает, какой элемент его. А id
// на странице должен быть один, здесь же он повторился.
// Решение: ref на элемент — React сам кладёт в current DOM-элемент этого
// тега.
function Search({ label }: { label: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  function handleFind() {
    inputRef.current?.focus();
  }
  return (
    <p className="shop-row">
      <label className="shop-field">
        {label}
        <input ref={inputRef} className="shop-field__input" type="search" />
      </label>
      <button className="shop-button" type="button" onClick={handleFind}>
        Найти
      </button>
    </p>
  );
}
// Разбор:
//   useRef<HTMLInputElement>(null)
//       — ref под элемент <input>: HTMLInputElement — тип DOM-элемента
//         (Блок 1.9, 05, п. 7), в начале — null;
//   ref={inputRef}
//       — при commit React кладёт в inputRef.current DOM-элемент этого
//         <input>, а при unmount — снова null;
//   inputRef.current?.focus()
//       — ?. (Блок 1.3, 01, п. 5): current бывает null. Без ?. tsc
//         скажет: 'inputRef.current' is possibly 'null'.
// Почему здесь null, а в п. 1 undefined: атрибут ref по типам ждёт ref
// с null — с useRef<HTMLInputElement>(undefined) tsc не пропустит
// ref={…}. В п. 1 ref ни на каком теге не стоит, а clearInterval
// принимает undefined.
// У каждого Search свой ref и свой элемент — id не нужен.
// Ещё одна причина не читать ref при рендере (п. 2): в первом рендере
// commit ещё не было, и current = null. В обработчике и эффекте (они —
// после commit) элемент уже на месте.
// Это тот же getElementById из Блока 1.6, только элемент даёт React — и
// именно элемент своего компонента.
// Запомнить: нужен DOM-элемент — useRef<HTMLInputElement>(null) и
// ref={…} на теге; current читать через ?. в обработчике или эффекте.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function UseRefDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">03 · useRef</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 03_useRef.demo.tsx, здесь — живые примеры:
        нажимайте кнопки и сверяйте с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          1. Значение, которое живёт между рендерами
        </h2>
        <div className="lesson__example">
          <PackingTimerBroken />
          <PackingTimer />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема»: нажмите «Старт», подождите пару секунд,
          затем «Стоп». Вторая — «Решение». Первый таймер останавливает только
          F5.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. ref не вызывает рендер</h2>
        <div className="lesson__example">
          <LikesBroken />
          <Likes />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема»: нажмите и посмотрите в консоль (F12 →
          Console). Вторая — «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. ref на DOM-элемент</h2>
        <div className="lesson__example">
          <SearchBroken label="Без ref: поиск по каталогу" />
          <SearchBroken label="Без ref: поиск по отзывам" />
          <Search label="С ref: поиск по каталогу" />
          <Search label="С ref: поиск по отзывам" />
        </div>
        <p className="lesson__text">
          Первые две строки — «Проблема»: нажмите «Найти» во второй. Две
          последние — «Решение».
        </p>
      </section>
    </article>
  );
}
