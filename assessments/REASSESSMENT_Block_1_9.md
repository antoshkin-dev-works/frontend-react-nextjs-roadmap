# Переассессмент Блока 1.9 — лист ответов

Итог ассессмента — 75.8% (`ASSESSMENT_Block_1_9.md`), порог 80% не пройден.
Этот лист — новая Часть 1, только по пробелам: `children`, объект в state,
переиспользование компонента. Практика не пересдаётся.

Отвечай своими словами, в строке «Ответ:» под вопросом. Demo, карточки
(и тренажёр) и чат не открывай. Не знаешь — так и пиши: «не знаю». Код здесь
tsc не проверяет и не запускает, так задумано. Каждый ответ — отдельный
коммит; проверка — по «проверяй».

Формат — микровопросы (см. `assessments/README.md`): вопрос спрашивает одно,
ответ — 1–2 строки или одна строка кода.

**Счёт.** 1 — верно, 0 — неверно, без половин; балл — по первому ответу.
Результат X/5 заменяет микровопросы в формуле, практика остаётся 5.5/6:

```
Микровопросы: X/5    × 50%
Практика:     5.5/6  × 50% = 45.8%
4/5 → 40% + 45.8% = 85.8% — порог пройден
3/5 → 30% + 45.8% = 75.8% — не пройден
```

Данные — товары, как в ассессменте:

```tsx
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
```

## Тема 1 — `children`

**1.**

```tsx
interface NoticeProps {
  title: string;
  children: ReactNode;
}

function Notice({ title }: NoticeProps) {
  return (
    <aside className="notice">
      <h3>{title}</h3>
    </aside>
  );
}

// на странице:
// <Notice title="Доставка">
//   <p>Привезём завтра</p>
// </Notice>
```

tsc молчит, а «Привезём завтра» на странице нет. Исправь `Notice`, чтобы
`<p>` рисовался под заголовком.

Ответ: нужно добавить проп children, чтобы компонент выглядел так: function Notice({ title, children }: NoticeProps) {
  return (
    <aside className="notice">
      <h3>{title}</h3>
      {children}
    </aside>
  );
}

**2.**

```tsx
interface BoxProps {
  title: string;
  children: ReactNode;
}

function Box({ title, children }: BoxProps) {
  return (
    <section className="box">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

// на странице:
<Box title="Свеча" />;
```

tsc: `Property 'children' is missing in type '{ title: string; }' but
required in type 'BoxProps'`. Перепиши вызов `<Box>` так, чтобы под
заголовком был `<p>300 ₽</p>`. `Box` не меняй.

Ответ: <Box title="Свеча"><p>300 ₽</p></Box>;

## Тема 2 — объект в state

**3.**

```tsx
function LampStock() {
  const [lamp, setLamp] = useState({ title: 'Лампа', price: 1000, stock: 3 });
  function handleBuy() {
    // ← одна строка
    setLamp({...lamp, stock: lamp.stock - 1});
  }
  return (
    <p>
      {lamp.title}, {lamp.price} ₽ — осталось: {lamp.stock} шт.
      <button type="button" onClick={handleBuy}>
        Купить
      </button>
    </p>
  );
}
```

Допиши одну строку: «Купить» уменьшает остаток на 1, название и цена
остаются.

Ответ: нужно дописать функцию-обновитель, вот так setLamp({...lamp, stock: lamp.stock - 1});
setLamp({ ...lamp, stock: lamp.stock - 1 });

Если важна устойчивость к быстрым повторным кликам до перерендера, надёжнее функциональная форма: setLamp(prev => ({ ...prev, stock: prev.stock - 1 })); — она берёт актуальное предыдущее состояние из очереди, а не из замыкания рендера.

**4.**

```tsx
function ToasterCount() {
  const [item, setItem] = useState({ title: 'Тостер', count: 1 });
  function handleAdd() {
    item.count = item.count + 1;
    setItem(item);
  }
  return (
    <p>
      {item.title}: {item.count} шт.
      <button type="button" onClick={handleAdd}>
        +1
      </button>
    </p>
  );
}
```

Нажали «+1» три раза. Что на странице и почему? Одной фразой.

Ответ: На странице останется Тостер: 1 шт. — потому что мутируется тот же объект (item.count++) и в setItem(item) передаётся та же ссылка, что уже лежит в состоянии; React сравнивает по Object.is и, увидев ту же ссылку, пропускает перерисовку

## Тема 3 — переиспользование компонента

**5.**

```tsx
function Price({ price }: { price: number }) {
  return <span className="price-tag">{price} ₽</span>;
}

function CartLine({ product }: { product: Product }) {
  return (
    <li className="shop-row">
      {product.title}
      <span className="price-tag">{product.price} ₽</span>
    </li>
  );
}
```

Ценники в магазине рисует `Price`. Перепиши строку ценника в `CartLine`
так, чтобы формат ценника менялся в одном месте.

Ответ: function CartLine({ product }: { product: Product }) {
  return (
    <li className="shop-row">
      {product.title}
      <Price price={product.price} />
    </li>
  );
}

## Итог (проверено 2026-10-19)

Код ответов совпадает с версиями, прогнанными до выдачи (tsc, браузер).

| №   | Балл | Комментарий                                                                                                   |
| --- | ---- | ------------------------------------------------------------------------------------------------------------- |
| 1   | 1    | `children` в параметре и `{children}` под заголовком                                                          |
| 2   | 1    | Содержимое между тегами — это и есть `children`                                                               |
| 3   | 1    | Копия через spread с новым `stock`. Это новый объект, а не функция-обновитель: обновитель — `setLamp((prev) => …)` (demo 05, п. 4). Абзац про быстрые клики — сверх вопроса и неточен: отдельные клики React рисует по одному, обновитель нужен при нескольких обновлениях в одном обработчике |
| 4   | 1    | Та же ссылка → React сравнивает как `===` и не перерисовывает                                                  |
| 5   | 1    | `<Price price={product.price} />` — пробел шага 2 Части 2 закрыт                                               |

```
Микровопросы: 5/5    (100%)   × 50% = 50%
Практика:     5.5/6  (91.7%)  × 50% = 45.8%
Итог: 95.8%
Порог прохода: ≥80% — пройден
```

Блок 1.9 закрыт.
