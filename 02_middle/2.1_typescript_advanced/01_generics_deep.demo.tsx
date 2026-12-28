/*
  Блок 2.1 · Тема 1: generics глубже — теория

  КАК ЗАПУСТИТЬ:  в папке 02_middle/2.1_typescript_advanced: npm run dev →
                  в списке слева «01_generics_deep.demo». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: у каждого пункта — «Проблема» (код без новой возможности и
  что ломается), «Решение» (одна новая вещь), «Разбор» и «Запомнить».
  Код, который tsc не пропустит, лежит в typeChecks под @ts-expect-error.

  Слова темы:
    constraint (ограничение) — `T extends …`: T обязан уметь то, что
                      написано после extends; внутри функции tsc разрешает
                      пользоваться только этим;
    аргумент типа    — то, что пишут в угловых скобках при вызове:
                      useState<Product | null>(null); обычно tsc выводит
                      аргумент типа сам из аргументов функции;
    keyof T          — union имён ключей типа T: keyof Product =
                      'id' | 'title' | 'price';
    T[K]             — тип значения по ключу K: Product['price'] = number.
*/
import { useState } from 'react';
import './lab.css';

// Код внутри никогда не запускается: он только для tsc
function typeChecks(checks: () => void): void {
  void checks;
}

interface Product {
  id: number;
  title: string;
  price: number;
}

const teapot: Product = { id: 1, title: 'Чайник', price: 1500 };
const shovel: Product = { id: 2, title: 'Лопата', price: 900 };

// ------------------------------------------------------------
// 1. Constraint: T обязан уметь то, что нужно функции
// ------------------------------------------------------------
// Проблема: «самый длинный элемент массива». Внутри нужен item.length, но
// generic T (Блок 1.8) — это «какой угодно тип», и о нём tsc не знает
// ничего:
typeChecks(() => {
  function longestBroken<T>(items: T[]): T | undefined {
    let best = items[0];
    for (const item of items) {
      // Property 'length' does not exist on type 'T'.
      // @ts-expect-error — у T нет гарантии, что есть length: T может быть числом
      if (item.length > (best?.length ?? 0)) best = item;
    }
    return best;
  }
  void longestBroken;
});
// Решение: сказать в объявлении, что у T есть length: constraint.
function longest<T extends { length: number }>(items: T[]): T | undefined {
  let best = items[0];
  for (const item of items) {
    if (item.length > (best?.length ?? 0)) best = item;
  }
  return best;
}

const longestWord = longest(['сад', 'чайник', 'кружка']);
const longestList = longest([
  [1, 2],
  [3, 4, 5],
]);

typeChecks(() => {
  // Argument of type 'number[]' is not assignable to parameter of type
  // '{ length: number }[]'.
  // @ts-expect-error — у числа нет length: constraint не выполнен
  longest([1, 2, 3]);
});
// Разбор:
//   `T extends { length: number }` — требование к T: «у тебя точно есть
//     поле length: number». Это не новый тип, а условие для аргумента;
//   внутри функции про item известно ровно это: item.length — number —
//     и больше ничего (item.toUpperCase() tsc не разрешит);
//   при вызове tsc проверяет аргумент: число не подходит (ошибка выше),
//     строка и массив подходят — у обоих есть length;
//   что вернуть, по-прежнему решает T: дали строки → string | undefined,
//     дали массивы → number[] | undefined.
// Запомнить: `T extends …` — то, что у T точно есть; без constraint о T не
// известно ничего.

// ------------------------------------------------------------
// 2. keyof и K extends keyof T: ключ как параметр типа
// ------------------------------------------------------------
// Проблема: «достать поле по имени». Если имя ключа — просто string, tsc не
// даст им воспользоваться: в Product нет индексации по строке.
typeChecks(() => {
  function getFieldBroken(obj: Product, key: string) {
    // Element implicitly has an 'any' type because expression of type
    // 'string' can't be used to index type 'Product'.
    // @ts-expect-error — не всякая строка — ключ Product
    return obj[key];
  }
  void getFieldBroken;
});
// Решение: второй параметр типа K — имя ключа, ограниченное ключами T.
function getField<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const price = getField(teapot, 'price'); //   K = 'price' → T[K] = number
const title = getField(teapot, 'title'); //   K = 'title' → T[K] = string

typeChecks(() => {
  // Argument of type '"color"' is not assignable to parameter of type
  // '"id" | "title" | "price"'.
  // @ts-expect-error — у Product нет ключа 'color'
  getField(teapot, 'color');
  // Type 'number' is not assignable to type 'string'.
  // @ts-expect-error — getField(teapot, 'price') — это number
  const wrong: string = getField(teapot, 'price');
  void wrong;
});
// Разбор:
//   `keyof Product` — union имён ключей: 'id' | 'title' | 'price';
//   `K extends keyof T` — ключ обязан быть одним из них, поэтому 'color'
//     tsc отклонит ещё при вызове (ошибка выше);
//   `T[K]` — тип значения под ключом K: у 'price' это number, у 'title' —
//     string, так что результат уже типизирован, без as и проверок;
//   `obj[key]` компилируется, потому что tsc знает: K — ключ именно T.
// Запомнить: `keyof T` — имена ключей T, `T[K]` — тип значения этого ключа.

// ------------------------------------------------------------
// 3. Аргумент типа по умолчанию: значение для угловых скобок
// ------------------------------------------------------------
// Проблема: ответ API — данные или ошибка. Без значения по умолчанию
// второй аргумент типа приходится писать каждый раз, хотя ошибка почти
// всегда строка:
type ApiResponseVerbose<T, E> = { data: T | null; error: E | null };
const verboseOk: ApiResponseVerbose<Product, string> = {
  data: teapot,
  error: null,
};
void verboseOk;
// Решение: `= string` после E — аргумент типа по умолчанию.
type ApiResponse<T, E = string> = { data: T | null; error: E | null };

const ok: ApiResponse<Product> = { data: teapot, error: null }; // E = string
const failed: ApiResponse<Product> = { data: null, error: 'Нет сети' };
const coded: ApiResponse<Product, number> = { data: null, error: 404 }; // E = number

typeChecks(() => {
  // Type 'number' is not assignable to type 'string'.
  // @ts-expect-error — без второго аргумента E = string, число не подходит
  const wrong: ApiResponse<Product> = { data: null, error: 404 };
  void wrong;
});
// Разбор:
//   `E = string` — если второй аргумент не указали, tsc подставит string:
//     ApiResponse<Product> — то же самое, что ApiResponse<Product, string>;
//   указанный аргумент сильнее умолчания: ApiResponse<Product, number>
//     делает error: number | null — код 404 подходит;
//   по умолчанию можно задать и тип, зависящий от предыдущего:
//     type Pair<A, B = A> — пара значений одного типа, если B не назвали;
//   параметры по умолчанию идут после обязательных: <T = string, U> не
//     компилируется.
// Запомнить: `= тип` в объявлении generic — что подставить, если аргумент
// типа не указали.

// ------------------------------------------------------------
// 4. Generic-компонент: T выводится из props
// ------------------------------------------------------------
type CardShort = { id: string; label: string; tag: string };
const chips: CardShort[] = [
  { id: '1.8-1', label: '1.8-1', tag: 'концепция' },
  { id: '1.14-6', label: '1.14-6', tag: 'концепция' },
];

// Проблема: список чипов нужен и для карточек, и для товаров, и для
// чего угодно с id и label. Без generic пришлось бы либо жёстко взять
// CardShort (другой тип не передать), либо принимать { id; label } и
// терять остальные поля в onRemove.
// Решение: компонент — тоже generic-функция: <T extends ChipItem>.
type ChipItem = { id: string; label: string };

function ChipList<T extends ChipItem>({
  items,
  onRemove,
}: {
  items: T[];
  onRemove: (item: T) => void;
}) {
  return (
    <ul className="lab__row">
      {items.map((item) => (
        <li key={item.id}>
          <button
            className="lab__button"
            type="button"
            onClick={() => onRemove(item)}
          >
            {item.label} ×
          </button>
        </li>
      ))}
    </ul>
  );
}

typeChecks(() => {
  function handleRemove(chip: CardShort): void {
    void chip.tag; // у CardShort есть tag: T выведен из items
  }
  const good = <ChipList items={chips} onRemove={handleRemove} />;
  void good;

  const noLabel = [{ id: 'x' }];
  // @ts-expect-error — у элемента нет label: T не подходит под ChipItem
  const bad = <ChipList items={noLabel} onRemove={handleRemove} />;
  void bad;
});
// Разбор:
//   `ChipList<T extends ChipItem>` — T у компонента, как у функции; tsc
//     выводит его из prop items: chips: CardShort[] → T = CardShort;
//   поэтому onRemove: (item: T) => void получает именно CardShort — внутри
//     обработчика доступны id, label и tag;
//   constraint `T extends ChipItem` пускает только элементы с id и label:
//     без label кнопке не из чего собрать текст (ошибка выше);
//   для товаров тот же компонент получит T = Product, лишь бы у него были
//     id и label, — второй копии не нужно.
// Запомнить: `<T extends …>` можно повесить и на компонент; T выводится из
// его props.

function CardChips() {
  const [removed, setRemoved] = useState('—');
  return (
    <>
      <ChipList
        items={chips}
        onRemove={(chip) => setRemoved(`${chip.label} (${chip.tag})`)}
      />
      <p className="lab__message">Убрана карточка: {removed}</p>
    </>
  );
}

// ------------------------------------------------------------
// 5. Generic-хук: T у функции-хука
// ------------------------------------------------------------
// Проблема: список товаров с кнопками «добавить» и «очистить» понадобится
// и для товаров, и для карточек, и для строк. Без generic пришлось бы
// писать отдельный useProductList, useCardList…
// Решение: хук — обычная generic-функция: T связывает useState, add и то,
// что вернул хук.
function useList<T>(initial: T[]) {
  const [items, setItems] = useState<T[]>(initial);
  function add(item: T): void {
    setItems((prev) => [...prev, item]);
  }
  function clear(): void {
    setItems([]);
  }
  return { items, add, clear };
}

function Basket() {
  // T выведен из аргумента: [teapot] — это Product[], значит T = Product
  const { items, add, clear } = useList([teapot]);
  return (
    <>
      <p className="lab__message">
        {items.length > 0
          ? items.map((item) => item.title).join(', ')
          : 'Корзина пуста'}
      </p>
      <div className="lab__row">
        <button
          className="lab__button"
          type="button"
          onClick={() => add(shovel)}
        >
          Добавить лопату
        </button>
        <button className="lab__button" type="button" onClick={clear}>
          Очистить
        </button>
      </div>
    </>
  );
}

typeChecks(() => {
  function EmptyBasket() {
    // T выведен из [] — это never: пустой массив не подсказал тип
    const { add } = useList([]);
    function handleAdd() {
      // Argument of type 'Product' is not assignable to parameter of type
      // 'never'.
      // @ts-expect-error — never ничего не принимает: нужен useList<Product>([])
      add(teapot);
    }
    return (
      <button type="button" onClick={handleAdd}>
        Добавить
      </button>
    );
  }
  void EmptyBasket;
});
// Разбор:
//   `function useList<T>(initial: T[])` — у хука тот же generic, что у
//     обычной функции; правила хуков (Блок 1.10) от этого не меняются;
//   T связывает вход и выход: из initial = [teapot] tsc вывел Product,
//     поэтому add(shovel) компилируется, а add('строка') — нет;
//   пустой массив — та же ловушка № 6: из [] tsc выводит T = never,
//     поэтому для пустого старта аргумент типа задают явно:
//     useList<Product>([]);
//   состояние внутри хука тоже T[]: useState<T[]>(initial) — это T,
//     выведенный из параметра.
// Запомнить: хук становится generic тем же `<T>`; пустой начальный
// аргумент — пишите `useList<Product>([])`.

// ------------------------------------------------------------
// 6. Явный аргумент типа у useState: null не подсказывает тип
// ------------------------------------------------------------
// Проблема: «выбранный товар или ничего». Начальное значение — null, и
// tsc выводит тип состояния из него:
typeChecks(() => {
  function BrokenEditor() {
    const [product, setProduct] = useState(null);
    function handlePick() {
      // Argument of type 'Product' is not assignable to parameter of type
      // 'SetStateAction<null>'.
      // @ts-expect-error — T выведен из null: сеттер ждёт только null
      setProduct(teapot);
    }
    return (
      <button type="button" onClick={handlePick}>
        {product === null ? 'Товар не выбран' : 'Выбран'}
      </button>
    );
  }
  void BrokenEditor;
});
// Решение: указать аргумент типа явно — Product | null.
function ProductEditor() {
  const [product, setProduct] = useState<Product | null>(null);
  return (
    <>
      <p className="lab__message">
        {product === null
          ? 'Товар не выбран'
          : `${product.title} — ${product.price} ₽`}
      </p>
      <div className="lab__row">
        <button
          className="lab__button"
          type="button"
          onClick={() => setProduct(teapot)}
        >
          Выбрать чайник
        </button>
        <button
          className="lab__button"
          type="button"
          onClick={() => setProduct(null)}
        >
          Сбросить
        </button>
      </div>
    </>
  );
}
// Разбор:
//   `useState<Product | null>(null)` — явный аргумент типа: useState —
//     generic-хук, и его T — тип состояния;
//   без `<…>` tsc выводит T только из начального значения: null → T = null,
//     сеттер ждёт SetStateAction<null>; до будущих вызовов setProduct он не
//     догадывается (ошибка выше);
//   `Product | null` разрешает оба состояния: товар выбран или ничего не
//     выбрано, и в отрисовке tsc не даст прочитать product.title без
//     проверки на null (сужение из Блока 1.8);
//   та же причина, что у useList([]): начальное значение беднее будущего.
// Запомнить: начинаете с null или с пустого массива — пишите тип состояния
// явно: useState<Product | null>(null).

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function GenericsDeepDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · Generics глубже</h1>
      <p className="lesson__lead">
        В Блоке 1.8 T означал «какой угодно тип, какой дали». Здесь T получает
        требования (constraint), ограничение по ключам, значение по умолчанию —
        и то же самое работает у компонентов и хуков.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          1. Constraint: T обязан уметь length
        </h2>
        <p className="lesson__text">
          longest принимает строки и массивы — у обоих есть length. Самое
          длинное слово и самый длинный массив посчитаны одной функцией; число
          tsc не пропустит.
        </p>
        <div className="lesson__example">
          <p className="lab__message">
            Слово: {longestWord} · массив: {JSON.stringify(longestList)}
          </p>
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          2. keyof и K extends keyof T: поле по имени
        </h2>
        <p className="lesson__text">
          getField(teapot, 'price') вернул число, getField(teapot, 'title') —
          строку: тип результата tsc вывел из ключа. Несуществующий ключ —
          ошибка при вызове.
        </p>
        <div className="lesson__example">
          <p className="lab__message">
            {title}: {price} ₽
          </p>
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          3. Аргумент типа по умолчанию: E = string
        </h2>
        <p className="lesson__text">
          ApiResponse&lt;Product&gt; без второго аргумента — это ответ с
          ошибкой-строкой. Для числового кода ошибки аргумент указан явно —
          ApiResponse&lt;Product, number&gt;.
        </p>
        <div className="lesson__example">
          <p className="lab__message">
            успех: {ok.data?.title} · ошибка: {failed.error} · код:{' '}
            {coded.error}
          </p>
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          4. Generic-компонент: T из prop items
        </h2>
        <p className="lesson__text">
          ChipList выводит T из items — здесь это CardShort. Нажмите на чип:
          onRemove получил карточку целиком, с тегом.
        </p>
        <div className="lesson__example">
          <CardChips />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Generic-хук: useList&lt;T&gt;</h2>
        <p className="lesson__text">
          T выведен из начального массива: useList([teapot]) — это список
          Product. Добавить и очистить можно тем же хуком, что и для любого
          другого типа.
        </p>
        <div className="lesson__example">
          <Basket />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          6. useState&lt;Product | null&gt;: тип состояния явно
        </h2>
        <p className="lesson__text">
          Начальное значение null не говорит, что в state попадёт Product,
          поэтому тип указан в угловых скобках. Выберите товар и сбросьте — оба
          состояния разрешены.
        </p>
        <div className="lesson__example">
          <ProductEditor />
        </div>
      </section>
    </article>
  );
}
