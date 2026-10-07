/*
  Блок 1.9 · Тема 1: JSX, компоненты, чистота, стили — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm install (один
                  раз), затем npm run dev → открыть адрес из терминала →
                  в списке слева «01_jsx_and_components.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck (в той же папке)

  Как читать: код пункта — здесь, результат — на странице, в рамке с тем
  же номером. Примеры, которые tsc не пропустит, лежат в typeChecks под
  @ts-expect-error — как в Блоке 1.8: функцию typeChecks никто не
  вызывает, её код только проверяется.
*/
import './01_jsx_and_components.demo.css';

function typeChecks(checks: () => void): void {
  void checks;
}

// Данные примеров — константы модуля. Передавать данные в компонент
// снаружи научимся в теме 03 (props).
const kettle = { title: 'Чайник', price: 1500, oldPrice: 1900 };

// ------------------------------------------------------------
// 1. JSX: разметка прямо в коде
// ------------------------------------------------------------
// Проблема: в Блоке 1.6 ценник собирали руками — четыре строки на один
// тег, и по коду трудно увидеть, какая выйдет разметка:
//   const tag = document.createElement('p');
//   tag.className = 'price-tag';
//   tag.textContent = '1500 ₽';
//   list.append(tag);
// Решение: JSX — разметка прямо в коде; DOM по ней построит React.
const priceTag = <p className="price-tag">1500 ₽</p>;
// Разбор:
//   <p …>…</p>    — не строка и не HTML, а выражение JS: его можно
//                   положить в переменную, как число или объект;
//   className     — так в JSX пишется атрибут class (п. 3б).
// Для любопытных: при сборке плагин React превращает JSX в вызов функции
// React; в режиме разработки — jsxDEV('p', { className: 'price-tag', … }).
// Запомнить: JSX — описание разметки внутри JS; DOM строит React.

// ------------------------------------------------------------
// 2. Компонент — функция, которая возвращает JSX
// ------------------------------------------------------------
// Проблема: ценник нужен в нескольких местах. Копировать JSX в каждое —
// значит потом править каждую копию.
// Решение: компонент — функция, которая возвращает JSX. Используют её
// как тег: <PriceTag />.
function PriceTag() {
  return <p className="price-tag">1500 ₽</p>;
}
// Разбор:
//   function PriceTag()   — обычная функция, имя с большой буквы;
//   return <p>…</p>       — что нарисовать;
//   <PriceTag />          — React вызовет PriceTag и вставит то, что она
//                           вернула (на странице — два ценника, п. 2).
// Имя с маленькой буквы React и tsc считают тегом HTML:
typeChecks(() => {
  // Property 'pricetag' does not exist on type 'JSX.IntrinsicElements'.
  // @ts-expect-error — тега HTML <pricetag> нет
  const wrong = <pricetag />;
  void wrong;
});
// Запомнить: компонент — функция с большой буквы, возвращает JSX;
// используют как <Имя />.

// ------------------------------------------------------------
// 3. Правила JSX: один корень, className, закрытые теги
// ------------------------------------------------------------
// --- 3а. Один корень ---
// Проблема: функция возвращает одно значение, а здесь два тега рядом:
//   return (
//     <h3>Чайник</h3>
//     <p>1500 ₽</p>
//   );
// tsc: JSX expressions must have one parent element. Это ошибка
// синтаксиса — с ней не собрался бы весь файл, поэтому пример только
// в комментарии.
// Решение: обернуть в один родитель. Fragment <>…</> — обёртка, которой
// не будет в DOM: на странице только <h3> и <p>.
function ProductTitle() {
  return (
    <>
      <h3 className="product-card__title">Чайник</h3>
      <p className="price-tag">1500 ₽</p>
    </>
  );
}

// --- 3б. className вместо class ---
// Проблема: атрибут class из HTML в JSX не работает.
typeChecks(() => {
  // Property 'class' does not exist on type … Did you mean 'className'?
  // @ts-expect-error — в JSX атрибут называется className
  const wrong = <p class="price-tag">1500 ₽</p>;
  void wrong;
});
// Решение: className="price-tag" — как свойство element.className из
// Блока 1.6.

// --- 3в. Каждый тег закрыт ---
// Проблема: в HTML <img> и <br> не закрывают, в JSX так нельзя:
//   <img src="kettle.png" alt="Чайник">
// tsc: JSX element 'img' has no corresponding closing tag — опять ошибка
// синтаксиса, пример только в комментарии.
// Решение: самозакрывающийся тег — <img src="kettle.png" alt="Чайник" />.
// Запомнить: один корень (<>…</>), className вместо class, каждый тег
// закрыт.

// ------------------------------------------------------------
// 4. {} — значение выражения JS внутри JSX
// ------------------------------------------------------------
// Проблема: текст внутри тега выводится как есть:
//   <p>kettle.price ₽</p>   → на странице «kettle.price ₽»
// Решение: фигурные скобки — «здесь значение выражения JS».
const kettlePrice = <p className="price-tag">{kettle.price} ₽</p>; // 1500 ₽
// В {} — любое выражение: арифметика, вызов метода.
const discount = <p>Скидка: {kettle.oldPrice - kettle.price} ₽</p>; // 400 ₽
const loudTitle = <p>{kettle.title.toUpperCase()}</p>; // ЧАЙНИК
// Разбор — что нарисуется:
//   строка, число                     → текст; 0 — тоже текст «0»;
//   null, undefined, true, false, ''  → ничего;
//   объект                            → ошибка tsc, а если её обойти —
//     React при отрисовке бросит «Objects are not valid as a React child».
typeChecks(() => {
  // Type '{ title: string; … }' is not assignable to type 'ReactNode'.
  // @ts-expect-error — объект не нарисовать: нужно поле, kettle.title
  const wrong = <p>{kettle}</p>;
  void wrong;
});
// ReactNode — тип «то, что React умеет нарисовать»; подробно — в теме 03.
// Запомнить: {выражение} — вставить значение; null и false не рисуются,
// объект нарисовать нельзя.

// ------------------------------------------------------------
// 5. Чистота: компонент только вычисляет разметку
// ------------------------------------------------------------
// Проблема: компонент меняет данные снаружи себя.
const giftCart = ['Чайник'];
function CartWithGiftImpure() {
  giftCart.push('Подарок'); // ← меняет массив снаружи компонента
  return <p className="cart-summary">В корзине: {giftCart.join(', ')}</p>;
}
// Ожидали «Чайник, Подарок», на странице — «Чайник, Подарок, Подарок».
// Каждая новая отрисовка добавит ещё: если открыть другой файл блока и
// вернуться, «Подарков» станет четыре.
// Почему: в режиме разработки React вызывает каждый компонент дважды
// (StrictMode, он включён в main.tsx) — как раз чтобы такие ошибки было
// видно сразу. И без StrictMode React вправе вызвать компонент сколько
// угодно раз, а каждый вызов добавляет ещё «Подарок».

// Решение: компонент — чистая функция: те же данные → та же разметка,
// снаружи ничего не меняется. Новое значение — новая переменная.
const cart = ['Чайник'];
function CartWithGift() {
  const items = [...cart, 'Подарок'];
  return <p className="cart-summary">В корзине: {items.join(', ')}</p>;
}
// Разбор:
//   [...cart, 'Подарок']   — новый массив (spread, Блок 1.4), cart прежний;
//   const items            — своя переменная компонента: её менять можно.
// Сколько бы раз React ни вызвал CartWithGift — «Чайник, Подарок».
// Для любопытных: ESLint (правила React в eslint.config.js) ловит часть
// таких ошибок — например, присваивание внешней let внутри компонента.
// push во внешний массив в этом примере он не заметил: правило надо
// знать самому.
// Запомнить: компонент ничего не меняет снаружи — только вычисляет
// разметку.

// ------------------------------------------------------------
// 6. Стили: CSS-файл и className
// ------------------------------------------------------------
// Проблема: className сам по себе ничего не красит — нужны правила CSS
// для этих классов.
// Решение: обычный CSS-файл рядом с компонентом, подключённый импортом
// в начале модуля (первая строка кода этого файла):
//   import './01_jsx_and_components.demo.css';
// Vite вставит эти стили в страницу. Классы — по БЭМ, как в Блоке 1.2.
function StyledPriceTag() {
  return (
    <p className="price-tag">
      <span className="price-tag__value">{kettle.price}</span> ₽
    </p>
  );
}
// Разбор:
//   price-tag          — блок;
//   price-tag__value   — элемент блока: число крупнее (правило в CSS).
// Классы глобальные: .price-tag действует на всей странице, поэтому имена
// блоков не повторяются. Для любопытных: CSS Modules делают классы
// локальными — Блок 2.8.
// Запомнить: стили — CSS-файл + className, имена по БЭМ.

// ------------------------------------------------------------
// 7. Условный класс: модификатор по данным
// ------------------------------------------------------------
// Проблема: ценник товара со скидкой должен быть красным. Модификатор,
// вписанный прямо в строку, будет у всех товаров — и со скидкой, и без:
//   <p className="price-tag price-tag--sale">…</p>
// Решение: className={…} — класс вычисляется выражением (п. 4);
// тернарный оператор выбирает одну из двух строк.
const isSale = kettle.price < kettle.oldPrice; // true: 1500 < 1900
function SalePriceTag() {
  return (
    <p className={isSale ? 'price-tag price-tag--sale' : 'price-tag'}>
      {kettle.price} ₽
    </p>
  );
}
// Разбор:
//   className={…}        — в фигурных скобках выражение, а не текст;
//   isSale ? 'a b' : 'a' — целая строка класса для каждого случая;
//   price-tag--sale      — модификатор БЭМ: стоит рядом с блоком
//                          price-tag, а не вместо него.
// Чтобы тот же SalePriceTag показал другой товар, нужны props — тема 03.
// Для любопытных: в шаблонной строке
// `price-tag ${isSale ? 'price-tag--sale' : ''}` без скидки остаётся лишний
// пробел — «price-tag »; для многих модификаторов есть библиотека clsx.
// Запомнить: условный класс — className={условие ? 'блок блок--мод' : 'блок'}.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function JsxAndComponentsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · JSX и компоненты</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 01_jsx_and_components.demo.tsx, здесь — то, что он
        нарисовал.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. JSX: разметка прямо в коде</h2>
        <div className="lesson__example">{priceTag}</div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Компонент — функция с JSX</h2>
        <div className="lesson__example">
          <PriceTag />
          <PriceTag />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Правила JSX</h2>
        <div className="lesson__example">
          <ProductTitle />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          4. Фигурные скобки — значение выражения
        </h2>
        <div className="lesson__example">
          {kettlePrice}
          {discount}
          {loudTitle}
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Чистота компонента</h2>
        <div className="lesson__example">
          <CartWithGiftImpure />
          <CartWithGift />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. Стили: CSS-файл и className</h2>
        <div className="lesson__example">
          <StyledPriceTag />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. Условный класс</h2>
        <div className="lesson__example">
          <SalePriceTag />
        </div>
      </section>
    </article>
  );
}
