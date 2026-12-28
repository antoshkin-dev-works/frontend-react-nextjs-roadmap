/*
  Блок 2.1 · Тема 1: generics глубже — практика

  Как решать: пишите на местах // YOUR CODE HERE и YOUR ANSWER HERE.
  Задание решено, когда на странице у него ✓ И npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 02_middle/2.1_typescript_advanced: npm run dev →
                  в списке слева «02_generics_deep.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 01_generics_deep.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5 и п. 6; з.6 ← п. 6; з.7 ← п. 1 и п. 2;
  з.8 ← п. 5 и п. 6.
  Ярусы: задания 1–6 — база; 7 — (сложнее), необязательное;
  8 — (ревью-вопрос).

  Проверка (check.tsx) рисует компонент вне страницы и смотрит на его
  разметку. ✗ пишет причину. Типы проверяет tsc: в typeChecks строка
  @ts-expect-error должна что-то подавлять — если подавлять нечего, tsc
  пишет «Unused '@ts-expect-error'»: значит, тип слишком слабый.
*/
import { useState } from 'react';
import { checkRender, checkRun } from './check';
import './lab.css';

// Код внутри никогда не запускается: он только для tsc
function typeChecks(checks: () => void): void {
  void checks;
}

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
}

const teapot: Product = {
  id: 1,
  title: 'Чайник',
  price: 1500,
  category: 'кухня',
};
const shovel: Product = {
  id: 2,
  title: 'Лопата',
  price: 900,
  category: 'сад',
};
const mug: Product = {
  id: 3,
  title: 'Кружка',
  price: 350,
  category: 'кухня',
};
const products: Product[] = [teapot, shovel, mug];

// ============================================================
// ЗАДАНИЕ 1 (demo 01, п. 1): Сделайте shortest generic-функцией с
// constraint: она возвращает самый короткий элемент — строку или массив
// (у обоих есть length), для пустого массива — undefined.
// ✓ — «сад», [1,2] и undefined.
// ============================================================
function shortest<T>(items: T[]): T | undefined {
  // YOUR CODE HERE — добавьте constraint и верните самый короткий элемент
  void items;
  return undefined;
}
typeChecks(() => {
  // @ts-expect-error — у числа нет length: constraint не выполнен
  shortest([1, 2, 3]);
  // @ts-expect-error — результат string | undefined, не number
  const len: number = shortest(['сад', 'чайник']);
  void len;
});
function ShortestDemo() {
  return (
    <p className="lab__message">
      {shortest(['сад', 'чайник', 'кружка'])} ·{' '}
      {JSON.stringify(
        shortest([
          [1, 2],
          [3, 4, 5],
        ]),
      )}{' '}
      · {String(shortest([]))}
    </p>
  );
}
const task1 = checkRender('Задание 1', <ShortestDemo />, (root) => {
  const text = root.textContent ?? '';
  if (!text.includes('сад')) {
    return 'Ожидалось самое короткое слово «сад» из «сад, чайник, кружка».';
  }
  if (!text.includes('[1,2]')) {
    return 'Ожидался самый короткий массив [1,2] из [1,2] и [3,4,5].';
  }
  if (!text.includes('undefined')) {
    return 'Для пустого массива ожидалось undefined.';
  }
  return null;
});

// ============================================================
// ЗАДАНИЕ 2 (demo 01, п. 2): Напишите pluck: вернуть массив значений
// поля key у всех элементов items. Ключ ограничьте ключами T, тип
// возврата — массив T[K]. tsc должен отклонять несуществующий ключ и
// знать тип результата по ключу.
// ✓ — названия «Чайник, Лопата, Кружка», цены «1500, 900, 350».
// ============================================================
function pluck<T, K>(items: T[], key: K): unknown[] {
  // YOUR CODE HERE — ограничьте K ключами T, верните T[K][] и реализуйте
  void items;
  void key;
  return [];
}
typeChecks(() => {
  // @ts-expect-error — у Product нет ключа 'color'
  pluck(products, 'color');
  // @ts-expect-error — pluck по 'price' возвращает number[], не string[]
  const titles: string[] = pluck(products, 'price');
  void titles;
});
function PluckDemo() {
  return (
    <p className="lab__message">
      {pluck(products, 'title').join(', ')} ·{' '}
      {pluck(products, 'price').join(', ')}
    </p>
  );
}
const task2 = checkRender('Задание 2', <PluckDemo />, (root) => {
  const text = root.textContent ?? '';
  if (!text.includes('Чайник, Лопата, Кружка')) {
    return 'Ожидался список названий «Чайник, Лопата, Кружка».';
  }
  if (!text.includes('1500, 900, 350')) {
    return 'Ожидался список цен «1500, 900, 350».';
  }
  return null;
});

// ============================================================
// ЗАДАНИЕ 3 (demo 01, п. 3): У типа Page нет значения по умолчанию
// (сейчас E = boolean), а fail не заполняет ошибку. Исправьте тип Page
// так, чтобы без второго аргумента это был ответ с ошибкой-строкой, и
// допишите fail: { data: null, error: message }.
// ✓ — «Чайник · Нет сети · 404».
// ============================================================
// YOUR CODE HERE — исправьте значение по умолчанию у E
type Page<T, E = boolean> = { data: T | null; error: E | null };

function fail<T>(message: string): Page<T> {
  // YOUR CODE HERE — верните { data: null, error: message }
  void message;
  return { data: null, error: null };
}

const pageOk: Page<Product> = { data: teapot, error: null };
const pageFail: Page<Product> = { data: null, error: 'Нет сети' };
const pageCoded: Page<Product, number> = { data: null, error: 404 };
typeChecks(() => {
  // @ts-expect-error — без второго аргумента E = string, число не подходит
  const wrong: Page<Product> = { data: null, error: 404 };
  void wrong;
});
function PageDemo() {
  const failed = fail<Product>('Нет сети');
  return (
    <p className="lab__message">
      {pageOk.data?.title} · {failed.error} · {pageCoded.error}
    </p>
  );
}
void pageFail;
const task3 = checkRender('Задание 3', <PageDemo />, (root) => {
  const text = root.textContent ?? '';
  if (!text.includes('Чайник · Нет сети · 404')) {
    return 'Ожидалось «Чайник · Нет сети · 404»: fail должен вернуть error: message.';
  }
  return null;
});

// ============================================================
// ЗАДАНИЕ 4 (demo 01, п. 4): Сделайте TagList generic-компонентом:
// T — тип элемента с constraint { id: string; label: string }, props —
// items: T[] и onPick: (item: T) => void. На каждый элемент — кнопка с
// item.label, клик вызывает onPick(item).
// ✓ — клик по «Анна» показывает «Выбран: Анна (админ)».
// ============================================================
type User = { id: string; label: string; role: string };
const users: User[] = [
  { id: 'u1', label: 'Анна', role: 'админ' },
  { id: 'u2', label: 'Борис', role: 'редактор' },
];

function TagList<T>({
  items,
  onPick,
}: {
  items: T[];
  onPick: (item: T) => void;
}) {
  // YOUR CODE HERE — добавьте constraint T extends { id: string; label: string },
  // отрисуйте кнопку с item.label на каждый элемент, клик зовёт onPick(item)
  void items;
  void onPick;
  return <ul className="lab__row" />;
}
typeChecks(() => {
  const noLabel = [{ id: 'x' }];
  // @ts-expect-error — у элемента нет label: T не подходит под constraint
  const bad = <TagList items={noLabel} onPick={() => {}} />;
  void bad;
});
function UserPicker() {
  const [picked, setPicked] = useState('никто не выбран');
  return (
    <>
      <TagList
        items={users}
        onPick={(user) => setPicked(`${user.label} (${user.role})`)}
      />
      <p className="lab__message">Выбран: {picked}</p>
    </>
  );
}
const task4 = checkRun('Задание 4', <UserPicker />, [
  {
    action: { click: 'Анна' },
    verify: (root) =>
      root.textContent?.includes('Выбран: Анна (админ)')
        ? null
        : 'После клика по «Анна» ожидалось «Выбран: Анна (админ)»: onPick должен получить пользователя целиком.',
  },
]);

// ============================================================
// ЗАДАНИЕ 5 (demo 01, п. 5 и 6): Напишите generic-хук usePicked<T>:
// начальное значение — T | null; возвращает picked, pick(item: T) и
// reset(). Внутри — useState с явным типом T | null.
// ✓ — «Выбрать чайник» → «Выбран: Чайник», «Сбросить» → «Ничего не выбрано».
// ============================================================
function usePicked<T>(initial: T | null) {
  // YOUR CODE HERE — useState с явным типом T | null, pick(item: T), reset()
  return {
    picked: initial,
    pick: (item: T) => {
      void item;
    },
    reset: () => {},
  };
}
typeChecks(() => {
  function BrokenPicked() {
    // T выведен из null — это null, поэтому pick ждёт только null
    const { pick } = usePicked(null);
    function handlePick() {
      // @ts-expect-error — pick ждёт null: нужен usePicked<Product>(null)
      pick(teapot);
    }
    return (
      <button type="button" onClick={handlePick}>
        Выбрать
      </button>
    );
  }
  void BrokenPicked;
});
function ProductPicker() {
  const { picked, pick, reset } = usePicked<Product>(null);
  return (
    <>
      <p className="lab__message">
        {picked === null ? 'Ничего не выбрано' : `Выбран: ${picked.title}`}
      </p>
      <div className="lab__row">
        <button
          className="lab__button"
          type="button"
          onClick={() => pick(teapot)}
        >
          Выбрать чайник
        </button>
        <button className="lab__button" type="button" onClick={reset}>
          Сбросить
        </button>
      </div>
    </>
  );
}
const task5 = checkRun('Задание 5', <ProductPicker />, [
  {
    action: { click: 'Выбрать чайник' },
    verify: (root) =>
      root.textContent?.includes('Выбран: Чайник')
        ? null
        : 'После клика ожидалось «Выбран: Чайник».',
  },
  {
    action: { click: 'Сбросить' },
    verify: (root) =>
      root.textContent?.includes('Ничего не выбрано')
        ? null
        : 'После сброса ожидалось «Ничего не выбрано».',
  },
]);

// ============================================================
// ЗАДАНИЕ 6 (demo 01, п. 6): В ProductCard state выбранного товара
// начинается с null, и tsc не даёт положить в него Product. Исправьте
// одной правкой — явным аргументом типа у useState.
// ✓ — «Показать товар» → «Чайник — 1500 ₽», «Сбросить» → «Товар не выбран».
// Здесь ✓ про поведение: оно работает и до правки, задание решено, когда
// tsc перестал ругаться на строку с useState.
// ============================================================
function ProductCard() {
  // YOUR CODE HERE — укажите тип состояния явно
  const [product, setProduct] = useState(null);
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
          Показать товар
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
const task6 = checkRun('Задание 6', <ProductCard />, [
  {
    action: { click: 'Показать товар' },
    verify: (root) =>
      root.textContent?.includes('Чайник — 1500 ₽')
        ? null
        : 'После клика ожидалось «Чайник — 1500 ₽».',
  },
  {
    action: { click: 'Сбросить' },
    verify: (root) =>
      root.textContent?.includes('Товар не выбран')
        ? null
        : 'После сброса ожидалось «Товар не выбран».',
  },
]);

// ============================================================
// ЗАДАНИЕ 7 (сложнее, demo 01, п. 1 и 2): Напишите generic-функцию
// groupBy(items, key): возвращает Map, где ключ — значение поля key, а
// значение — массив элементов с таким значением. Ключ — только ключ T.
// ✓ — «кухня: 2, сад: 1».
// ============================================================
function groupBy<T, K>(items: T[], key: K): Map<K, T[]> {
  // YOUR CODE HERE — ограничьте K ключами T и сгруппируйте по значению поля
  void items;
  void key;
  return new Map<K, T[]>();
}
typeChecks(() => {
  // @ts-expect-error — у Product нет ключа 'color'
  groupBy(products, 'color');
  // @ts-expect-error — значения — Product[], а не string[]
  const wrong: Map<string, string[]> = groupBy(products, 'category');
  void wrong;
});
function GroupDemo() {
  const groups = groupBy(products, 'category');
  const text = [...groups].map(([value, list]) => `${value}: ${list.length}`);
  return <p className="lab__message">{text.join(', ')}</p>;
}
const task7 = checkRender('Задание 7', <GroupDemo />, (root) => {
  const text = root.textContent ?? '';
  if (!text.includes('кухня: 2') || !text.includes('сад: 1')) {
    return 'Ожидалось «кухня: 2, сад: 1»: чайник и кружка — кухня, лопата — сад.';
  }
  return null;
});

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, demo 01, п. 5 и 6): В компоненте написали
// `useState([])` и затем `setItems(products)` — tsc ругается. Коллега
// предлагает «просто написать useState<any>([])». Одной-двумя фразами:
// что ответить и как правильно указать тип? (Ответ — в комментарии ниже.)
// ============================================================
// Ответ (что ответить и как правильно указать тип?):
// YOUR ANSWER HERE

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function GenericsDeepTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · Generics глубже — задания</h1>
      <p className="lesson__lead">
        ✓ — задание решено, ✗ — под заданием причина. Задание 8 — письменное,
        ответ в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
    </article>
  );
}
