/*
  Блок 1.11 · Тема 1: управляемые и неуправляемые поля — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений (пока задание не
  решено, предупреждение о неиспользуемом setX — это нормально). any не
  использовать. Импорт useRef допишите сами, когда понадобится.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.11_forms_validation: npm run dev →
                  в списке слева «02_controlled_forms.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 01_controlled_forms.demo.tsx, з.9 — ещё Блоком
  1.9, 05, п. 5.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 1 и п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 6; з.7 ← п. 7; з.8 ← п. 8; з.9 ← п. 1,
  п. 3, п. 4, п. 5 и Блок 1.9, 05, п. 5; з.10 ← п. 1 и п. 7 (Разбор).
  Ярусы: задания 1–8 — база; 9 — (сложнее), необязательное;
  10 — (ревью-вопрос).

  Проверки — из check.tsx: checkActions рисует компонент в StrictMode,
  выполняет действия и сравнивает разметку после них, как в Блоке 1.10. При
  ✗ под заданием видно, чем строка отличается. Новые атрибуты в готовой
  разметке дописывайте после уже имеющихся — так порядок атрибутов совпадёт
  с проверкой.
*/
import { useRef, useState } from 'react';
import type { SubmitEvent } from 'react';
import './01_controlled_forms.demo.css';
import { checkActions } from './check';

// ============================================================
// ЗАДАНИЕ 1 (value + onChange, п. 1): В поле поиска ввели текст и нажали
// «Сбросить»: строка «Ищем:» пустая, а в поле текст остался. Сделайте так,
// чтобы кнопка очищала и поле.
// ============================================================
function SearchBox() {
  const [query, setQuery] = useState('');
  return (
    <>
      <label className="shop-field">
        Поиск
        {/* YOUR CODE HERE — поле показывает state */}
        <input
          className="shop-field__input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <p className="shop-row">
        Ищем: {query}
        <button
          className="shop-button"
          type="button"
          onClick={() => setQuery('')}
        >
          Сбросить
        </button>
      </p>
    </>
  );
}
const task1 = checkActions(
  'Задание 1',
  <SearchBox />,
  [{ type: 'чайник', into: 'Поиск' }, { click: 'Сбросить' }],
  '<label class="shop-field">Поиск<input class="shop-field__input" type="search" value=""></label><p class="shop-row">Ищем: <button class="shop-button" type="button">Сбросить</button></p>',
);

// ============================================================
// ЗАДАНИЕ 2 (value без onChange, п. 2): В форме два поля, и в консоли
// предупреждения о них. «Получатель» покупатель заполняет сам — сейчас
// в нём нельзя печатать. «Артикул» только показывает номер товара, менять
// его не нужно. Исправьте оба поля.
// ============================================================
function Recipient() {
  const [recipient, setRecipient] = useState('');
  return (
    <>
      <label className="shop-field">
        Получатель
        {/* YOUR CODE HERE — поле, в котором можно печатать */}
        <input
          className="shop-field__input"
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
        />
      </label>
      <label className="shop-field">
        Артикул
        {/* YOUR CODE HERE — поле только для показа */}
        <input
          className="shop-field__input"
          type="text"
          value="T-100"
          readOnly
        />
      </label>
      <p>Заказ на: {recipient}</p>
    </>
  );
}
const task2 = checkActions(
  'Задание 2',
  <Recipient />,
  [{ type: 'Анна', into: 'Получатель' }],
  '<label class="shop-field">Получатель<input class="shop-field__input" type="text" value="Анна"></label><label class="shop-field">Артикул<input class="shop-field__input" readonly="" type="text" value="T-100"></label><p>Заказ на: Анна</p>',
);

// ============================================================
// ЗАДАНИЕ 3 (отправка, п. 3): Адрес сохраняется только кликом по кнопке,
// Enter в поле не работает. Сделайте форму: и Enter, и кнопка сохраняют
// адрес, страница не перезагружается, после сохранения поле пустое.
// Разметка результата:
//   <form class="shop-form"> — поле и кнопка внутри, строка «Сохранён» — за
//   формой; кнопка <button class="shop-button" type="submit">.
// ============================================================
function AddressForm() {
  const [address, setAddress] = useState('');
  const [saved, setSaved] = useState('нет');
  // YOUR CODE HERE — форма и обработчик отправки
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(address);
    setAddress('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Адрес
          <input
            className="shop-field__input"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <button
          className="shop-button"
          type="submit"
          onClick={() => setSaved(address)}
        >
          Сохранить
        </button>
      </form>
      <p>Сохранён: {saved}</p>
    </>
  );
}
const task3a = checkActions(
  'Задание 3 (а) — Enter',
  <AddressForm />,
  [{ type: 'ул. Мира, 1', into: 'Адрес' }, { enter: 'Адрес' }],
  '<form class="shop-form"><label class="shop-field">Адрес<input class="shop-field__input" type="text" value=""></label><button class="shop-button" type="submit">Сохранить</button></form><p>Сохранён: ул. Мира, 1</p>',
);
const task3b = checkActions(
  'Задание 3 (б) — кнопка',
  <AddressForm />,
  [{ type: 'ул. Мира, 1', into: 'Адрес' }, { click: 'Сохранить' }],
  '<form class="shop-form"><label class="shop-field">Адрес<input class="shop-field__input" type="text" value=""></label><button class="shop-button" type="submit">Сохранить</button></form><p>Сохранён: ул. Мира, 1</p>',
);

// ============================================================
// ЗАДАНИЕ 4 (флажок, п. 4): Строка должна показывать «Фильтр: да» или
// «Фильтр: нет», а кнопка «Сбросить» — снимать флажок. Сейчас в строке «on»,
// и кнопка флажок не снимает. Исправьте state, флажок, строку и кнопку.
// ============================================================
function StockFilter() {
  // YOUR CODE HERE — состояние флажка
  const [inStock, setInStock] = useState(false);
  return (
    <>
      <label className="shop-check">
        <input
          type="checkbox"
          onChange={(e) => setInStock(e.target.checked)}
          checked={inStock}
        />
        Только в наличии
      </label>
      <p className="shop-row">
        Фильтр: {inStock ? 'да' : 'нет'}
        <button
          className="shop-button"
          type="button"
          onClick={() => setInStock(false)}
        >
          Сбросить
        </button>
      </p>
    </>
  );
}
const task4a = checkActions(
  'Задание 4 (а) — поставить',
  <StockFilter />,
  [{ toggle: 'Только в наличии' }],
  '<label class="shop-check"><input type="checkbox" checked="">Только в наличии</label><p class="shop-row">Фильтр: да<button class="shop-button" type="button">Сбросить</button></p>',
);
const task4b = checkActions(
  'Задание 4 (б) — сбросить кнопкой',
  <StockFilter />,
  [{ toggle: 'Только в наличии' }, { click: 'Сбросить' }],
  '<label class="shop-check"><input type="checkbox">Только в наличии</label><p class="shop-row">Фильтр: нет<button class="shop-button" type="button">Сбросить</button></p>',
);

// ============================================================
// ЗАДАНИЕ 5 (select и textarea, п. 5): Оценка и отзыв записаны, как в HTML:
// в консоли предупреждения, а значений в state нет. Сделайте оба поля
// управляемыми. Начальные значения те же: оценка 5, отзыв «Всё отлично». В
// строке под полями — значения через двоеточие, например: 3: Греет слабо
// ============================================================
function ReviewForm() {
  // YOUR CODE HERE — state, value и onChange обоих полей, строка под ними
  const [grade, setGrade] = useState('5');
  const [comment, setComment] = useState('Всё отлично');

  return (
    <>
      <label className="shop-field">
        Оценка
        <select
          className="shop-field__input"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        >
          <option value="3">Средне</option>
          <option value="5">Отлично</option>
        </select>
      </label>
      <label className="shop-field">
        Отзыв
        <textarea
          className="shop-field__input"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>
      <p>
        {grade}: {comment}
      </p>
    </>
  );
}
const task5 = checkActions(
  'Задание 5',
  <ReviewForm />,
  [
    { choose: '3', into: 'Оценка' },
    { type: 'Греет слабо', into: 'Отзыв' },
  ],
  '<label class="shop-field">Оценка<select class="shop-field__input"><option value="3" selected="">Средне</option><option value="5">Отлично</option></select></label><label class="shop-field">Отзыв<textarea class="shop-field__input">Греет слабо</textarea></label><p>3: Греет слабо</p>',
);

// ============================================================
// ЗАДАНИЕ 6 (число из поля, п. 6): К заказу прибавляется 1 штука в подарок.
// Введите 2 — будет «С подарком: 21 шт.», а должно быть 3. Сделайте
// количество в state числом.
// ============================================================
function GiftQuantity() {
  // YOUR CODE HERE — в state число, а не строка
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
      <p>С подарком: {quantity + 1} шт.</p>
    </>
  );
}
const task6 = checkActions(
  'Задание 6',
  <GiftQuantity />,
  [{ type: '2', into: 'Количество' }],
  '<label class="shop-field">Количество<input class="shop-field__input" type="number" value="2"></label><p>С подарком: 3 шт.</p>',
);

// ============================================================
// ЗАДАНИЕ 7 (неуправляемое поле, п. 7): Индекс нужен только при отправке,
// поэтому state для текста поля не заводите. В поле сначала 420000, и его
// можно менять. При отправке строка показывает текст поля.
// ============================================================
function ZipForm() {
  const [sent, setSent] = useState('нет');
  // YOUR CODE HERE — ref на поле; при отправке прочитать его текст
  const sentRef = useRef<HTMLInputElement>(null);
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(sentRef.current?.value ?? '');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Индекс
          <input
            className="shop-field__input"
            type="text"
            ref={sentRef}
            defaultValue={420000}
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
const task7 = checkActions(
  'Задание 7',
  <ZipForm />,
  [{ type: '101000', into: 'Индекс' }, { click: 'Отправить' }],
  '<form class="shop-form"><label class="shop-field">Индекс<input class="shop-field__input" type="text" value="420000"></label><button class="shop-button" type="submit">Отправить</button></form><p>Отправлено: 101000</p>',
);

// ============================================================
// ЗАДАНИЕ 8 (что выбрать, п. 8): Для каждого поля — управляемое или
// неуправляемое подошло бы проще? Одно слово на строку.
//   а) поиск: каталог фильтруется при каждом введённом символе;
//   б) форма обратной связи: текст нужен один раз, при отправке, и
//      больше на странице от него ничего не зависит;
//   в) комментарий к заказу со счётчиком «Осталось символов»;
//   г) поле с кнопкой «Очистить» рядом.
// ============================================================
/*
  YOUR ANSWER HERE (а, б, в, г):
  а) управляемое

  б) неуправляемое

  в) управляемое

  г) управляемое

*/

// ============================================================
// ЗАДАНИЕ 9 (сложнее; вся форма — п. 1, п. 3, п. 4, п. 5 и Блок 1.9, 05,
// п. 5): Три поля заказа живут в одном объекте state — order. Сделайте их
// управляемыми, а форму — отправляемой. После отправки строка показывает
// заказ, например: «Заказ: Анна, courier, упаковка: да», — а поля
// возвращаются к emptyOrder.
// ============================================================
type Order = { name: string; delivery: string; gift: boolean };
const emptyOrder: Order = { name: '', delivery: 'pickup', gift: false };

function OrderForm() {
  // value / checked и onChange у полей, отправка
  const [order, setOrder] = useState<Order>(emptyOrder);
  const [placed, setPlaced] = useState<Order | null>(null);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPlaced(order);
    setOrder({ ...emptyOrder });
  }

  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            value={order.name}
            onChange={(e) => setOrder({ ...order, name: e.target.value })}
          />
        </label>
        <label className="shop-field">
          Доставка
          <select
            className="shop-field__input"
            value={order.delivery}
            onChange={(e) => setOrder({ ...order, delivery: e.target.value })}
          >
            <option value="pickup">Самовывоз</option>
            <option value="courier">Курьер</option>
          </select>
        </label>
        <label className="shop-check">
          <input
            type="checkbox"
            onChange={(e) => setOrder({ ...order, gift: e.target.checked })}
            checked={order.gift}
          />
          Подарочная упаковка
        </label>
        <button className="shop-button" type="submit">
          Оформить
        </button>
      </form>
      {placed ? (
        <p>
          Заказ:{' '}
          {`${placed.name}, ${placed.delivery}, упаковка: ${placed.gift ? 'да' : 'нет'}`}
        </p>
      ) : (
        <p>Заказов нет</p>
      )}
    </>
  );
}
const task9 = checkActions(
  'Задание 9',
  <OrderForm />,
  [
    { type: 'Анна', into: 'Имя' },
    { choose: 'courier', into: 'Доставка' },
    { toggle: 'Подарочная упаковка' },
    { click: 'Оформить' },
  ],
  '<form class="shop-form"><label class="shop-field">Имя<input class="shop-field__input" type="text" value=""></label><label class="shop-field">Доставка<select class="shop-field__input"><option value="pickup" selected="">Самовывоз</option><option value="courier">Курьер</option></select></label><label class="shop-check"><input type="checkbox">Подарочная упаковка</label><button class="shop-button" type="submit">Оформить</button></form><p>Заказ: Анна, courier, упаковка: да</p>',
);

// ============================================================
// ЗАДАНИЕ 10 (ревью-вопрос, без кода): В PR такое поле:
//   const [comment, setComment] = useState('');
//   <textarea
//     defaultValue={comment}
//     onChange={(e) => setComment(e.target.value)}
//   />
//   <button type="button" onClick={() => setComment('')}>Очистить</button>
// Автор пишет: «Кнопка не очищает поле, наверное, баг в React». Одной-двумя
// фразами: что вы ответите и что попросите поменять?
// ============================================================
/*
  Ответ (что ответить и что поменять):

  Это не баг React: defaultValue задаёт только начальное значение uncontrolled-поля, и последующие изменения comment на поле не влияют — поэтому setComment('') текст не стирает. Нужно сделать поле контролируемым: заменить defaultValue={comment} на value={comment}.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function ControlledFormsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · Управляемые поля — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задания
        8 и 10 — письменные, в файле.
      </p>
      {task1}
      {task2}
      {task3a}
      {task3b}
      {task4a}
      {task4b}
      {task5}
      {task6}
      {task7}
      {task9}
    </article>
  );
}
