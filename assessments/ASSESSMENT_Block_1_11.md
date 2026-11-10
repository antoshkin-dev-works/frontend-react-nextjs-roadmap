# Ассессмент Блока 1.11 — лист ответов

Отвечай своими словами, в строке «Ответ:» под вопросом. Demo, карточки
(и тренажёр) и чат не открывай. Практику `shop-forms.tsx` до сдачи Части 1
тоже не открывай: в условиях и проверках шагов есть ответы. Сначала
Часть 1, потом Часть 2. Не знаешь — так и пиши: «не знаю». Это
честный 0 и подсказка, что повторить. Код здесь tsc не проверяет и не
запускает, так задумано. Все примеры — в режиме разработки (`npm run dev`,
как в просмотрщике блока). Импорты из `react` и классы CSS в примерах
опущены.

Формат — микровопросы (см. `assessments/README.md`): вопрос спрашивает одно,
ответ — 1–2 строки или одна строка кода.

**Счёт.** 1 — верно, 0 — неверно, без половин; балл — по первому ответу.
Тем в блоке две — по 5 вопросов на тему, 10 в гейт. Вопрос 11 (сложнее) в
гейт не входит. Каждый ответ — отдельный коммит; проверка — по «проверяй».

## Тема 1 — управляемые и неуправляемые поля

**1.**

```tsx
function Search() {
  const [query, setQuery] = useState('');
  return (
    <p>
      <label>
        Поиск
        <input type="text" onChange={(e) => setQuery(e.target.value)} />
      </label>
      Ищем: {query}
      <button type="button" onClick={() => setQuery('')}>
        Сбросить
      </button>
    </p>
  );
}
```

В поле ввели «тостер», нажали «Сбросить». Что в поле?

Ответ: В поле тоже самое, что ввели, так как клик по кнопке не сбросил поле. Потому что поле неуправляемое, нет атрибута value.

**2.**

```tsx
function Coupon() {
  const [coupon] = useState('SALE10');
  return (
    <label>
      Промокод
      <input type="text" value={coupon} />
    </label>
  );
}
```

Поставили курсор в конец поля и напечатали «5». Что в поле?

Ответ: в поле тоже что и было SALE10

**3.**

```tsx
function Pickup() {
  const [pickup, setPickup] = useState('');
  return (
    <>
      <label>
        <input type="checkbox" onChange={(e) => setPickup(e.target.value)} />
        Самовывоз
      </label>
      <p>Самовывоз: {pickup}</p>
    </>
  );
}
```

Флажок поставили, потом сняли. Что в строке «Самовывоз:»?

Ответ: там пустая строка, а нужен флаг, булево значение, и атрибут checked.

**4.**

```tsx
function Quantity() {
  const [quantity, setQuantity] = useState(1);
  return (
    <>
      <label>
        Количество
        <input
          type="number"
          value={quantity}
          // ← одна строка
          onChange={(e) => setQuantity(Number(e.target.value))}
        />
      </label>
      <p>Итого: {2000 * quantity} ₽</p>
    </>
  );
}
```

Допиши одну строку: в поле можно печатать, а в `quantity` попадает число.

Ответ: onChange={(e) => setQuantity(Number(e.target.value))}

**5.**

```tsx
function Comment() {
  const commentRef = useRef<HTMLTextAreaElement>(null);
  return (
    <>
      <label>
        Комментарий
        <textarea ref={commentRef} />
      </label>
      <p>Осталось символов: {50 - (commentRef.current?.value.length ?? 0)}</p>
    </>
  );
}
```

Печатают комментарий, а на странице всё время «Осталось символов: 50».
Почему счётчик не меняется? Одной фразой.

Ответ: Потому что мы используем реф, который не вызывает перерендер, а нужно использовать state.

## Тема 2 — базовая валидация

**6.**

```tsx
function StockAlert() {
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(email);
  }
  return (
    <>
      <form onSubmit={handleSubmit}>
        <label>
          Почта
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button type="submit">Сообщить</button>
      </form>
      <p>Сообщим на: {saved}</p>
    </>
  );
}
```

Ввели «anna», нажали «Сообщить». Что в строке «Сообщим на:»?

Ответ: в строке «Сообщим на: anna».

**7.**

```tsx
function DeliveryCity() {
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (city.trim() === '') {
      setError('Введите город');
      return;// ← одна строка
    }
    setError('');
    setSaved(city);
  }
  return (
    <>
      <form onSubmit={handleSubmit}>
        <label>
          Город
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
        {error !== '' && <p>{error}</p>}
        <button type="submit">Сохранить</button>
      </form>
      <p>Доставка в: {saved}</p>
    </>
  );
}
```

Город из трёх пробелов сохраняется, а «Введите город» не появляется.
Допиши одну строку.

Ответ: return — ранний выход: ошибка записана, «Введите город» появляется;

**8.**

```tsx
function Recipient() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(name.trim() === '' ? 'Введите получателя' : '');
  }
  return (
    <form noValidate onSubmit={handleSubmit}>
      <label>
        Получатель
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={error !== ''}
          aria-describedby={error !== '' ? "recipient-error" : undefined}// ← одна строка
        />
      </label>
      {error !== '' && <p id="recipient-error">{error}</p>}
      <button type="submit">Сохранить</button>
    </form>
  );
}
```

Допиши одну строку — атрибут поля: скринридер на поле читает текст ошибки.
Пока ошибки нет, этого атрибута у поля нет.

Ответ: aria-describedby={error !== '' ? "recipient-error" : undefined}

**9.**

```tsx
function CityOrder() {
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [ordered, setOrdered] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (city.trim() === '') {
      setError('Введите город');
      return;
    }
    setError('');
    setOrdered(city);
  }
  return (
    <>
      <form noValidate onSubmit={handleSubmit}>
        <label>
          Город
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
        {error !== '' && <p>{error}</p>}
        <button type="submit">Заказать</button>
      </form>
      <p>Заказ в: {ordered}</p>
    </>
  );
}
```

Нажали «Заказать» с пустым полем, потом ввели в поле «К». Что под полем?

Ответ: под полем по-прежнему «Введите город»

**10.**

```tsx
function CallbackForm() {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [saved, setSaved] = useState('нет');
  const error = phone.trim() === '' ? 'Введите телефон' : '';
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (error !== '') return;
    setSaved(phone);
    setPhone('');
    setTouched(false);
  }
  return (
    <>
      <form noValidate onSubmit={handleSubmit}>
        <label>
          Телефон
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setError(true)}// ← одна строка
          />
        </label>
        {touched && error !== '' && <p>{error}</p>}
        <button type="submit">Перезвоните мне</button>
      </form>
      <p>Перезвоним: {saved}</p>
    </>
  );
}
```

Сейчас «Введите телефон» появляется только после кнопки. Допиши одну
строку — атрибут поля: ошибка появляется и когда ушли с пустого поля, не
нажимая кнопку.

Ответ: onBlur={() => setError(true)}

## Сложнее (в гейт не входит)

**11.**

```tsx
function Nickname() {
  const [nickname, setNickname] = useState<string>();
  return (
    <label>
      Ник
      <input
        type="text"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
      />
    </label>
  );
}
```

Напечатали в поле букву. О чём React предупредит в консоли? Своими
словами, одной фразой.

Ответ: React предупредит, что компонент переключается с неконтролируемого на контролируемый (A component is changing an uncontrolled input to be controlled), потому что при первом рендере value был undefined, а после ввода стал строкой

## Часть 2 — практика: отзывы о товаре

Код — в файле `01_junior/1.11_forms_validation/shop-forms.tsx`, условия
шагов — в нём же. Запуск: `npm run dev` в папке блока → «shop-forms» в
списке слева.

- Шаг решён, когда у него на странице ✓ и `npm run lint` не показывает на
  строках шага ни ошибок, ни предупреждений.
- `any` не использовать.
- Проверки (`check`, `checkActions`) и код с пометкой «не меняйте» —
  условие задачи, не меняй их.
- Demo 01 и 03 открывать можно — как документацию (в Части 1 — нельзя).
  Чат — нельзя.
- Каждый шаг — отдельный коммит.

Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но нарушено
требование шага. Шагов 6, шаг 7 (сложнее) в гейт не входит.

Итог — по формуле из `ROADMAP.md` → Часть 0: микровопросы X/10 × 50% +
практика Y/6 × 50%, порог ≥80%. Ментор допишет его в конец файла после
проверки обеих частей.
