/*
  Блок 1.11 · Тема 1: управляемые и неуправляемые поля — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.11_forms_validation: npm run dev → в
                  списке слева «01_controlled_forms.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: код пункта здесь, результат на странице в рамке с тем же
  номером. Пункты 2 и 5 смотрят в консоль: F12 → вкладка Console. Код,
  который tsc не пропустит, лежит в typeChecks под @ts-expect-error.
  Два слова темы:
    управляемое поле (controlled)     — текст поля хранит state React;
    неуправляемое поле (uncontrolled) — текст поля хранит браузер.
*/
import { useRef, useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import './01_controlled_forms.demo.css';

// Код внутри никогда не запускается: он только для tsc
function typeChecks(checks: () => void): void {
  void checks;
}

// ------------------------------------------------------------
// 1. Управляемое поле: value + onChange
// ------------------------------------------------------------
// Проблема: поле — как в Блоке 1.9 (05, п. 7): onChange есть, value нет.
// Кнопка очищает state:
function CityBroken() {
  const [city, setCity] = useState('');
  return (
    <>
      <label className="shop-field">
        Город
        <input
          className="shop-field__input"
          type="text"
          onChange={(e) => setCity(e.target.value)}
        />
      </label>
      <p className="shop-row">
        Доставка: {city}
        <button
          className="shop-button"
          type="button"
          onClick={() => setCity('')}
        >
          Очистить
        </button>
      </p>
    </>
  );
}
// Введите «Казань» и нажмите «Очистить»: в строке «Доставка:» пусто, а в
// поле — по-прежнему Казань. Текст поля хранит браузер, а state — только
// его копия: копию очистили, поле об этом не знает.
// Решение: добавить value={city} — поле показывает то, что в state.
function City() {
  const [city, setCity] = useState('');
  return (
    <>
      <label className="shop-field">
        Город
        <input
          className="shop-field__input"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </label>
      <p className="shop-row">
        Доставка: {city}
        <button
          className="shop-button"
          type="button"
          onClick={() => setCity('')}
        >
          Очистить
        </button>
      </p>
    </>
  );
}
// Разбор:
//   value={city}
//       — текст поля берётся из state, поэтому «Очистить» очищает и поле;
//   onChange={(e) => setCity(e.target.value)}
//       — ввод попадает в state: срабатывает на каждый символ (Блок 1.9,
//         05, п. 7).
// Ввели «К» — по шагам:
//   onChange → setCity('К') → рендер, city === 'К' → value="К" → в поле «К».
// Запомнить: управляемое поле — value из state и onChange; текст поля
// живёт в одном месте — в state.

// ------------------------------------------------------------
// 2. value без onChange: поле не печатает
// ------------------------------------------------------------
// Проблема: value поставили, onChange забыли.
function CouponBroken() {
  const [coupon] = useState('SALE10');
  return (
    <label className="shop-field">
      Промокод
      <input className="shop-field__input" type="text" value={coupon} />
    </label>
  );
}
// Попробуйте дописать текст: поле не меняется. state не поменялся, и React
// возвращает в поле его значение. tsc и ESLint молчат, а в консоли:
//   You provided a `value` prop to a form field without an `onChange`
//   handler. This will render a read-only field. If the field should be
//   mutable use `defaultValue`. Otherwise, set either `onChange` or
//   `readOnly`.
// Решение: поле меняют — добавить onChange (п. 1). Поле только показывают
// — написать это явно: readOnly.
function Coupon() {
  return (
    <label className="shop-field">
      Промокод
      <input
        className="shop-field__input"
        type="text"
        value="SALE10"
        readOnly
      />
    </label>
  );
}
// Разбор:
//   readOnly — «поле только для чтения, так и задумано»: текст можно
//              выделить и скопировать, а в консоли предупреждения нет.
// Для любопытных: начальное значение state поля — '', а не undefined. Со
// значением undefined поле сначала неуправляемое, а после ввода становится
// управляемым — в консоли: A component is changing an uncontrolled input
// to be controlled.
// Запомнить: value без onChange — поле, в котором нельзя печатать.

// ------------------------------------------------------------
// 3. Отправка: <form>, onSubmit и preventDefault
// ------------------------------------------------------------
// Проблема: обработчик повесили на клик по кнопке.
function PromoBroken() {
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState('нет');
  return (
    <>
      <label className="shop-field">
        Промокод
        <input
          className="shop-field__input"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </label>
      <button
        className="shop-button"
        type="button"
        onClick={() => setApplied(code)}
      >
        Применить
      </button>
      <p>Применён: {applied}</p>
    </>
  );
}
// Введите код и нажмите Enter — ничего. Сработает только клик мышью или
// Tab до кнопки. Enter отправляет форму, а формы здесь нет.
// Решение: <form> с onSubmit и кнопка type="submit" (Блок 1.1, 03).
function Promo() {
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setApplied(code);
    setCode('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Промокод
          <input
            className="shop-field__input"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        <button className="shop-button" type="submit">
          Применить
        </button>
      </form>
      <p>Применён: {applied}</p>
    </>
  );
}
// Разбор:
//   onSubmit={handleSubmit}
//       — срабатывает и на Enter в поле, и на клик по кнопке type="submit";
//   SubmitEvent<HTMLFormElement>
//       — тип события отправки из пакета react (как ChangeEvent, Блок 1.9,
//         05, п. 7). В старых статьях — FormEvent: в @types/react он теперь
//         помечен устаревшим;
//   e.preventDefault()
//       — отменяет действие браузера: без него страница перезагрузится и
//         state пропадёт (Блок 1.6, 03);
//   setCode('')
//       — очистить поле после отправки: это и есть польза value из п. 1.
// Для любопытных: в React 19 есть ещё <form action={функция}> — это Блок 2.2.
// Запомнить: отправка — onSubmit на <form> и e.preventDefault() первой
// строкой, а не onClick на кнопке.

// ------------------------------------------------------------
// 4. Флажок: checked, а не value
// ------------------------------------------------------------
// Проблема: флажок записали, как текстовое поле, — через e.target.value.
function GiftBroken() {
  const [gift, setGift] = useState('');
  return (
    <>
      <label className="shop-check">
        <input type="checkbox" onChange={(e) => setGift(e.target.value)} />
        Подарочная упаковка
      </label>
      <p>Упаковка: {gift}</p>
    </>
  );
}
// Поставьте флажок — «Упаковка: on». Снимите — всё равно «on»: value у
// флажка не меняется, on — его значение по умолчанию.
// Решение: состояние флажка — в checked, и значение в state — boolean.
function Gift() {
  const [gift, setGift] = useState(false);
  return (
    <>
      <label className="shop-check">
        <input
          type="checkbox"
          checked={gift}
          onChange={(e) => setGift(e.target.checked)}
        />
        Подарочная упаковка
      </label>
      <p>Упаковка: {gift ? 'да' : 'нет'}</p>
    </>
  );
}
// Разбор:
//   checked={gift}      — вместо value: флажок показывает state;
//   e.target.checked    — true или false, новое положение флажка;
//   useState(false)     — флажок снят; tsc выводит тип boolean.
// Запомнить: у флажка — checked и e.target.checked.

// ------------------------------------------------------------
// 5. select и textarea: тот же value
// ------------------------------------------------------------
// Проблема: в HTML выбранный пункт помечают selected, а текст пишут между
// тегами (Блок 1.1, 03). В React так не работает:
function DeliveryBroken() {
  return (
    <>
      <label className="shop-field">
        Доставка
        <select className="shop-field__input">
          <option value="pickup">Самовывоз</option>
          <option value="courier" selected>
            Курьер
          </option>
        </select>
      </label>
      <label className="shop-field">
        Комментарий
        <textarea className="shop-field__input">Позвонить заранее</textarea>
      </label>
    </>
  );
}
// На странице всё выглядит верно, но в консоли два предупреждения:
//   Use the `defaultValue` or `value` props on <select> instead of setting
//   `selected` on <option>.
//   Use the `defaultValue` or `value` props instead of setting children on
//   <textarea>.
// И выбранное значение нигде не хранится: показать его рядом нельзя.
// Решение: как в п. 1 — value и onChange на самом <select> и <textarea>.
function Delivery() {
  const [delivery, setDelivery] = useState('courier');
  const [comment, setComment] = useState('Позвонить заранее');
  return (
    <>
      <label className="shop-field">
        Доставка
        <select
          className="shop-field__input"
          value={delivery}
          onChange={(e) => setDelivery(e.target.value)}
        >
          <option value="pickup">Самовывоз</option>
          <option value="courier">Курьер</option>
        </select>
      </label>
      <label className="shop-field">
        Комментарий
        <textarea
          className="shop-field__input"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>
      <p>
        {delivery}: {comment}
      </p>
    </>
  );
}
// Разбор:
//   <select value={delivery}>
//       — выбран пункт, у которого такой же value; в e.target.value — value
//         пункта, а не его текст: courier, а не «Курьер»;
//   <textarea value={comment} />
//       — текст в value, между тегами ничего нет;
//   тип в отдельном обработчике
//       — ChangeEvent<HTMLSelectElement> и ChangeEvent<HTMLTextAreaElement>.
// Запомнить: <input>, <select>, <textarea> управляются одинаково: value +
// onChange.

// ------------------------------------------------------------
// 6. e.target.value — всегда строка
// ------------------------------------------------------------
// Проблема: количество — число, а поле type="number" отдаёт строку.
typeChecks(() => {
  function QuantityBroken() {
    const [quantity, setQuantity] = useState(1);
    function handleChange(e: ChangeEvent<HTMLInputElement>) {
      // Argument of type 'string' is not assignable to parameter of type
      // 'SetStateAction<number>'.
      // @ts-expect-error — в поле "2", а в state ждут число
      setQuantity(e.target.value);
    }
    return <input type="number" value={quantity} onChange={handleChange} />;
  }
  void QuantityBroken;
});
// Здесь ошибку поймал tsc. Без него вышло бы '2' + 1 → '21' (Блок 1.3, 01).
// Решение: перевести в число там, где значение попадает в state.
function Quantity() {
  const price = 2000;
  const [quantity, setQuantity] = useState(1);
  return (
    <>
      <label className="shop-field">
        Количество
        <input
          className="shop-field__input"
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
        />
      </label>
      <p>Итого: {price * quantity} ₽</p>
    </>
  );
}
// Разбор:
//   Number(e.target.value) — '2' → 2 (Блок 1.3, 01); в state лежит число.
// Для любопытных: Number('') — 0, поэтому такое поле нельзя оставить
// пустым: сотрите всё — будет 0. Если пустое поле нужно, в state держат
// строку, а Number вызывают при расчёте.
// Запомнить: из поля всегда приходит строка, даже при type="number"; число
// — через Number().

// ------------------------------------------------------------
// 7. Неуправляемое поле: defaultValue + ref
// ------------------------------------------------------------
// Проблема: город нужен только при отправке, и state на каждый символ тут
// ни к чему. Но начальный город через value поставить нельзя: поле не
// печатает (п. 2; readOnly — чтобы не повторять предупреждение в консоли).
function CityFormBroken() {
  return (
    <label className="shop-field">
      Город
      <input
        className="shop-field__input"
        type="text"
        value="Москва"
        readOnly
      />
    </label>
  );
}
// Решение: начальный текст — в defaultValue, дальше текст хранит браузер.
// Прочитать его при отправке помогает ref (Блок 1.10, 03, п. 3).
function CityForm() {
  const cityRef = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(cityRef.current?.value ?? '');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Город
          <input
            className="shop-field__input"
            type="text"
            ref={cityRef}
            defaultValue="Москва"
          />
        </label>
        <button className="shop-button" type="submit">
          Отправить
        </button>
      </form>
      <p>Отправлено: {sent}</p>
    </>
  );
}
// Разбор:
//   defaultValue="Москва"
//       — только начальный текст; печатать можно, React поле не трогает.
//         У флажка то же самое — defaultChecked;
//   ref={cityRef}
//       — ref на DOM-элемент <input> (Блок 1.10, 03, п. 3);
//   cityRef.current?.value ?? ''
//       — текст поля на момент отправки. current может быть null, поэтому
//         ?. и запасное значение ??; читаем в обработчике, а не при рендере.
// Для любопытных: прочитать поля можно и без ref — через
// new FormData(e.currentTarget) (Блок 1.6, 03). Загрузка файлов — Блок 2.10.
// Запомнить: неуправляемое поле — defaultValue и ref; значение читают,
// когда оно нужно.

// ------------------------------------------------------------
// 8. Что выбрать
// ------------------------------------------------------------
// Проблема: под неуправляемым полем захотели счётчик символов.
function ReviewBroken() {
  const reviewRef = useRef<HTMLTextAreaElement>(null);
  return (
    <>
      <label className="shop-field">
        Отзыв
        <textarea className="shop-field__input" ref={reviewRef} />
      </label>
      {/* eslint-disable-next-line react-hooks/refs -- «Проблема» п. 8 */}
      <p>Осталось символов: {100 - (reviewRef.current?.value.length ?? 0)}</p>
    </>
  );
}
// Печатайте — всё время «Осталось символов: 100». Ввод в неуправляемое
// поле не меняет state, рендера нет, и счётчик не обновляется (Блок 1.10,
// 03, п. 2). ESLint это видит (без директивы): Cannot access refs during
// render.
// Решение: поле управляемое, счётчик вычисляется при рендере.
function Review() {
  const [review, setReview] = useState('');
  return (
    <>
      <label className="shop-field">
        Отзыв
        <textarea
          className="shop-field__input"
          value={review}
          onChange={(e) => setReview(e.target.value)}
        />
      </label>
      <p>Осталось символов: {100 - review.length}</p>
    </>
  );
}
// Разбор — как выбрать:
//   значение нужно во время ввода (счётчик, фильтр, очистка кнопкой)
//       — управляемое: value + onChange;
//   значение нужно только при отправке
//       — можно неуправляемое: defaultValue + ref.
// Не уверены — управляемое: его проще расширять, и такое поле вы уже
// знаете с Блока 1.9.
// Запомнить: на странице что-то зависит от текста поля — управляемое поле.

// ------------------------------------------------------------
// Итог темы (без номера: на номера пунктов ссылается task 02)
// ------------------------------------------------------------
// 1. Управляемым или неуправляемым бывает поле, а не форма: <input>,
//    <select>, <textarea>. В одной форме могут быть поля обоих видов.
// 2. Разница — в том, где живёт текст поля:
//      управляемое    текст в state      value + onChange
//                     React знает текст на каждый введённый символ;
//      неуправляемое  текст в браузере   defaultValue + ref
//                     React задаёт только начальный текст и читает текущий
//                     через ref, когда он нужен.
//    Неуправляемое поле React всё равно рисует — он только не хранит его
//    текст.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function ControlledFormsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · Управляемые и неуправляемые поля</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 01_controlled_forms.demo.tsx, здесь — живые
        примеры: вводите текст и сверяйте с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. value + onChange</h2>
        <div className="lesson__example">
          <CityBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой введите город и
          нажмите «Очистить».
        </p>
        <div className="lesson__example">
          <City />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. value без onChange</h2>
        <div className="lesson__example">
          <CouponBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема»: попробуйте печатать и откройте консоль. Снизу —
          «Решение», поле только для чтения.
        </p>
        <div className="lesson__example">
          <Coupon />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. onSubmit и preventDefault</h2>
        <div className="lesson__example">
          <PromoBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой введите код и нажмите
          Enter.
        </p>
        <div className="lesson__example">
          <Promo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Флажок: checked</h2>
        <div className="lesson__example">
          <GiftBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». Поставьте и снимите флажок.
        </p>
        <div className="lesson__example">
          <Gift />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. select и textarea</h2>
        <div className="lesson__example">
          <DeliveryBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», смотрите консоль. Снизу — «Решение»: поменяйте
          доставку и комментарий.
        </p>
        <div className="lesson__example">
          <Delivery />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. Число из поля</h2>
        <div className="lesson__example">
          <Quantity />
        </div>
        <p className="lesson__text">
          «Проблему» ловит tsc, поэтому здесь только «Решение». Поменяйте
          количество: 2000 ₽ за штуку.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. defaultValue + ref</h2>
        <div className="lesson__example">
          <CityFormBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема»: value не даёт печатать. Снизу — «Решение»:
          поменяйте город и нажмите «Отправить».
        </p>
        <div className="lesson__example">
          <CityForm />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">8. Что выбрать</h2>
        <div className="lesson__example">
          <ReviewBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой напишите отзыв.
        </p>
        <div className="lesson__example">
          <Review />
        </div>
      </section>
    </article>
  );
}
