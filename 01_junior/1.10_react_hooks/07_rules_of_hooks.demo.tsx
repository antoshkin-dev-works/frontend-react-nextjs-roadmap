/*
  Блок 1.10 · Тема 4: правила хуков — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev → в
                  списке слева «07_rules_of_hooks.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 01 — код пункта здесь, результат на странице в
  рамке с тем же номером. Пункт 2 смотрит в консоль: F12 → вкладка
  Console. Слова «рендер» и «commit» — из словаря в начале demo 01.
  Хук — функция React, имя которой начинается с use: useState, useEffect,
  useRef, useMemo, useCallback. Правил у хуков два (react.dev → Rules of
  Hooks), и оба проверяет ESLint — правило react-hooks/rules-of-hooks.
*/
import { useState } from 'react';
import './01_useEffect.demo.css';

// Данные примеров — товары, как в demo 01
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };

// ------------------------------------------------------------
// 1. Хуки — в одном и том же порядке в каждом рендере
// ------------------------------------------------------------
// Проблема: карточка товара с ♥ и выбором количества. Товара нет на
// складе — ранний return «нет в наличии», как в Блоке 1.9 (07, п. 1;
// task 08, з.1). Количество нужно только товару в наличии, поэтому его
// useState поставили после проверки:
function CardBroken({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  if (product.stock === 0) {
    return <p className="shop-row">{product.title}: нет в наличии</p>;
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks -- «Проблема» п. 1
  const [count, setCount] = useState(1);
  return (
    <p className="shop-row">
      {product.title}: {count} шт. · ♥ {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
    </p>
  );
}
// Пока товар тот же, всё работает — на странице CardBroken с Тостером.
// Ошибка — когда в следующем рендере товар другой. Тостер → Плед:
//   Error: Rendered fewer hooks than expected. This may be caused by an
//   accidental early return statement.
// Плед → Тостер:
//   Error: Rendered more hooks than during the previous render.
// Компонент не рисуется вовсе. Поэтому кнопок «Тостер / Плед» у
// «Проблемы» нет: ошибка остановила бы всю страницу demo — просмотрщик
// показал бы вместо неё «Ошибка при отрисовке: …».
// Почему: useState не получает имени — ни «likes», ни «count». React
// помнит хуки компонента по порядку вызова: первый вызов — ячейка 0,
// второй — ячейка 1 (react.dev: хуки полагаются на одинаковый порядок
// вызовов в каждом рендере).
//                      Тостер (stock 2)     Плед (stock 0)
//   useState(0)        ячейка 0 → likes     ячейка 0 → likes
//   if (…) return      не сработал          сработал: выход
//   useState(1)        ячейка 1 → count     не вызван
//   хуков за рендер    2                    1  ← React ждал 2: ошибка
// ESLint это ловит (без директивы над вторым useState):
//   React Hook "useState" is called conditionally. React Hooks must be
//   called in the exact same order in every component render. Did you
//   accidentally call a React Hook after an early return?
// Решение: все хуки — в начале компонента, до любого if и return.
// Условие — после них.
function Card({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  const [count, setCount] = useState(1);
  if (product.stock === 0) {
    return <p className="shop-row">{product.title}: нет в наличии</p>;
  }
  return (
    <p className="shop-row">
      {product.title}: {count} шт. · ♥ {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
    </p>
  );
}

function CardSwitch() {
  const [product, setProduct] = useState(toaster);
  return (
    <div className="lesson__example">
      <Card product={product} />
      <p className="shop-row">
        Товар:
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(toaster)}
        >
          Тостер
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(blanket)}
        >
          Плед
        </button>
      </p>
    </div>
  );
}
// Нажмите +1, затем «Плед» и «Тостер» — по шагам:
//   +1         Тостер: 2 шт.
//   «Плед»     Плед: нет в наличии   ← оба useState вызваны, ошибки нет
//   «Тостер»   Тостер: 2 шт.         ← count сохранился: тот же компонент
//                                      на том же месте (Блок 1.9, 09, п. 6)
// Разбор:
//   useState(0), useState(1)  — до if: в каждом рендере оба вызова, в том
//                               же порядке;
//   if (…) return …           — после хуков: от данных зависит разметка,
//                               а не число хуков.
// То же правило — для if вокруг хука, цикла и try/catch (react.dev).
// ESLint говорит:
//   if (product.stock > 0) {        «… is called conditionally …»
//     useState(1);
//   }
//   for (const p of products) {     «… may be executed more than once.
//     useState(p.stock);               Possibly because it is called in
//   }                                  a loop …»
// В цикле число вызовов зависит от длины массива — порядок снова плывёт.
// Нужно условие для эффекта — его ставят внутрь хука, а не вокруг:
//   useEffect(() => {
//     if (product.stock === 0) return;  // хук вызван всегда; выход — из
//     …                                 // функции эффекта, а не из
//   }, [product]);                      // компонента
// Запомнить: хуки — в начале компонента, до любого if, цикла и return;
// условие — после хуков или внутри эффекта.

// ------------------------------------------------------------
// 2. Хуки — только в компоненте и в своём хуке
// ------------------------------------------------------------
// Проблема: state ♥ нужен только кнопке — и useState поставили в её
// обработчик:
function LikeBroken() {
  function handleLike() {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- «Проблема» п. 2
    const [likes, setLikes] = useState(0);
    setLikes(likes + 1);
  }
  return (
    <p className="shop-row">
      Хук в обработчике:
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={handleLike}
      >
        ♥
      </button>
    </p>
  );
}
// Нажмите ♥ — в консоли:
//   Uncaught Error: Invalid hook call. Hooks can only be called inside of
//   the body of a function component. …
// Страница не падает: ошибка в обработчике, а не при рендере. Но и
// счётчика нет.
// Почему: хук работает только во время рендера. React знает, какой
// компонент сейчас рендерится, и выдаёт ячейки этого компонента по
// порядку (п. 1). Клик — после commit, рендера нет: чьи это ячейки,
// React не знает.
// ESLint (без директивы):
//   React Hook "useState" is called in function "handleLike" that is
//   neither a React function component nor a custom React Hook function.
//   React component names must start with an uppercase letter. React Hook
//   names must start with the word "use"
// Отсюда видно, как ESLint отличает: компонент — функция с большой буквы,
// свой хук — функция с именем на use. Свои хуки — тема 11.
// Решение: useState — наверху компонента, в обработчике — только setLikes,
// как в Блоке 1.9 (05, п. 2).
function Like() {
  const [likes, setLikes] = useState(0);
  return (
    <p className="shop-row">
      Хук наверху: ♥ {likes}
      <button
        className="shop-button"
        type="button"
        aria-label="Нравится"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
    </p>
  );
}
// Разбор — где хук можно вызывать (react.dev → Rules of Hooks):
//   можно    — верхний уровень компонента (п. 1);
//            — верхний уровень своего хука — функции use… (тема 11);
//   нельзя   — обработчик события (здесь);
//            — функция, которую передают в useEffect или useMemo: эффект
//              работает после commit, а не при рендере (demo 01, п. 1);
//              функцию из useMemo React вызывает не в каждом рендере
//              (demo 05, п. 1) — число хуков менялось бы, как в п. 1;
//            — обычная функция: function formatStock() { useState(…) } —
//              ESLint: «… is called in function "formatStock" that is
//              neither a React function component nor a custom React Hook
//              function …»;
//            — классовый компонент.
// Если знаете классовые компоненты: в них хуков нет совсем — state живёт
// в this.state, а вместо useEffect — методы жизненного цикла. Хуки дают
// то же функциональному компоненту.
// Для любопытных: use из React 19 — исключение, его можно вызывать и в if
// (react.dev → use). Это Блок 2.2.
// Запомнить: хук — только на верхнем уровне компонента или своего хука
// use…; в обработчике — только setX.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function RulesOfHooksDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">07 · Правила хуков</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 07_rules_of_hooks.demo.tsx, здесь — живые примеры:
        нажимайте кнопки и сверяйте с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Хуки — в одном порядке</h2>
        <div className="lesson__example">
          <CardBroken product={toaster} />
        </div>
        <p className="lesson__text">
          «Проблема» — только с Тостером: переключение товара остановило бы всю
          страницу. Ниже — «Решение»: нажмите +1, затем «Плед» и «Тостер».
        </p>
        <CardSwitch />
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Хуки — только в компоненте</h2>
        <div className="lesson__example">
          <LikeBroken />
          <Like />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение». Нажмите ♥ в каждой и
          посмотрите в консоль.
        </p>
      </section>
    </article>
  );
}
