/*
  Блок 1.11 · Тема 2: базовая клиентская валидация — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда на странице у него ✓ И npm run typecheck и npm run lint не
  показывают в этом задании ни ошибок, ни предупреждений (пока задание не
  решено, предупреждение о неиспользуемом setX — это нормально). any не
  использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.11_forms_validation: npm run dev →
                  в списке слева «04_validation_basics.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 03_validation_basics.demo.tsx, з.9 — ещё Блоком
  1.9, 05, п. 5 и п. 8, з.10 — ещё Блоком 1.10, 01, п. 5.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 6; з.7 ← п. 7; з.8 ← п. 1–3 и п. 6;
  з.9 ← п. 6, п. 7 и Блок 1.9, 05, п. 5 и п. 8; з.10 ← п. 5 и Блок 1.10, 01,
  п. 5.
  Ярусы: задания 1–8 — база; 9 — (сложнее), необязательное;
  10 — (ревью-вопрос).

  Проверки — из check.tsx, как в task 02: компонент в StrictMode, действия,
  сравнение разметки после них. Новое: как и браузер, проверка не
  отправляет форму без noValidate, если не прошли required или
  type="email"; действие «уход с поля» вызывает onBlur. Новые атрибуты в
  готовой разметке дописывайте после уже имеющихся — так порядок атрибутов
  совпадёт с проверкой.
*/
import { useState } from 'react';
import type { SubmitEvent } from 'react';
import './01_controlled_forms.demo.css';
import './03_validation_basics.demo.css';
import { checkActions } from './check';

// ============================================================
// ЗАДАНИЕ 1 (HTML-проверка, п. 1): Форма «Сообщить о поступлении»
// отправляет и пустую почту, и текст без @ — в строке появляется то, что
// ушло. Пусть такую почту не пропускает браузер: строка остаётся «нет».
// Правильная почта по-прежнему уходит.
// ============================================================
function StockAlert() {
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(email);
    setEmail('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Почта
          {/* YOUR CODE HERE — атрибуты проверки браузера */}
          <input
            className="shop-field__input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="shop-button" type="submit">
          Сообщить
        </button>
      </form>
      <p>Сообщим на: {saved}</p>
    </>
  );
}
const task1a = checkActions(
  'Задание 1 (а) — пустая почта',
  <StockAlert />,
  [{ click: 'Сообщить' }],
  '<form class="shop-form"><label class="shop-field">Почта<input class="shop-field__input" required="" type="email" value=""></label><button class="shop-button" type="submit">Сообщить</button></form><p>Сообщим на: нет</p>',
);
const task1b = checkActions(
  'Задание 1 (б) — почта без @',
  <StockAlert />,
  [{ type: 'anna', into: 'Почта' }, { click: 'Сообщить' }],
  '<form class="shop-form"><label class="shop-field">Почта<input class="shop-field__input" required="" type="email" value="anna"></label><button class="shop-button" type="submit">Сообщить</button></form><p>Сообщим на: нет</p>',
);
const task1c = checkActions(
  'Задание 1 (в) — правильная почта',
  <StockAlert />,
  [{ type: 'anna@mail.ru', into: 'Почта' }, { click: 'Сообщить' }],
  '<form class="shop-form"><label class="shop-field">Почта<input class="shop-field__input" required="" type="email" value=""></label><button class="shop-button" type="submit">Сообщить</button></form><p>Сообщим на: anna@mail.ru</p>',
);

// ============================================================
// ЗАДАНИЕ 2 (своё правило, п. 2): Город из одних пробелов сохраняется —
// required его пропускает. Добавьте свою проверку: такой город не
// сохраняется, под полем — «Введите город». После верного города ошибки
// нет, поле пустое.
// Разметка результата: ошибка — <p class="shop-error"> в форме, сразу
// после <label>.
// ============================================================
function DeliveryCity() {
  const [city, setCity] = useState('');
  const [saved, setSaved] = useState('нет');
  // YOUR CODE HERE — state ошибки, проверка до сохранения, абзац с ошибкой
  const [error, setError] = useState('');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (city.trim() === '') {
      setError('Введите город');
      return;
    }
    setSaved(city);
    setCity('');
    setError('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Город
          <input
            className="shop-field__input"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
        {error !== '' && <p className="shop-error">{error}</p>}
        <button className="shop-button" type="submit">
          Сохранить
        </button>
      </form>
      <p>Доставка в: {saved}</p>
    </>
  );
}
const task2a = checkActions(
  'Задание 2 (а) — пробелы',
  <DeliveryCity />,
  [{ type: '   ', into: 'Город' }, { click: 'Сохранить' }],
  '<form class="shop-form"><label class="shop-field">Город<input class="shop-field__input" required="" type="text" value="   "></label><p class="shop-error">Введите город</p><button class="shop-button" type="submit">Сохранить</button></form><p>Доставка в: нет</p>',
);
const task2b = checkActions(
  'Задание 2 (б) — пробелы, потом город',
  <DeliveryCity />,
  [
    { type: '   ', into: 'Город' },
    { click: 'Сохранить' },
    { type: 'Казань', into: 'Город' },
    { click: 'Сохранить' },
  ],
  '<form class="shop-form"><label class="shop-field">Город<input class="shop-field__input" required="" type="text" value=""></label><button class="shop-button" type="submit">Сохранить</button></form><p>Доставка в: Казань</p>',
);

// ============================================================
// ЗАДАНИЕ 3 (noValidate, п. 3): Пробелы в промокоде дают наше сообщение,
// а пустое поле — подсказку браузера. Сделайте так, чтобы и пустое поле
// показывало «Введите промокод». required не убирайте.
// ============================================================
function PromoCode() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [applied, setApplied] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (code.trim() === '') {
      setError('Введите промокод');
      return;
    }
    setError('');
    setApplied(code);
    setCode('');
  }
  return (
    <>
      {/* YOUR CODE HERE — один атрибут формы */}
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Промокод
          <input
            className="shop-field__input"
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        {error !== '' && <p className="shop-error">{error}</p>}
        <button className="shop-button" type="submit">
          Применить
        </button>
      </form>
      <p>Применён: {applied}</p>
    </>
  );
}
const task3 = checkActions(
  'Задание 3',
  <PromoCode />,
  [{ click: 'Применить' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Промокод<input class="shop-field__input" required="" type="text" value=""></label><p class="shop-error">Введите промокод</p><button class="shop-button" type="submit">Применить</button></form><p>Применён: нет</p>',
);

// ============================================================
// ЗАДАНИЕ 4 (aria, п. 4): Ошибку видно, но скринридер на поле её не
// прочтёт. Свяжите ошибку с полем: у абзаца — id="recipient-error", у
// поля — aria-invalid и aria-describedby, в этом порядке, после имеющихся
// атрибутов. Пока ошибки нет, aria-describedby у поля нет.
// ============================================================
function Recipient() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim() === '') {
      setError('Введите получателя');
      return;
    }
    setError('');
    setSaved(name);
    setName('');
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Получатель
          {/* YOUR CODE HERE — aria-атрибуты поля и id у абзаца */}
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={error !== ''}
            aria-describedby={error !== '' ? 'recipient-error' : undefined}
          />
        </label>
        {error !== '' && (
          <p className="shop-error" id="recipient-error">
            {error}
          </p>
        )}
        <button className="shop-button" type="submit">
          Сохранить
        </button>
      </form>
      <p>Получатель: {saved}</p>
    </>
  );
}
const task4a = checkActions(
  'Задание 4 (а) — ошибка',
  <Recipient />,
  [{ click: 'Сохранить' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Получатель<input class="shop-field__input" required="" aria-invalid="true" type="text" value="" aria-describedby="recipient-error"></label><p class="shop-error" id="recipient-error">Введите получателя</p><button class="shop-button" type="submit">Сохранить</button></form><p>Получатель: нет</p>',
);
const task4b = checkActions(
  'Задание 4 (б) — ошибку исправили',
  <Recipient />,
  [
    { click: 'Сохранить' },
    { type: 'Анна', into: 'Получатель' },
    { click: 'Сохранить' },
  ],
  '<form class="shop-form" novalidate=""><label class="shop-field">Получатель<input class="shop-field__input" required="" aria-invalid="false" type="text" value=""></label><button class="shop-button" type="submit">Сохранить</button></form><p>Получатель: Анна</p>',
);

// ============================================================
// ЗАДАНИЕ 5 (ошибку вычислять, п. 5): После «Заказать» с пустым полем
// начните вводить город — «Введите город» висит до следующего нажатия.
// Пусть ошибка пропадает с первой буквы: вычисляйте её из city, а в state
// храните только, была ли попытка отправки (submitted). После заказа поле
// пустое, ошибки нет.
// ============================================================
function CityOrder() {
  const [city, setCity] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ordered, setOrdered] = useState('нет');
  // YOUR CODE HERE — ошибка из city и флаг submitted вместо error в state
  const error = city.trim() === '' ? 'Введите город' : '';
  const showError = submitted && error !== '';
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (error !== '') return;
    setOrdered(city);
    setCity('');
    setSubmitted(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Город
          <input
            className="shop-field__input"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
        {showError && <p className="shop-error">{error}</p>}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ в: {ordered}</p>
    </>
  );
}
const task5a = checkActions(
  'Задание 5 (а) — ввели букву после ошибки',
  <CityOrder />,
  [{ click: 'Заказать' }, { type: 'К', into: 'Город' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Город<input class="shop-field__input" required="" type="text" value="К"></label><button class="shop-button" type="submit">Заказать</button></form><p>Заказ в: нет</p>',
);
const task5b = checkActions(
  'Задание 5 (б) — заказ после ошибки',
  <CityOrder />,
  [
    { click: 'Заказать' },
    { type: 'Казань', into: 'Город' },
    { click: 'Заказать' },
  ],
  '<form class="shop-form" novalidate=""><label class="shop-field">Город<input class="shop-field__input" required="" type="text" value=""></label><button class="shop-button" type="submit">Заказать</button></form><p>Заказ в: Казань</p>',
);

// ============================================================
// ЗАДАНИЕ 6 (onBlur, п. 6): Ошибка появляется только после кнопки. Пусть
// она появляется и когда покупатель ушёл с пустого поля, не нажимая
// кнопку. Флаг — touched, как в п. 6. После заявки поле пустое, ошибки
// нет.
// ============================================================
function CallbackForm() {
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState('нет');
  const error = phone.trim() === '' ? 'Введите телефон' : '';
  const showError = submitted && error !== '';
  // YOUR CODE HERE — флаг touched и обработчик ухода с поля
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (error !== '') return;
    setSaved(phone);
    setPhone('');
    setSubmitted(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Телефон
          <input
            className="shop-field__input"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setSubmitted(true)}
          />
        </label>
        {showError && <p className="shop-error">{error}</p>}
        <button className="shop-button" type="submit">
          Перезвоните мне
        </button>
      </form>
      <p>Перезвоним: {saved}</p>
    </>
  );
}
const task6a = checkActions(
  'Задание 6 (а) — ушли с пустого поля',
  <CallbackForm />,
  [{ blur: 'Телефон' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Телефон<input class="shop-field__input" required="" type="tel" value=""></label><p class="shop-error">Введите телефон</p><button class="shop-button" type="submit">Перезвоните мне</button></form><p>Перезвоним: нет</p>',
);
const task6b = checkActions(
  'Задание 6 (б) — кнопка, не заходя в поле',
  <CallbackForm />,
  [{ click: 'Перезвоните мне' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Телефон<input class="shop-field__input" required="" type="tel" value=""></label><p class="shop-error">Введите телефон</p><button class="shop-button" type="submit">Перезвоните мне</button></form><p>Перезвоним: нет</p>',
);
const task6c = checkActions(
  'Задание 6 (в) — ушли, ввели, отправили',
  <CallbackForm />,
  [
    { blur: 'Телефон' },
    { type: '+7 900 000-00-00', into: 'Телефон' },
    { click: 'Перезвоните мне' },
  ],
  '<form class="shop-form" novalidate=""><label class="shop-field">Телефон<input class="shop-field__input" required="" type="tel" value=""></label><button class="shop-button" type="submit">Перезвоните мне</button></form><p>Перезвоним: +7 900 000-00-00</p>',
);

// ============================================================
// ЗАДАНИЕ 7 (одна функция проверки, п. 7): Подарок с количеством 0 уходит.
// Допишите в validateGift правило: количество меньше 1 — «Минимум 1 шт.».
// И пусть handleSubmit не перечисляет поля: подарок уходит, только когда
// объект ошибок пустой.
// ============================================================
type GiftOrder = { name: string; quantity: number };
type GiftErrors = { name?: string; quantity?: string };
const emptyGift: GiftOrder = { name: '', quantity: 1 };

function validateGift(order: GiftOrder): GiftErrors {
  const errors: GiftErrors = {};
  if (order.name.trim() === '') errors.name = 'Введите получателя';
  // YOUR CODE HERE — правило для количества
  if (order.quantity < 1) errors.quantity = 'Минимум 1 шт.';
  return errors;
}

function GiftForm() {
  const [order, setOrder] = useState<GiftOrder>(emptyGift);
  const [submitted, setSubmitted] = useState(false);
  const [ordered, setOrdered] = useState('нет');
  const errors = validateGift(order);
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    // YOUR CODE HERE — проверка, пустой ли объект ошибок
    if (Object.keys(errors).length > 0) return;
    if (errors.name !== undefined) return;
    setOrdered(`${order.name}, ${order.quantity} шт.`);
    setOrder(emptyGift);
    setSubmitted(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Получатель
          <input
            className="shop-field__input"
            type="text"
            value={order.name}
            onChange={(e) => setOrder({ ...order, name: e.target.value })}
          />
        </label>
        {submitted && errors.name !== undefined && (
          <p className="shop-error">{errors.name}</p>
        )}
        <label className="shop-field">
          Количество
          <input
            className="shop-field__input"
            type="number"
            value={order.quantity}
            onChange={(e) =>
              setOrder({ ...order, quantity: Number(e.target.value) })
            }
          />
        </label>
        {submitted && errors.quantity !== undefined && (
          <p className="shop-error">{errors.quantity}</p>
        )}
        <button className="shop-button" type="submit">
          Подарить
        </button>
      </form>
      <p>Подарок: {ordered}</p>
    </>
  );
}
const task7a = checkActions(
  'Задание 7 (а) — количество 0',
  <GiftForm />,
  [
    { type: 'Анна', into: 'Получатель' },
    { type: '0', into: 'Количество' },
    { click: 'Подарить' },
  ],
  '<form class="shop-form" novalidate=""><label class="shop-field">Получатель<input class="shop-field__input" type="text" value="Анна"></label><label class="shop-field">Количество<input class="shop-field__input" type="number" value="0"></label><p class="shop-error">Минимум 1 шт.</p><button class="shop-button" type="submit">Подарить</button></form><p>Подарок: нет</p>',
);
const task7b = checkActions(
  'Задание 7 (б) — верный подарок',
  <GiftForm />,
  [
    { type: 'Анна', into: 'Получатель' },
    { type: '2', into: 'Количество' },
    { click: 'Подарить' },
  ],
  '<form class="shop-form" novalidate=""><label class="shop-field">Получатель<input class="shop-field__input" type="text" value=""></label><label class="shop-field">Количество<input class="shop-field__input" type="number" value="1"></label><button class="shop-button" type="submit">Подарить</button></form><p>Подарок: Анна, 2 шт.</p>',
);

// ============================================================
// ЗАДАНИЕ 8 (что выбрать, п. 1–3 и п. 6): Что из demo использовать в
// каждом случае? Ответ — атрибут или приём, одной строкой.
//   а) почта обязательна, подсказка браузера устраивает;
//   б) имя не может состоять из одних пробелов;
//   в) у всех полей — свои красные сообщения, подсказок браузера быть не
//      должно;
//   г) ошибка не должна загораться, пока покупатель впервые печатает в
//      поле.
// ============================================================
/*
  YOUR ANSWER HERE (а, б, в, г):
  а) required + type="email" (нативная валидация, без novalidate)
  б) pattern="\S.*" (или trim в JS на submit/input)
  в) form novalidate + свои <p class="shop-error"> и aria-describedby
  г) пустой aria-invalid до первого input/blur (валидация по событию, не при рендере)
*/

// ============================================================
// ЗАДАНИЕ 9 (сложнее; п. 6, п. 7 и Блок 1.9, 05, п. 5 и п. 8): Уйдите с поля
// «Имя» — загорятся ошибки обоих полей, хотя почту ещё не трогали: флаг
// touched один на форму. Сделайте его объектом: ошибка поля — после ухода
// с этого поля или после отправки. Подсказка: тип — как у ошибок в п. 7,
//   type Touched = { name?: boolean; email?: boolean };
// state — useState<Touched>({}) (тип из {} не вывести, Блок 1.9, 05,
// п. 8), обновление — копией с новым полем.
// ============================================================
type Contact = { name: string; email: string };
type ContactErrors = { name?: string; email?: string };
type Touched = { name?: boolean; email?: boolean };
const emptyContact: Contact = { name: '', email: '' };

function validateContact(contact: Contact): ContactErrors {
  const errors: ContactErrors = {};
  if (contact.name.trim() === '') errors.name = 'Введите имя';
  if (!contact.email.includes('@')) errors.email = 'Почта — с символом @';
  return errors;
}

function ContactForm() {
  const [contact, setContact] = useState<Contact>(emptyContact);
  // YOUR CODE HERE — touched для каждого поля
  const [touched, setTouched] = useState<Touched>({});
  const [sent, setSent] = useState('нет');
  const errors = validateContact(contact);
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ name: true, email: true });
    if (Object.keys(errors).length > 0) return;
    setSent(`${contact.name}, ${contact.email}`);
    setContact(emptyContact);
    setTouched({});
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            value={contact.name}
            onChange={(e) => setContact({ ...contact, name: e.target.value })}
            onBlur={() => setTouched({ ...touched, name: true })}
          />
        </label>
        {touched.name && errors.name !== undefined && (
          <p className="shop-error">{errors.name}</p>
        )}
        <label className="shop-field">
          Почта
          <input
            className="shop-field__input"
            type="email"
            value={contact.email}
            onChange={(e) => setContact({ ...contact, email: e.target.value })}
            onBlur={() => setTouched({ ...touched, email: true })}
          />
        </label>
        {touched.email && errors.email !== undefined && (
          <p className="shop-error">{errors.email}</p>
        )}
        <button className="shop-button" type="submit">
          Отправить
        </button>
      </form>
      <p>Отправлено: {sent}</p>
    </>
  );
}
const task9a = checkActions(
  'Задание 9 (а) — ушли с «Имени»',
  <ContactForm />,
  [{ blur: 'Имя' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" type="text" value=""></label><p class="shop-error">Введите имя</p><label class="shop-field">Почта<input class="shop-field__input" type="email" value=""></label><button class="shop-button" type="submit">Отправить</button></form><p>Отправлено: нет</p>',
);
const task9b = checkActions(
  'Задание 9 (б) — отправка',
  <ContactForm />,
  [{ blur: 'Имя' }, { click: 'Отправить' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" type="text" value=""></label><p class="shop-error">Введите имя</p><label class="shop-field">Почта<input class="shop-field__input" type="email" value=""></label><p class="shop-error">Почта — с символом @</p><button class="shop-button" type="submit">Отправить</button></form><p>Отправлено: нет</p>',
);

// ============================================================
// ЗАДАНИЕ 10 (ревью-вопрос, без кода): В PR такая ошибка поля:
//   const [error, setError] = useState('');
//   useEffect(() => {
//     setError(city.trim() === '' ? 'Введите город' : '');
//   }, [city]);
// Автор пишет: «Теперь ошибка пропадает при вводе, всё работает». Одной-
// двумя фразами: что вы ответите и что попросите поменять?
// ============================================================
/*
  YOUR ANSWER HERE (что ответить и что поменять):

  Ошибка при вводе пропадает — тут всё верно, спор не про поведение, а про подход: error — производное от city, и хранить его в state не нужно. useEffect + setError гоняет лишнюю отрисовку на каждую букву (две вместо одной) и вдобавок на монтировании сразу ставит «Введите город» — ошибка видна до ухода с поля. Уберите useEffect/setError: считайте const error = city.trim() === '' ? 'Введите город' : '' прямо в рендере, а показ привяжите к touched.city (или к флагу отправки).
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function ValidationBasicsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">04 · Базовая валидация — задания</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под заданием видно, чем он отличается. Задания
        8 и 10 — письменные, в файле.
      </p>
      {task1a}
      {task1b}
      {task1c}
      {task2a}
      {task2b}
      {task3}
      {task4a}
      {task4b}
      {task5a}
      {task5b}
      {task6a}
      {task6b}
      {task6c}
      {task7a}
      {task7b}
      {task9a}
      {task9b}
    </article>
  );
}
