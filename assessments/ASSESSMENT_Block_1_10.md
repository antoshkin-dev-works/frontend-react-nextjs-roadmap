# Ассессмент Блока 1.10 — лист ответов

Отвечай своими словами, в строке «Ответ:» под вопросом. Demo, карточки
(и тренажёр) и чат не открывай. Практику `shop-hooks.tsx` до сдачи Части 1
тоже не открывай — в условиях и проверках шагов есть ответы. Сначала
Часть 1, потом Часть 2. Не знаешь — так и пиши: «не знаю». Это
честный 0 и подсказка, что повторить. Код здесь tsc не проверяет и не
запускает, так задумано. Все примеры — в режиме разработки (`npm run dev`,
StrictMode включён, как в просмотрщике блока). Импорты из `react` в
примерах опущены.

Формат — микровопросы (см. `assessments/README.md`): вопрос спрашивает одно,
ответ — 1–2 строки или одна строка кода.

**Счёт.** 1 — верно, 0 — неверно, без половин; балл — по первому ответу.
Тем в блоке шесть — по 2 вопроса на тему, 12 в гейт. Вопрос 13 (сложнее) в
гейт не входит. Каждый ответ — отдельный коммит; проверка — по «проверяй».

Данные в вопросах — товары, как в demo:

```tsx
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
const catalog = [toaster, blanket, candle];
```

## Тема 1 — useEffect

**1.**

```tsx
function CartTitle() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    document.title = `Корзина: ${count} шт.`;
  }, []);
  return (
    <p>
      В корзине: {count}
      <button type="button" onClick={() => setCount(count + 1)}>
        В корзину
      </button>
    </p>
  );
}
```

Нажали «В корзину» три раза. Что в заголовке вкладки?

Ответ: Заголовок вкладки останется «Корзина: 0 шт.»

Причина: useEffect имеет пустой массив зависимостей [], поэтому эффект выполняется только один раз — после первого рендера, когда count === 0. При последующих кликах count меняется, компонент перерисовывается, но эффект повторно не запускается, и document.title не обновляется.

Чтобы заголовок обновлялся, нужно добавить count в зависимости: [count].

**2.**

```tsx
function SaleTimer() {
  const [seconds, setSeconds] = useState(300);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s - 1), 1000);
    // ← одна строка
  }, []);
  return <p>Распродажа: осталось {seconds} с</p>;
}
```

Баннер `SaleTimer` убрали со страницы, а таймер тикает дальше. Допиши одну
строку.

Ответ: return () => clearInterval(id); главное вернуть функцию очистки, которая остановит интервал при размонтировании компонента.

## Тема 2 — useRef

**3.**

```tsx
function Review() {
  const [status, setStatus] = useState('отзыв не отправлен');
  let id: number | undefined;
  function handleSend() {
    id = window.setTimeout(() => setStatus('отзыв отправлен'), 3000);
    setStatus('отправим через 3 с');
  }
  function handleCancel() {
    window.clearTimeout(id);
    setStatus('отменено');
  }
  return (
    <p>
      {status}
      <button type="button" onClick={handleSend}>
        Отправить
      </button>
      <button type="button" onClick={handleCancel}>
        Отменить
      </button>
    </p>
  );
}
```

Нажали «Отправить», сразу «Отменить» — через 3 с на странице всё равно
«отзыв отправлен». Почему отмена не сработала? Одной фразой.

Ответ: Потому что id — обычная локальная переменная: она обнуляется при каждом рендере, и handleCancel видит уже новое undefined, а не id таймера из handleSend. (Нужен useRef.)

**4.**

```tsx
function Views() {
  const viewsRef = useRef(0);
  function handleView() {
    viewsRef.current = viewsRef.current + 1;
  }
  return (
    <p>
      Просмотров: {viewsRef.current}
      <button type="button" onClick={handleView}>
        Смотреть
      </button>
    </p>
  );
}
```

Нажали «Смотреть» три раза. Что на странице?

Ответ: На странице будет «Просмотров: 0» — значение не изменится.

## Тема 3 — useMemo и useCallback

**5.**

```tsx
function Catalog() {
  const [maxPrice, setMaxPrice] = useState(1500);
  const visible = useMemo(
    () => catalog.filter((product) => product.price <= maxPrice),
    [],
  );
  return (
    <p>
      {visible.map((product) => product.title).join(', ')}
      <button type="button" onClick={() => setMaxPrice(2500)}>
        До 2500 ₽
      </button>
    </p>
  );
}
```

На старте — «Плед, Свеча». Нажали «До 2500 ₽». Что на странице?

Ответ: На странице по-прежнему будет «Плед, Свеча» — список не обновится.

**6.**

```tsx
function Price({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  function showPrice() {
    console.log(`цена: ${product.title} — ${product.price} ₽`);
  }
  useEffect(() => {
    showPrice();
  }, [showPrice]);
  return (
    <p>
      ♥ {likes}
      <button type="button" onClick={() => setLikes(likes + 1)}>
        ♥
      </button>
      <button type="button" onClick={showPrice}>
        Цена сейчас
      </button>
    </p>
  );
}

// на странице: <Price product={toaster} />
```

После каждого ♥ в консоли новая строка «цена: Тостер — 2000 ₽», хотя товар
тот же. Почему эффект запускается снова? Одной фразой.

Ответ: Потому что showPrice объявлена внутри компонента и создаётся заново на каждом рендере, так что её ссылка каждый раз новая — для React это «изменившаяся зависимость», и useEffect срабатывает снова. (Лечится useCallback или переносом функции внутрь эффекта.)

## Тема 4 — правила хуков

**7.**

```tsx
function Like() {
  function handleLike() {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [likes, setLikes] = useState(0);
    setLikes(likes + 1);
  }
  return (
    <button type="button" onClick={handleLike}>
      ♥
    </button>
  );
}
```

Нажали ♥. Что произойдёт?

Ответ: Произойдёт ошибка: React выбросит исключение о нарушении правил хуков

**8.**

```tsx
function CardTitle({ product }: { product: Product }) {
  if (product.stock > 0) {
    useEffect(() => {
      document.title = product.title;
    }, [product]);
  }
  return <p>{product.title}</p>;
}
```

ESLint: `React Hook "useEffect" is called conditionally`. Хук вынесли из
`if`:

```tsx
function CardTitle({ product }: { product: Product }) {
  useEffect(() => {
    // ← одна строка
    document.title = product.title;
  }, [product]);
  return <p>{product.title}</p>;
}
```

Допиши одну строку: заголовок по-прежнему меняется только у товара в
наличии.

Ответ: if (product.stock > 0) document.title = product.title;
(условие переносится внутрь эффекта — хук вызывается всегда, а логика остаётся условной.)

## Тема 5 — useReducer и useContext

**9.**

```tsx
type CartAction = { type: 'add'; product: Product } | { type: 'clear' };

function cartReducer(items: Product[], action: CartAction): Product[] {
  switch (action.type) {
    case 'add':
      items.push(action.product);
      return items;
    case 'clear':
      return [];
  }
}

function Cart() {
  const [items, dispatch] = useReducer(cartReducer, [toaster]);
  return (
    <p>
      Корзина: {items.map((item) => item.title).join(', ')}
      <button
        type="button"
        onClick={() => dispatch({ type: 'add', product: candle })}
      >
        + Свеча
      </button>
    </p>
  );
}
```

Нажали «+ Свеча». Что на странице?

Ответ: На странице останется «Корзина: Тостер» — «Свеча» не появится. Редьюсер мутирует текущий массив (items.push(...)) и возвращает тот же самый объект-массив. React сравнивает результат со старым состоянием по ссылке (Object.is), видит, что ссылка не изменилась, и считает, что состояние не поменялось, — перерисовки не происходит (а мутация существующего state ещё и нарушает чистоту редьюсера).

**10.**

```tsx
const DiscountContext = createContext(0);

function Price({ product }: { product: Product }) {
  const discount = useContext(DiscountContext);
  return <>{product.price - (product.price * discount) / 100} ₽</>;
}

function Page() {
  return (
    <p>
      <DiscountContext value={10}>
        <Price product={toaster} />
      </DiscountContext>
      {' · '}
      <Price product={candle} />
    </p>
  );
}
```

Что покажут две цены?

Ответ: Покажут две разные цены: То есть скидка действует только на компоненты, обёрнутые в провайдер (в поддереве), а не на весь Page.

## Тема 6 — свои хуки

**11.**

```tsx
// useToggle(initial) — свой хук: внутри useState(initial), возвращает
// [значение, функция-переключатель]

function DetailsButton() {
  const [open, toggle] = useToggle(false);
  return (
    <button type="button" onClick={toggle}>
      {open ? 'Свернуть' : 'Подробнее'}
    </button>
  );
}

function DetailsText() {
  const [open] = useToggle(false);
  return open && <p>2 слота, 800 Вт</p>;
}

// на странице:
// <div>
//   <DetailsButton />
//   <DetailsText />
// </div>
```

Нажали «Подробнее». Что на странице?

Ответ: Текст не появится — на странице по-прежнему будет кнопка «Подробнее» (а <DetailsText /> отрисует пустоту/ничего).

**12.**

```tsx
function useToggle(initial: boolean): [boolean, () => void] {
  const [on, setOn] = useState(initial);
  // ← одна строка
  return [on, () => setOn((v) => !v)]
}
```

Допиши одну строку: хук возвращает значение и функцию, которая меняет его
на противоположное.

Ответ: return [on, () => setOn((v) => !v)]; Ключевое: setOn((v) => !v) вместо setOn(!on) — тогда переключатель всегда работает от актуального значения (важно, например, при быстрых повторных кликах).

## Сложнее (в гейт не входит)

**13.**

```tsx
function cartReducer(
  items: Product[],
  action: { type: 'add'; product: Product },
): Product[] {
  return [...items, action.product];
}

function Cart() {
  const [items, dispatch] = useReducer(cartReducer, [toaster]);
  function handleAdd() {
    dispatch({ type: 'add', product: candle });
    console.log(items.length);
  }
  return (
    <p>
      Корзина: {items.map((item) => item.title).join(', ')}
      <button type="button" onClick={handleAdd}>
        + Свеча
      </button>
    </p>
  );
}
```

Нажали «+ Свеча». Что выведет `console.log`?

Ответ: console.log выведет 1. Причина: items — это значение состояния из текущего рендера, то есть снимок на момент клика (в корзине только тостер, длина 1). dispatch не меняет items синхронно — он лишь планирует обновление состояния, и новый массив ([toaster, candle]) появится только при следующем рендере. В том же обработчике handleAdd переменная items остаётся старой.

На странице после перерисовки будет «Корзина: Тостер, Свеча», но консоль всё равно напечатает 1.

## Итог Части 1 (проверено 2026-11-02)

Балл ставится по первому ответу. Примеры вопросов 9, 10, 11 и 13 ещё раз
запущены в браузере в StrictMode.

| №   | Балл | Комментарий |
| --- | ---- | ----------- |
| 1   | 1    | — |
| 2   | 1    | — |
| 3   | 1    | — |
| 4   | 1    | — |
| 5   | 1    | — |
| 6   | 1    | — |
| 7   | 1    | — |
| 8   | 1    | Условие внутри эффекта — верно. Ответ заменяет строку `document.title = …`; вставка в отмеченное место: `if (product.stock === 0) return;` |
| 9   | 1    | — |
| 10  | 0    | Механизм верен (скидка только внутри провайдера), но вопрос о значениях, а они не названы. На странице «1800 ₽ · 300 ₽»: снаружи провайдера — значение по умолчанию 0 (demo 09, п. 2) |
| 11  | 0    | «Текста нет» верно, кнопка — нет. На странице одна кнопка «Свернуть»: свой state она переключает, а у `DetailsText` state отдельный (demo 11, п. 2) |
| 12  | 1    | — |
| 13  | ✓    | Сложнее, в гейт не входит |

Микровопросы: 10/12 (83.3%). Сводный итог — в конце файла, после Части 2.

## Часть 2 — практика: магазин на хуках

Код — в файле `01_junior/1.10_react_hooks/shop-hooks.tsx`, условия шагов —
в нём же. Запуск: `npm run dev` в папке блока → «shop-hooks» в списке слева.

- Шаг решён, когда у него на странице ✓ и `npm run lint` не показывает на
  строках шага ни ошибок, ни предупреждений.
- `any` не использовать.
- Проверки (`check`, `checkActions`, `checkTitle`, `checkLog`, `checkFocus`)
  и код с пометкой «не меняйте» — условие задачи, не меняй их.
- Demo 01–11 открывать можно — как документацию (в Части 1 — нельзя). Чат —
  нельзя.
- Каждый шаг — отдельный коммит.

Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но нарушено
требование шага. Шагов 6, шаг 7 (сложнее) в гейт не входит.

Итог — по формуле из `ROADMAP.md` → Часть 0: микровопросы X/12 × 50% +
практика Y/6 × 50%, порог ≥80%. Ментор допишет его в конец файла после
проверки обеих частей.

## Итог Части 2 (проверено 2026-11-02)

Стенд — 10/10 ✓, `npm run typecheck` чистый, в консоли нет ошибок. `npm run
lint` — одно предупреждение, в шаге 7. Балл — по закоммиченной версии шага.

| Шаг | Балл | Комментарий |
| --- | ---- | ----------- |
| 1   | 1    | Строка `return items;` после `switch` осталась от заготовки: `switch` покрывает все действия |
| 2   | 1    | — |
| 3   | 1    | — |
| 4   | 1    | — |
| 5   | 1    | — |
| 6   | 1    | Сумма при рендере, без эффекта и второго state |
| 7   | ✓    | Сложнее, в гейт не входит. `useMemo` верно; неиспользуемый импорт `useCallback` (предупреждение lint) и закомментированная старая строка остались |

Практика: 6/6 (100%).

## Сводный итог

```
Микровопросы: 10/12 (83.3%)  × 50% = 41.7%
Практика:     6/6 (100%)     × 50% = 50%
Итог: 91.7%
Порог прохода: ≥80% — пройден
```

Сложнее (вне гейта): вопрос 13 ✓, шаг 7 ✓.
