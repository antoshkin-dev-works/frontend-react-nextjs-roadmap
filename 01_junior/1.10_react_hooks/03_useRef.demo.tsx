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
// 1. useRef: значение, которое переживает рендер
// ------------------------------------------------------------
// Проблема: после «Оформить» заказ уходит через 3 секунды, а до этого
// его можно отменить. Отправку откладывает setTimeout, отменяет её
// clearTimeout по номеру таймера (Блок 1.5, 01, п. 6.3). Номер хранят в
// обычной переменной компонента.
function OrderBroken() {
  const [status, setStatus] = useState('заказ не оформлен');
  let id: number | undefined;
  function handleOrder() {
    // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 1
    id = window.setTimeout(() => setStatus('заказ оформлен'), 3000);
    setStatus('оформим через 3 с…');
  }
  function handleCancel() {
    window.clearTimeout(id);
    setStatus('отменено');
  }
  return (
    <p className="shop-row">
      Без ref: {status}
      <button
        className="shop-button"
        type="button"
        // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 1
        onClick={handleOrder}
      >
        Оформить
      </button>
      <button className="shop-button" type="button" onClick={handleCancel}>
        Отменить
      </button>
    </p>
  );
}
// Нажмите «Оформить», затем сразу «Отменить»: появится «отменено», а через
// 3 секунды — всё равно «заказ оформлен». Отмена не сработала.
// Почему — по шагам. Компонент — функция, и каждый рендер — новый её
// вызов: свои переменные и свои обработчики, как со снимком state (Блок
// 1.9, 05, п. 4).
//   рендер 1     let id = undefined; на кнопках — функции рендера 1
//   «Оформить»   handleOrder рендера 1 кладёт номер таймера (пусть 7) в
//                id рендера 1 и зовёт setStatus → повторный рендер
//   рендер 2     let id = undefined — это уже другая переменная; на
//                кнопках теперь функции рендера 2
//   «Отменить»   handleCancel рендера 2 читает свою id и зовёт
//                clearTimeout(undefined) — это ничего не останавливает.
//                Таймер 7 сработает
// Переменная в теле компонента живёт один рендер — как локальная
// переменная любой функции живёт один вызов.
// ESLint это ловит. Без директив он скажет у присваивания:
//   Error: Cannot reassign variable after render completes
//   Reassigning `id` after render has completed can cause inconsistent
//   behavior on subsequent renders. Consider using state instead.
// и то же правило — у onClick={handleOrder}: эта функция меняет id.
// Решение: хранить номер не в переменной, а в ref. ref — объект
// { current: … }; его хранит React, и в каждом рендере useRef отдаёт
// тот же самый объект.
function Order() {
  const [status, setStatus] = useState('заказ не оформлен');
  const idRef = useRef<number | undefined>(undefined);
  function handleOrder() {
    idRef.current = window.setTimeout(() => setStatus('заказ оформлен'), 3000);
    setStatus('оформим через 3 с…');
  }
  function handleCancel() {
    window.clearTimeout(idRef.current);
    setStatus('отменено');
  }
  return (
    <p className="shop-row">
      С ref: {status}
      <button className="shop-button" type="button" onClick={handleOrder}>
        Оформить
      </button>
      <button className="shop-button" type="button" onClick={handleCancel}>
        Отменить
      </button>
    </p>
  );
}
// Те же шаги с ref:
//   рендер 1     useRef создаёт объект { current: undefined }
//   «Оформить»   idRef.current = 7; setStatus → повторный рендер
//   рендер 2     useRef возвращает тот же объект — в нём current = 7
//   «Отменить»   clearTimeout(7): таймер остановлен, «отменено» остаётся
// Разбор:
//   useRef<number | undefined>(undefined)
//       — undefined — начальное значение current. Тип в <…> — как у
//         useState<T> (Блок 1.9, 05, п. 8): номер таймера или
//         undefined, пока таймера нет;
//   idRef.current = …  — записать: меняется поле того же объекта;
//   idRef.current      — прочитать: в любом рендере и обработчике
//                        одно и то же значение.
// window.setTimeout — тот же таймер браузера. Без window. tsc в этой
// папке видит ещё и типы Node.js (их подключает Vite), а там номер
// таймера — объект, а не число.
// Если знаете классовые компоненты: ref — как поле экземпляра
// this.timerId. render вызывается много раз, а поле одно.
// ESLint советовал state: он тоже переживает рендер. Чем state и ref
// отличаются — п. 2.
// Запомнить: переменная в теле компонента живёт один рендер; значение,
// которое должно пережить рендер, — в useRef, через .current.

// ------------------------------------------------------------
// 2. ref не вызывает рендер: что на странице — state
// ------------------------------------------------------------
// Проблема: ref, как и state, переживает рендер (п. 1). Зачем тогда
// state? Попробуем хранить в ref число «Нравится» и показывать его.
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
// Нажмите три раза: в консоли 1, 2, 3, а на странице 0. По шагам:
//   рендер 1     likes = likesRef.current, то есть 0 → в JSX ♥ 0
//   «Нравится»   likesRef.current = 1 — запись в поле объекта. setX никто
//                не вызвал, React об изменении не знает: повторного
//                рендера нет
//   на странице  JSX рендера 1: ♥ 0. Число в ref есть, но рендера, который
//                прочитал бы его заново, не было
// ESLint это ловит (без директивы над const likes):
//   Error: Cannot access refs during render
//   React refs are values that are not needed for rendering. Refs should
//   only be accessed outside of render, such as in event handlers or
//   effects. Accessing a ref value (the `current` property) during render
//   can cause your component not to update as expected
// Решение: то, что видно на странице, — state. setLikes и сообщает React,
// что нужен повторный рендер.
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
// Разбор — useState и useRef рядом:
//                       useState               useRef
//   переживает рендер   да                     да
//   изменить            setLikes(likes + 1)    likesRef.current = …
//   после изменения     повторный рендер →     ничего: React не знает
//                       commit (Блок 1.9,
//                       05, п. 3)
//   для чего            то, что на странице    то, что нужно только
//                                              обработчикам: номер
//                                              таймера (п. 1), элемент
//                                              (п. 3)
// Номер таймера из п. 1 можно держать и в state — сработает, но каждый
// setX — лишний повторный рендер ради значения, которого на странице нет.
// А ref нельзя читать при рендере — ни в теле компонента, ни в JSX: на
// странице окажется устаревшее значение. Это и сказал ESLint.
// Запомнить: видно на странице — useState; нужно только обработчикам —
// useRef.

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
          1. Значение, которое переживает рендер
        </h2>
        <div className="lesson__example">
          <OrderBroken />
          <Order />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема»: нажмите «Оформить», сразу «Отменить» и
          подождите 3 секунды. Вторая — «Решение».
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
