/*
  Блок 1.9 · Тема 2: Props и их типизация — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.9_react_basics: npm run dev →
                  в списке слева «03_props.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck (там же)

  Как читать: как в demo 01 — код пункта здесь, результат на странице в
  рамке с тем же номером. Примеры, которые tsc не пропустит, лежат в
  typeChecks под @ts-expect-error.
*/
import type { ReactNode } from 'react';
import './01_jsx_and_components.demo.css';
import './03_props.demo.css';

function typeChecks(checks: () => void): void {
  void checks;
}

// Данные примеров — товары из темы 01
const kettle = { title: 'Чайник', price: 1500, oldPrice: 1900 };
const mug = { title: 'Кружка', price: 350, oldPrice: 500 };
const shovel = { title: 'Лопата', price: 900, oldPrice: 900 };

// ------------------------------------------------------------
// 1. Props: данные в компонент снаружи
// ------------------------------------------------------------
// Проблема: в теме 01 данные вписаны прямо в компонент, и он умеет
// рисовать только чайник:
//   function PriceTag() {
//     return <p className="price-tag">Чайник: 1500 ₽</p>;
//   }
// Для кружки пришлось бы писать второй компонент с той же разметкой.
// Решение: props — данные, которые компоненту передают снаружи, как
// атрибуты тега: <PriceTag title="Кружка" price={350} />.
interface PriceTagProps {
  title: string;
  price: number;
}

function PriceTag(props: PriceTagProps) {
  return (
    <p className="price-tag">
      {props.title}: {props.price} ₽
    </p>
  );
}

const twoPriceTags = (
  <>
    <PriceTag title="Чайник" price={1500} />
    <PriceTag title="Кружка" price={350} />
  </>
);
// Разбор:
//   interface PriceTagProps   — какие props ждёт компонент (п. 2);
//   PriceTag(props: …)        — React соберёт атрибуты тега в один объект
//                               и передаст его первым аргументом:
//                               { title: 'Кружка', price: 350 };
//   {props.title}             — поле этого объекта (п. 4 темы 01);
//   title="Кружка"            — строку пишут в кавычках, как в HTML;
//   price={350}               — всё остальное — в {}: здесь число 350,
//                               а не строка '350'.
// Запомнить: props — атрибуты тега компонента; внутри компонента это
// поля одного объекта props.

// ------------------------------------------------------------
// 2. Тип props: tsc проверяет каждый вызов компонента
// ------------------------------------------------------------
// Проблема: в JS без типов ошибка в вызове видна только на странице.
// Опечатка в имени prop:
//   <PriceTag title="Кружка" prise={350} />
// props.price — undefined, а undefined не рисуется (п. 4 темы 01):
// ценник выйдет «Кружка:  ₽», без цены, и никто об этом не скажет.
// Решение: interface у props — tsc сверяет с ним каждый тег компонента,
// как аргументы при вызове функции (Блок 1.8). Для формы объекта —
// interface: правило репозитория (Блок 1.8, 03, п. 6).
typeChecks(() => {
  // Property 'price' is missing in type '{ title: string; }' but required
  // in type 'PriceTagProps'.
  // @ts-expect-error — забыт обязательный prop price
  const missing = <PriceTag title="Кружка" />;
  // Type 'string' is not assignable to type 'number'.
  // @ts-expect-error — "350" в кавычках — строка, а ждём число
  const asString = <PriceTag title="Кружка" price="350" />;
  // Property 'prise' does not exist on type 'IntrinsicAttributes &
  // PriceTagProps'. Did you mean 'price'?
  // @ts-expect-error — опечатка в имени prop
  const typo = <PriceTag title="Кружка" prise={350} />;
  void missing;
  void asString;
  void typo;
});
// Разбор — что ловит tsc:
//   нет обязательного prop      → missing;
//   значение не того типа       → asString;
//   prop, которого нет в типе   → typo.
// IntrinsicAttributes & PriceTagProps — так tsc называет все props,
// которые можно передать компоненту.
// А без типа у параметра props strict не пропустит и сам компонент:
//   function PriceTag(props) { … }
//   → Parameter 'props' implicitly has an 'any' type.
// Запомнить: у props всегда есть interface — тогда tsc проверит каждый
// тег компонента.

// ------------------------------------------------------------
// 3. Деструктуризация props в параметре
// ------------------------------------------------------------
// Проблема: props. повторяется в каждом обращении, и какие поля берёт
// компонент, видно, только если прочитать всё тело:
//   function SalePriceTag(props: SalePriceTagProps) {
//     const isSale = props.price < props.oldPrice;
//     return (
//       <p className={isSale ? 'price-tag price-tag--sale' : 'price-tag'}>
//         {props.price} ₽
//       </p>
//     );
//   }
// Решение: деструктуризация прямо в параметре (Блок 1.4, 03, п. 3) —
// нужные поля props сразу становятся переменными.
interface SalePriceTagProps {
  price: number;
  oldPrice: number;
}

function SalePriceTag({ price, oldPrice }: SalePriceTagProps) {
  const isSale = price < oldPrice;
  return (
    <p className={isSale ? 'price-tag price-tag--sale' : 'price-tag'}>
      {price} ₽
    </p>
  );
}

const salePriceTags = (
  <>
    <SalePriceTag price={kettle.price} oldPrice={kettle.oldPrice} />
    <SalePriceTag price={shovel.price} oldPrice={shovel.oldPrice} />
  </>
);
// Разбор:
//   { price, oldPrice }   — достать из объекта props два поля;
//   : SalePriceTagProps   — тип всего объекта: пишется после }, а не
//                           внутри скобок.
// Это обещанный в теме 01 (п. 7) SalePriceTag: теперь он рисует любой
// товар — у чайника ценник красный, у лопаты обычный.
// Тип внутри { } не пишут: двоеточие в деструктуризации — это
// переименование (Блок 1.4, 03, п. 3), а не тип.
typeChecks(() => {
  // Binding element 'number' implicitly has an 'any' type.
  // @ts-expect-error — { price: number } значит «положи price в переменную number»
  function WrongPriceTag({ price: number }) {
    return <p className="price-tag">{number} ₽</p>;
  }
  void WrongPriceTag;
});
// Запомнить: function Имя({ a, b }: ИмяProps) — тип после всей
// деструктуризации.

// ------------------------------------------------------------
// 4. Необязательный prop и значение по умолчанию
// ------------------------------------------------------------
// Проблема: почти все цены в рублях — писать currency="₽" в каждом теге
// лишнее. Prop можно сделать необязательным: currency?: string. Но внутри
// компонента он string | undefined (Блок 1.8, 05, п. 2), и без валюты:
//   function CurrencyPrice({ price, currency }: CurrencyPriceProps) {
//     return <p className="price-tag">{price} {currency}</p>;
//   }
//   <CurrencyPrice price={350} />  → «350 » — валюты нет: undefined в
//                                    JSX не рисуется (п. 4 темы 01).
// Решение: значение по умолчанию прямо в деструктуризации.
interface CurrencyPriceProps {
  price: number;
  currency?: string;
}

function CurrencyPrice({ price, currency = '₽' }: CurrencyPriceProps) {
  return (
    <p className="price-tag">
      {price} {currency}
    </p>
  );
}

const currencyPrices = (
  <>
    <CurrencyPrice price={350} />
    <CurrencyPrice price={5} currency="$" />
  </>
);
// Разбор:
//   currency?: string   — prop можно не передавать;
//   currency = '₽'      — значение по умолчанию: подставится, только
//                         если currency — undefined (как у параметра
//                         функции, Блок 1.4, 03, п. 3). Дальше tsc знает:
//                         currency — string, без undefined;
//   price={350}         — валюты нет → «350 ₽»;
//   currency="$"        — переданное значение побеждает → «5 $».
// Запомнить: необязательный prop — x?: T в interface и x = значение в
// деструктуризации.

// ------------------------------------------------------------
// 5. Объект в props и передача props дальше
// ------------------------------------------------------------
// Проблема: карточке товара нужны название и ценник со скидкой.
// Передавать каждое поле отдельным prop — длинный тег, и легко взять
// поле не того товара:
//   <ProductCard title={kettle.title} price={kettle.price} oldPrice={mug.oldPrice} />
// Решение: один prop — объект товара целиком. Ценник карточка не
// рисует сама: вызывает готовый SalePriceTag (п. 3) и передаёт ему
// нужные поля.
interface Product {
  title: string;
  price: number;
  oldPrice: number;
}

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <h3 className="product-name">{product.title}</h3>
      <SalePriceTag price={product.price} oldPrice={product.oldPrice} />
    </article>
  );
}

const productCards = (
  <>
    <ProductCard product={kettle} />
    <ProductCard product={mug} />
  </>
);
// Разбор:
//   interface Product      — форма товара отдельным типом: её берут и
//                            другие компоненты (п. 6);
//   product: Product       — prop, значение которого — объект;
//   product={kettle}       — объект передают в {}, как и число (п. 1);
//   <SalePriceTag price={product.price} … />
//                          — ProductCard — родитель, SalePriceTag —
//                            дочерний компонент: родитель передаёт
//                            ребёнку часть своих данных.
// Данные в React идут сверху вниз: от родителя к дочернему компоненту,
// через props.
// Запомнить: объект — одним prop (product={kettle}); дочернему
// компоненту — только нужные ему поля.

// ------------------------------------------------------------
// 6. Props — только для чтения
// ------------------------------------------------------------
// Проблема: компонент со скидкой 100 ₽ меняет объект, который ему
// передали.
interface DiscountPriceProps {
  product: Product;
}

const lamp = { title: 'Лампа', price: 1000, oldPrice: 1000 };
function DiscountPriceImpure({ product }: DiscountPriceProps) {
  // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 6
  product.price = product.price - 100; // ← меняет lamp снаружи компонента
  return <SalePriceTag price={product.price} oldPrice={product.oldPrice} />;
}
// Ожидали 900 ₽, на странице — 800 ₽. В prop пришла не копия, а тот же
// объект lamp. StrictMode вызвал компонент дважды (тема 01, п. 5), и
// каждый вызов отнял у lamp ещё 100. Откроете другой файл и вернётесь —
// цена упадёт снова.
// Эту ошибку ESLint ловит сам (npm run lint), в отличие от push в п. 5
// темы 01. Без комментария-директивы над строкой он скажет:
//   This value cannot be modified. Modifying component props or hook
//   arguments is not allowed. Consider using a local variable instead.
// Директива `eslint-disable-next-line правило` выключает правило для
// одной следующей строки. Здесь она — только чтобы показать «Проблему»;
// в своём коде так не делаем.

// Решение: props не меняют — новое значение кладут в свою переменную,
// как массив в п. 5 темы 01.
const desk = { title: 'Стол', price: 1000, oldPrice: 1000 };
function DiscountPrice({ product }: DiscountPriceProps) {
  const salePrice = product.price - 100;
  return <SalePriceTag price={salePrice} oldPrice={product.oldPrice} />;
}
// Разбор:
//   const salePrice   — своя переменная компонента: product не тронут;
//   price={salePrice} — дочернему компоненту уходит новое значение.
// Сколько бы раз React ни вызвал DiscountPrice — 900 ₽.
// Как показать другую цену после клика, если props менять нельзя, —
// тема 05 (state).
// Запомнить: props только читают; новое значение — в свою переменную.

// ------------------------------------------------------------
// 7. children: содержимое между тегами компонента
// ------------------------------------------------------------
// Проблема: нужна рамка с заголовком вокруг любого содержимого — ценника,
// абзаца текста. В HTML содержимое кладут между тегами:
//   <Panel title="Хит недели">…ценник…</Panel>
// Но как Panel узнает, что лежит внутри, и куда это нарисовать?
// Решение: всё, что между открывающим и закрывающим тегом компонента,
// React передаёт в prop с именем children. Его тип — ReactNode.
interface PanelProps {
  title: string;
  children: ReactNode;
}

function Panel({ title, children }: PanelProps) {
  return (
    <section className="panel">
      <h3 className="panel__title">{title}</h3>
      {children}
    </section>
  );
}

const panels = (
  <>
    <Panel title="Хит недели — чайник">
      <SalePriceTag price={kettle.price} oldPrice={kettle.oldPrice} />
    </Panel>
    <Panel title="Доставка">
      <p>Завтра, бесплатно от 2000 ₽</p>
    </Panel>
  </>
);
// Разбор:
//   children: ReactNode   — ReactNode: всё, что React умеет нарисовать
//                           (п. 4 темы 01) — строка, число, JSX, null,
//                           undefined, true/false;
//   {children}            — место, куда нарисовать содержимое;
//   <Panel …>…</Panel>    — содержимое между тегами и есть children:
//                           в первой панели — компонент, во второй —
//                           абзац.
// ReactNode — тип из пакета react, импорт — в начале файла:
//   import type { ReactNode } from 'react';
// import type — импорт только типа: в собранном JS этой строки не будет.
// Обычный import для типа здесь не пройдёт — tsc потребует import type
// (настройка verbatimModuleSyntax в tsconfig.json).
// Без children в interface tsc не пропустит содержимое между тегами:
typeChecks(() => {
  const wrong = (
    // Property 'children' does not exist on type 'IntrinsicAttributes &
    // PriceTagProps'.
    // @ts-expect-error — в PriceTagProps нет children
    <PriceTag title="Кружка" price={350}>
      скидка
    </PriceTag>
  );
  void wrong;
});
// Запомнить: содержимое между тегами — prop children: ReactNode.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function PropsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">03 · Props</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 03_props.demo.tsx, здесь — то, что он нарисовал.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Props: данные снаружи</h2>
        <div className="lesson__example">{twoPriceTags}</div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Тип props</h2>
        <p className="lesson__text">Только в файле: ошибки tsc в typeChecks.</p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Деструктуризация props</h2>
        <div className="lesson__example">{salePriceTags}</div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          4. Необязательный prop и значение по умолчанию
        </h2>
        <div className="lesson__example">{currencyPrices}</div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Объект в props, передача дальше</h2>
        <div className="lesson__example">{productCards}</div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. Props — только для чтения</h2>
        <div className="lesson__example">
          <DiscountPriceImpure product={lamp} />
          <DiscountPrice product={desk} />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. children</h2>
        <div className="lesson__example">{panels}</div>
      </section>
    </article>
  );
}
