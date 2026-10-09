/*
  Блок 1.9 · Тема 3: useState и события — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «05_state_basics.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 03 — код пункта здесь, результат на странице в
  рамке с тем же номером. Здесь примеры живые: нажимайте кнопки. Где
  сказано «в консоли» — откройте её: F12 → вкладка Console. Примеры,
  которые tsc не пропустит, лежат в typeChecks под @ts-expect-error.
*/
import { useState } from 'react';
import type { ChangeEvent } from 'react';
import './05_state_basics.demo.css';

function typeChecks(checks: () => void): void {
  void checks;
}

// ------------------------------------------------------------
// 1. Обработчик события: функцию передают, а не вызывают
// ------------------------------------------------------------
// Проблема: по клику кнопка должна написать в консоль «Чайник в
// корзине». Скобки после имени функции вызывают её сразу:
typeChecks(() => {
  function logAdded() {
    console.log('Чайник в корзине');
  }
  const wrong = (
    // Type 'void' is not assignable to type
    // 'MouseEventHandler<HTMLButtonElement> | undefined'.
    // @ts-expect-error — logAdded() вызвана сразу, в onClick ушёл результат
    <button type="button" onClick={logAdded()}>
      В корзину
    </button>
  );
  void wrong;
});
// logAdded() выполнится, пока React рисует кнопку, — при каждой
// отрисовке, а не по клику. В onClick уйдёт результат вызова —
// undefined, и клик ничего не сделает. tsc это ловит: onClick ждёт
// функцию — MouseEventHandler<HTMLButtonElement>, «обработчик клика по
// кнопке», — а получил void. | undefined в сообщении — onClick можно не
// передавать, как необязательный prop (тема 03, п. 4).
// Решение: передать саму функцию, без скобок. Как в addEventListener
// (Блок 1.6, 03, п. 1): «вот функция — вызови её, когда кликнут».
function AddToCartButton() {
  function handleClick() {
    console.log('Чайник в корзине');
  }
  return (
    <button className="shop-button" type="button" onClick={handleClick}>
      В корзину
    </button>
  );
}
// Разбор:
//   function handleClick   — обработчик объявлен внутри компонента; имя
//                            по договорённости — handle + событие;
//   onClick={handleClick}  — onClick — prop кнопки, в него передают
//                            функцию; React вызовет её при клике;
//   type="button"          — обычная кнопка: без type кнопка внутри
//                            формы отправила бы форму.
// Обработчику нужен аргумент — оберните вызов в стрелку:
//   onClick={() => logItem('Кружка')}
// Стрелка создаётся при отрисовке, а logItem вызовется внутри неё — по
// клику.
// Запомнить: onClick={handleClick} или onClick={() => …}, но не
// onClick={handleClick()}.

// ------------------------------------------------------------
// 2. useState: данные, которые меняются от клика
// ------------------------------------------------------------
// Проблема: количество товара — в обычной переменной.
/* eslint-disable react-hooks/immutability -- «Проблема» п. 2 */
function QuantityVariable() {
  let quantity = 1;
  function handleAdd() {
    quantity = quantity + 1;
    console.log('quantity =', quantity);
  }
  return (
    <p className="shop-row">
      Количество: {quantity}
      <button className="shop-button" type="button" onClick={handleAdd}>
        +1
      </button>
    </p>
  );
}
/* eslint-enable react-hooks/immutability */
// Кликните: в консоли 2, 3, 4…, а на странице всё время 1. Две причины:
//   1) изменение обычной переменной React не замечает: компонент не
//      рисуется заново, на странице остаётся старая разметка;
//   2) даже если бы нарисовался: компонент — функция, при каждом вызове
//      let quantity = 1 выполняется снова.
// ESLint это ловит. Без пары комментариев-директив вокруг компонента он
// скажет:
//   Reassigning `quantity` after render has completed can cause
//   inconsistent behavior on subsequent renders. Consider using state
//   instead.
// Директива eslint-disable выключает правило до парной eslint-enable —
// здесь только чтобы показать «Проблему», как в demo 03, п. 6.
// Решение: state (состояние) — память компонента между отрисовками. Её
// даёт функция useState из пакета react.
function Quantity() {
  const [quantity, setQuantity] = useState(1);
  function handleAdd() {
    setQuantity(quantity + 1);
  }
  return (
    <p className="shop-row">
      Количество: {quantity}
      <button className="shop-button" type="button" onClick={handleAdd}>
        +1
      </button>
    </p>
  );
}
// Разбор:
//   useState(1)              — начальное значение: оно нужно только в
//                              первой отрисовке;
//   const [quantity, setQuantity]
//                            — useState возвращает массив из двух
//                              элементов, деструктуризация массива
//                              (Блок 1.4, 03, п. 4): текущее значение и
//                              функция, которая его меняет;
//   setQuantity(quantity + 1)
//                            — запомнить новое значение и попросить React
//                              нарисовать компонент заново; в новой
//                              отрисовке useState вернёт уже 2.
// На странице два <Quantity />: у каждого свой state, клик по одному не
// меняет другой.
// Функции React с именем на use… называют хуками. Вызывают их только в
// начале компонента — не внутри if, циклов и обработчиков. Это правила
// хуков, Блок 1.10; нарушение покажет ESLint.
// Запомнить: значение меняется и должно появиться на экране — state:
// const [x, setX] = useState(начальное).

// ------------------------------------------------------------
// 3. Render и commit: что делает React после setX
// ------------------------------------------------------------
// Проблема: после клика компонент вызывается заново (п. 2). Если бы
// React каждый раз выбрасывал его DOM и строил новый, пропадало бы всё,
// что пользователь успел сделать на странице: текст, набранный в поле,
// курсор в нём.
// Решение: React обновляет страницу в два шага — render и commit, — и в
// DOM меняет только то, что изменилось.
function QuantityWithNote() {
  const [quantity, setQuantity] = useState(1);
  return (
    <>
      <label className="shop-field">
        Комментарий к заказу
        <input className="shop-field__input" type="text" />
      </label>
      <p className="shop-row">
        Количество: {quantity}
        <button
          className="shop-button"
          type="button"
          onClick={() => setQuantity(quantity + 1)}
        >
          +1
        </button>
      </p>
    </>
  );
}
// Напишите что-нибудь в поле и нажмите +1: число растёт, текст на месте.
//   клик → setQuantity(2)  — просьба «нарисуй заново»;
//   render                 — React вызывает QuantityWithNote() и получает
//                            новый JSX. Это просто вызов функции: на
//                            странице пока ничего не поменялось;
//   commit                 — React сравнивает новый JSX с прошлым и
//                            меняет в DOM только разницу: текст «1» → «2».
//                            <input> в JSX тот же — React его не трогает,
//                            и набранный текст остаётся.
// Render бывает сколько угодно раз (в StrictMode — дважды), поэтому тело
// компонента — чистое (тема 01, п. 5), а всё, что меняет мир, — в
// обработчиках.
// Запомнить: setX → render (вызов компонента) → commit (в DOM — только
// разница).

// ------------------------------------------------------------
// 4. State — снимок; функция-обновитель
// ------------------------------------------------------------
// Проблема: кнопка «+3» трижды вызывает setQuantity(quantity + 1), а
// количество растёт на 1.
function QuantityPlusThreeBroken() {
  const [quantity, setQuantity] = useState(1);
  function handleAddThree() {
    setQuantity(quantity + 1);
    setQuantity(quantity + 1);
    setQuantity(quantity + 1);
    console.log('после трёх setQuantity:', quantity);
  }
  return (
    <p className="shop-row">
      Количество: {quantity}
      <button className="shop-button" type="button" onClick={handleAddThree}>
        +3
      </button>
    </p>
  );
}
// Почему: state в отрисовке — снимок. Каждая отрисовка — новый вызов
// функции компонента, и в нём свой const quantity. Обработчик создан в
// этой отрисовке и видит её quantity — 1. setQuantity не меняет
// переменную, а просит новую отрисовку. Все три вызова считают 1 + 1 и
// трижды просят «сделай 2». В консоли после клика — 1: снимок не
// поменялся.
// Решение: передать в setQuantity функцию-обновитель — она получает
// самое свежее значение, а не снимок.
function QuantityPlusThree() {
  const [quantity, setQuantity] = useState(1);
  function handleAddThree() {
    setQuantity((q) => q + 1);
    setQuantity((q) => q + 1);
    setQuantity((q) => q + 1);
  }
  return (
    <p className="shop-row">
      Количество: {quantity}
      <button className="shop-button" type="button" onClick={handleAddThree}>
        +3
      </button>
    </p>
  );
}
// Разбор:
//   (q) => q + 1   — «возьми то, что получилось перед тобой, прибавь 1».
//                    Имя — первая буква state, часто пишут и prev;
//   три вызова     — React ставит три функции в очередь и перед
//                    следующей отрисовкой применяет по порядку:
//                    1 → 2 → 3 → 4.
// Новое значение нужно тут же, в обработчике, — посчитайте его сами:
//   const next = quantity + 1;
//   setQuantity(next);
//   console.log(next); // 2
// Запомнить: в обработчике state — значение этой отрисовки; новое из
// предыдущего — setX((x) => x + 1).

// ------------------------------------------------------------
// 5. Объект в state: заменить, а не менять
// ------------------------------------------------------------
// Обещание demo 03 (п. 6): другая цена после клика. Props менять
// нельзя — цена живёт в state.
// Проблема: кнопка меняет поле объекта и передаёт в setLamp тот же
// объект.
function LampDiscountBroken() {
  const [lamp, setLamp] = useState({ title: 'Лампа', price: 1000 });
  function handleDiscount() {
    // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 5
    lamp.price = lamp.price - 100;
    setLamp(lamp);
  }
  return (
    <p className="shop-row">
      {lamp.title}: {lamp.price} ₽
      <button className="shop-button" type="button" onClick={handleDiscount}>
        Скидка 100 ₽
      </button>
    </p>
  );
}
// Клик — цена на странице прежняя. setLamp получил тот же объект, что уже
// лежит в state. React сравнивает старое и новое значение как ===
// (Блок 1.4, 03, п. 6), видит «ничего не изменилось» и заново не рисует.
// ESLint ловит и это (без директивы над строкой):
//   Modifying a value returned from 'useState()', which should not be
//   modified directly. Use the setter function to update instead.
// Решение: новый объект — копия старого с новой ценой.
function LampDiscount() {
  const [lamp, setLamp] = useState({ title: 'Лампа', price: 1000 });
  function handleDiscount() {
    setLamp({ ...lamp, price: lamp.price - 100 });
  }
  return (
    <p className="shop-row">
      {lamp.title}: {lamp.price} ₽
      <button className="shop-button" type="button" onClick={handleDiscount}>
        Скидка 100 ₽
      </button>
    </p>
  );
}
// Разбор:
//   { ...lamp, price: … }  — новый объект: все поля lamp (spread,
//                            Блок 1.4, 03, п. 5), а price — новое значение;
//   setLamp(новый объект)  — новый !== старого → React рисует заново.
// Вложенный объект копируют на каждом уровне — как deepUpdate в
// Блоке 1.4, 03, п. 5.
// Запомнить: объект в state не меняют, а заменяют:
// setX({ ...x, поле: значение }).

// ------------------------------------------------------------
// 6. Массив в state: новый массив вместо push
// ------------------------------------------------------------
// Проблема: push кладёт товар в тот же массив.
function CartBroken() {
  const [cart, setCart] = useState(['Чайник']);
  function handleAdd() {
    cart.push('Кружка');
    setCart(cart);
  }
  return (
    <p className="shop-row">
      Корзина: {cart.join(', ')}
      <button className="shop-button" type="button" onClick={handleAdd}>
        + Кружка
      </button>
    </p>
  );
}
// Клик — корзина прежняя: причина та же, что в п. 5, — тот же массив.
// А ESLint здесь молчит: push он не ловит (как в demo 01, п. 5) — следить
// придётся самим.
// Решение: новый массив — и чтобы добавить, и чтобы убрать.
function Cart() {
  const [cart, setCart] = useState(['Чайник']);
  function handleAdd() {
    setCart([...cart, 'Кружка']);
  }
  function handleRemoveMugs() {
    setCart(cart.filter((item) => item !== 'Кружка'));
  }
  return (
    <p className="shop-row">
      Корзина: {cart.join(', ')}
      <button className="shop-button" type="button" onClick={handleAdd}>
        + Кружка
      </button>
      <button className="shop-button" type="button" onClick={handleRemoveMugs}>
        Убрать кружки
      </button>
    </p>
  );
}
// Разбор:
//   [...cart, 'Кружка']  — новый массив: все товары cart и ещё один в
//                          конце;
//   cart.filter(…)       — filter всегда возвращает новый массив
//                          (Блок 1.4, 01, п. 2);
//   cart.join(', ')      — массив одной строкой, только для показа; как
//                          нарисовать каждый товар отдельным элементом —
//                          тема 07.
// Шпаргалка (Блок 1.4, 01, п. 5):
//   меняют массив — в state нельзя:  push, pop, shift, unshift, splice,
//                                    sort, reverse;
//   дают новый — можно:              [...arr, x], filter, map, slice,
//                                    toSorted.
// Запомнить: массив в state не меняют — передают новый: [...arr, x],
// filter, map.

// ------------------------------------------------------------
// 7. Тип события: ChangeEvent<HTMLInputElement>
// ------------------------------------------------------------
// Проблема: обработчик поля вынесли из JSX в отдельную функцию — и у
// параметра e пропал тип.
typeChecks(() => {
  function SearchBroken() {
    const [query, setQuery] = useState('');
    // Parameter 'e' implicitly has an 'any' type.
    // @ts-expect-error — tsc не знает, что за e
    function handleChange(e) {
      setQuery(e.target.value);
    }
    return (
      <label>
        Поиск: {query}
        <input type="search" onChange={handleChange} />
      </label>
    );
  }
  void SearchBroken;
});
// В стрелке прямо в JSX — onChange={(e) => setQuery(e.target.value)} —
// tsc выводит тип e сам: он знает, что onChange у <input> передаст. У
// отдельной функции такой подсказки нет, и strict требует тип
// параметра (Блок 1.8, 05, п. 1).
// Решение: тип события из пакета react — ChangeEvent<HTMLInputElement>.
function Search() {
  const [query, setQuery] = useState('');
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
  }
  return (
    <>
      <label className="shop-field">
        Поиск товара
        <input
          className="shop-field__input"
          type="search"
          onChange={handleChange}
        />
      </label>
      <p>Ищем: {query}</p>
    </>
  );
}
// Разбор:
//   ChangeEvent<…>     — событие «значение поля изменилось»; в <> — на
//                        каком элементе (generic, Блок 1.8, 07);
//   HTMLInputElement   — тип DOM-элемента <input>; у <textarea> —
//                        HTMLTextAreaElement, у <button> —
//                        HTMLButtonElement;
//   e.target.value     — текст поля, string (Блок 1.6, 03, п. 4);
//   import type { ChangeEvent } — это тип, поэтому import type (тема 03,
//                        п. 7).
// onChange в React срабатывает на каждый введённый символ — как событие
// input в DOM (Блок 1.6, 03, п. 4), а не как change.
// Тип не помните — наведите курсор на onChange в редакторе: подсказка
// покажет ChangeEventHandler<HTMLInputElement>, а сам обработчик получает
// ChangeEvent<HTMLInputElement>. У клика — MouseEvent<HTMLButtonElement>.
// Запомнить: отдельный обработчик поля — (e: ChangeEvent<HTMLInputElement>).

// ------------------------------------------------------------
// 8. useState<T>: когда тип не вывести из начального значения
// ------------------------------------------------------------
// Проблема: выбранного товара сначала нет — начальное значение null.
typeChecks(() => {
  function PickBroken() {
    const [picked, setPicked] = useState(null);
    function handlePick() {
      // Argument of type '"Чайник"' is not assignable to parameter of
      // type 'SetStateAction<null>'.
      // @ts-expect-error — state навсегда null
      setPicked('Чайник');
    }
    return (
      <button type="button" onClick={handlePick}>
        Выбран: {picked}
      </button>
    );
  }
  void PickBroken;
});
// Из null tsc выводит тип null — и ничего, кроме null, в такой state не
// положить. SetStateAction<null> — то, что принимает setPicked: значение
// типа null или функция-обновитель (п. 4).
// Решение: указать тип самим, в угловых скобках (Блок 1.8, 07, п. 5).
function PickProduct() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <>
      <p>Выбран: {picked ?? 'ничего'}</p>
      <p className="shop-row">
        <button
          className="shop-button"
          type="button"
          onClick={() => setPicked('Чайник')}
        >
          Чайник
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setPicked('Кружка')}
        >
          Кружка
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setPicked(null)}
        >
          Сбросить
        </button>
      </p>
    </>
  );
}
// Разбор:
//   useState<string | null>(null)  — state: строка или null (Блок 1.8,
//                                    01, п. 5);
//   picked ?? 'ничего'             — null → «ничего» (Блок 1.3, ??).
// С пустым массивом так же: useState([]) даст never[], пишут
// useState<string[]>([]) (Блок 1.8, 07, п. 5).
// Если тип виден из начального значения, <T> не пишут: useState(1) —
// number, useState('') — string, useState(['Чайник']) — string[].
// Запомнить: из null и [] tsc тип не выведет — useState<T>(начальное).

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function StateBasicsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">05 · useState и события</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 05_state_basics.demo.tsx, здесь — живые примеры:
        нажимайте кнопки.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Обработчик события</h2>
        <div className="lesson__example">
          <AddToCartButton />
        </div>
        <p className="lesson__text">Клик — строка в консоли.</p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. useState</h2>
        <div className="lesson__example">
          <QuantityVariable />
          <Quantity />
          <Quantity />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема» (смотрите и консоль), две другие —
          «Решение»: у каждого счётчика свой state.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Render и commit</h2>
        <div className="lesson__example">
          <QuantityWithNote />
        </div>
        <p className="lesson__text">
          Напишите текст в поле и нажмите +1: текст остаётся.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          4. State — снимок; функция-обновитель
        </h2>
        <div className="lesson__example">
          <QuantityPlusThreeBroken />
          <QuantityPlusThree />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Объект в state</h2>
        <div className="lesson__example">
          <LampDiscountBroken />
          <LampDiscount />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. Массив в state</h2>
        <div className="lesson__example">
          <CartBroken />
          <Cart />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. Тип события</h2>
        <div className="lesson__example">
          <Search />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">8. useState&lt;T&gt;</h2>
        <div className="lesson__example">
          <PickProduct />
        </div>
      </section>
    </article>
  );
}
