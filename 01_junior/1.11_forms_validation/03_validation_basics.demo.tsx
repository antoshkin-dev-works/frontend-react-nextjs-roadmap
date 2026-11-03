/*
  Блок 1.11 · Тема 2: базовая клиентская валидация — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.11_forms_validation: npm run dev → в
                  списке слева «03_validation_basics.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: код пункта здесь, результат на странице в рамке с тем же
  номером. Пункты 2–6 — одна форма заказа: каждый пункт исправляет то, что
  мешает в предыдущем, поэтому «Проблема» пунктов 3–6 — это «Решение»
  пункта перед ним, в его рамке на странице.
  Слово темы:
    валидация — проверка того, что ввёл пользователь, до отправки: пустое
    ли поле, похоже ли на почту. Клиентская — та, что в браузере.
*/
import { useState } from 'react';
import type { SubmitEvent } from 'react';
import './01_controlled_forms.demo.css';
import './03_validation_basics.demo.css';

// ------------------------------------------------------------
// 1. HTML-проверка: required и type="email"
// ------------------------------------------------------------
// Проблема: форма подписки отправляет и пустое поле, и текст без @.
function NewsletterBroken() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubscribed(email);
    setEmail('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Почта
          <input
            className="shop-field__input"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="shop-button" type="submit">
          Подписаться
        </button>
      </form>
      <p>Подписан: {subscribed}</p>
    </>
  );
}
// Нажмите «Подписаться» с пустым полем — «Подписан:» пусто, подписка ушла.
// С текстом «anna» — тоже ушла.
// Решение: те же атрибуты, что в HTML (Блок 1.1, 03): required и
// type="email".
function Newsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubscribed(email);
    setEmail('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Почта
          <input
            className="shop-field__input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="shop-button" type="submit">
          Подписаться
        </button>
      </form>
      <p>Подписан: {subscribed}</p>
    </>
  );
}
// Разбор:
//   required
//       — пустое поле форму не отправит;
//   type="email"
//       — текст должен быть похож на почту: «anna» не пройдёт,
//         «anna@mail.ru» — пройдёт;
//   onSubmit={handleSubmit}
//       — браузер вызывает его, только когда все поля прошли проверку:
//         пустой почты handleSubmit не увидит.
// Подсказку у поля рисует сам браузер: её текст и вид зависят от браузера
// и его языка.
// Атрибуты из двух слов в JSX — как className (Блок 1.9, 01, п. 3):
// minLength={2}, maxLength={20}.
// Запомнить: required и type="email" работают и в JSX; пока поля не прошли
// проверку браузера, onSubmit не вызывается.

// ------------------------------------------------------------
// 2. Своё правило: проверка в onSubmit
// ------------------------------------------------------------
// Проблема: required пропускает имя из одних пробелов — поле ведь не пустое.
function OrderNameBroken() {
  const [name, setName] = useState('');
  const [ordered, setOrdered] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setOrdered(name);
    setName('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Введите три пробела и нажмите «Заказать»: заказ ушёл, а имени нет.
// Правила «не одни пробелы» в HTML нет.
// Решение: проверить имя в handleSubmit до сохранения; текст ошибки — в
// state, абзац с ним — под полем.
function OrderName() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [ordered, setOrdered] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim() === '') {
      setError('Введите имя');
      return;
    }
    setError('');
    setOrdered(name);
    setName('');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {error !== '' && <p className="shop-error">{error}</p>}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Разбор:
//   name.trim()
//       — та же строка без пробелов в начале и в конце: '   '.trim() → '',
//         ' Анна '.trim() → 'Анна';
//   return
//       — ранний выход: ошибка записана, а заказ не сохраняется;
//   setError('')
//       — проверка прошла: убрать ошибку прошлой попытки;
//   error !== '' && <p …>
//       — абзац есть, только пока есть ошибка (Блок 1.9, 07, п. 3).
// Пустое поле по-прежнему ловит браузер (п. 1), до handleSubmit дело не
// доходит, — своё сообщение видно только на пробелах.
// Запомнить: правило, которого нет в HTML, проверяют в onSubmit — до
// сохранения, с ранним return.

// ------------------------------------------------------------
// 3. noValidate: все сообщения — свои
// ------------------------------------------------------------
// Проблема: в рамке п. 2 у ошибок два вида. Пустое поле — подсказка
// браузера, пробелы — наш красный текст. Подсказку браузера не перекрасить
// и не переписать.
// Решение: noValidate у формы — браузер при отправке поля не проверяет,
// handleSubmit вызывается всегда, и все проверки — наши.
function OrderNameOwn() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [ordered, setOrdered] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim() === '') {
      setError('Введите имя');
      return;
    }
    setError('');
    setOrdered(name);
    setName('');
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {error !== '' && <p className="shop-error">{error}</p>}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Разбор:
//   noValidate
//       — «не проверяй поля при отправке»: и пустое поле, и пробелы
//         доходят до handleSubmit, сообщение одно — «Введите имя»;
//   required
//       — остаётся: по нему скринридер объявит поле обязательным. Но
//         проверять теперь нам — и пустоту, и почту из type="email".
// Запомнить: свои сообщения об ошибках — noValidate у формы и проверка в
// onSubmit.

// ------------------------------------------------------------
// 4. Ошибка для скринридера: aria-invalid и aria-describedby
// ------------------------------------------------------------
// Проблема: в рамке п. 3 ошибку видно глазами, но с полем она не связана.
// Скринридер на поле прочтёт «Имя, обязательное, поле ввода» — про ошибку
// ни слова (Блок 1.1, 05, п. 3).
// Решение: у текста ошибки — id, у поля — aria-describedby с этим id и
// aria-invalid.
function OrderNameA11y() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [ordered, setOrdered] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim() === '') {
      setError('Введите имя');
      return;
    }
    setError('');
    setOrdered(name);
    setName('');
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={error !== ''}
            aria-describedby={error !== '' ? 'p4-name-error' : undefined}
          />
        </label>
        {error !== '' && (
          <p className="shop-error" id="p4-name-error">
            {error}
          </p>
        )}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Разбор:
//   aria-invalid={error !== ''}
//       — true: «поле заполнено неверно», скринридер так и скажет; по нему
//         же CSS красит рамку (03_validation_basics.demo.css);
//   aria-describedby={… 'p4-name-error' …}
//       — после названия поля скринридер прочтёт текст элемента с этим
//         id: «Введите имя»;
//   undefined
//       — ошибки нет — нет и атрибута: со значением undefined React его не
//         пишет.
// id должен быть единственным на странице, поэтому у каждого пункта свой:
// p4-…, p5-…, p6-…
// Посмотреть: DevTools → Elements → выделить поле → вкладка Accessibility:
// после «Заказать» с пустым полем там Description: «Введите имя» и
// Invalid user entry: true.
// Для любопытных: уникальный id для каждого экземпляра компонента даёт хук
// useId.
// Запомнить: ошибка поля — aria-invalid и aria-describedby с id текста
// ошибки.

// ------------------------------------------------------------
// 5. Ошибку вычислять, а не хранить
// ------------------------------------------------------------
// Проблема: в рамке п. 4 нажмите «Заказать» с пустым полем и начните
// вводить имя — «Введите имя» висит до следующего нажатия. error в state —
// копия вывода из name: name поменялся, а копия нет (Блок 1.9, 09, п. 3).
// Решение: ошибку вычислять из name при рендере. В state — только то, что
// из name не вычислить: была ли попытка отправки.
function OrderNameLive() {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ordered, setOrdered] = useState('нет');
  const error = name.trim() === '' ? 'Введите имя' : '';
  const showError = submitted && error !== '';
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (error !== '') return;
    setOrdered(name);
    setName('');
    setSubmitted(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={showError}
            aria-describedby={showError ? 'p5-name-error' : undefined}
          />
        </label>
        {showError && (
          <p className="shop-error" id="p5-name-error">
            {error}
          </p>
        )}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Разбор:
//   const error = …
//       — ошибка считается из name при каждом рендере: ввели букву — новый
//         рендер, ошибки уже нет;
//   submitted
//       — была ли попытка отправки: до неё «Введите имя» над пустым полем
//         не показываем;
//   showError
//       — показать, если попытка была и ошибка есть;
//   setSubmitted(false)
//       — заказ ушёл, поле очищено. Без сброса пустое поле сразу покажет
//         «Введите имя».
// Запомнить: ошибку вычисляют из значения поля; в state — только «была ли
// попытка отправки».

// ------------------------------------------------------------
// 6. Когда показывать: после ухода с поля, onBlur
// ------------------------------------------------------------
// Проблема: в рамке п. 5 щёлкните в поле и уйдите из него (Tab) — форма
// молчит, пока не нажмёте «Заказать». А без submitted «Введите имя» горело
// бы ещё до первого символа.
// Решение: показывать ошибку, когда пользователь ушёл с поля. Флаг —
// touched, «поле трогали»: его ставит и уход с поля, и отправка.
function OrderNameTouched() {
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);
  const [ordered, setOrdered] = useState('нет');
  const error = name.trim() === '' ? 'Введите имя' : '';
  const showError = touched && error !== '';
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (error !== '') return;
    setOrdered(name);
    setName('');
    setTouched(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={showError}
            aria-describedby={showError ? 'p6-name-error' : undefined}
          />
        </label>
        {showError && (
          <p className="shop-error" id="p6-name-error">
            {error}
          </p>
        )}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Разбор:
//   onBlur={() => setTouched(true)}
//       — onBlur срабатывает, когда фокус уходит с поля: Tab или щелчок
//         мимо. Как onChange, только один раз — при уходе;
//   setTouched(true) в handleSubmit
//       — нажали «Заказать», не заходя в поле, — ошибку тоже показать;
//   touched && error !== ''
//       — тот же showError, что в п. 5, флаг другой.
// После заказа по Enter фокус остаётся в пустом поле: уйдёте из него —
// снова «Введите имя». Это то же правило: поле трогали, и оно пустое.
// Запомнить: ошибку показывают после ухода с поля (onBlur) или после
// попытки отправки — не с первого символа.

// ------------------------------------------------------------
// 7. Несколько полей: одна функция проверки
// ------------------------------------------------------------
type Order = { name: string; email: string };
const emptyOrder: Order = { name: '', email: '' };

// Проблема: у каждого поля своя ошибка, и каждую надо не забыть в
// handleSubmit. Здесь почту забыли:
function CheckoutBroken() {
  const [order, setOrder] = useState<Order>(emptyOrder);
  const [submitted, setSubmitted] = useState(false);
  const [ordered, setOrdered] = useState('нет');
  const nameError = order.name.trim() === '' ? 'Введите имя' : '';
  const emailError = order.email.includes('@') ? '' : 'Почта — с символом @';
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (nameError !== '') return;
    setOrdered(`${order.name}, ${order.email}`);
    setOrder(emptyOrder);
    setSubmitted(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            value={order.name}
            onChange={(e) => setOrder({ ...order, name: e.target.value })}
          />
        </label>
        {submitted && nameError !== '' && (
          <p className="shop-error">{nameError}</p>
        )}
        <label className="shop-field">
          Почта
          <input
            className="shop-field__input"
            type="email"
            value={order.email}
            onChange={(e) => setOrder({ ...order, email: e.target.value })}
          />
        </label>
        {submitted && emailError !== '' && (
          <p className="shop-error">{emailError}</p>
        )}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Введите имя, в почту — «anna» и нажмите «Заказать»: заказ ушёл с
// неверной почтой. Третье поле — ещё одна ошибка и ещё одно место, где её
// легко забыть. (aria-атрибуты здесь опущены, чтобы был виден сам пример.)
// Решение: все правила — в одной функции validateOrder. Она возвращает
// объект ошибок, а handleSubmit смотрит только, пустой ли он.
type OrderErrors = { name?: string; email?: string };

function validateOrder(order: Order): OrderErrors {
  const errors: OrderErrors = {};
  if (order.name.trim() === '') errors.name = 'Введите имя';
  if (!order.email.includes('@')) errors.email = 'Почта — с символом @';
  return errors;
}

function Checkout() {
  const [order, setOrder] = useState<Order>(emptyOrder);
  const [submitted, setSubmitted] = useState(false);
  const [ordered, setOrdered] = useState('нет');
  const errors = validateOrder(order);
  const showName = submitted && errors.name !== undefined;
  const showEmail = submitted && errors.email !== undefined;
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    setOrdered(`${order.name}, ${order.email}`);
    setOrder(emptyOrder);
    setSubmitted(false);
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            type="text"
            required
            value={order.name}
            onChange={(e) => setOrder({ ...order, name: e.target.value })}
            aria-invalid={showName}
            aria-describedby={showName ? 'p7-name-error' : undefined}
          />
        </label>
        {showName && (
          <p className="shop-error" id="p7-name-error">
            {errors.name}
          </p>
        )}
        <label className="shop-field">
          Почта
          <input
            className="shop-field__input"
            type="email"
            required
            value={order.email}
            onChange={(e) => setOrder({ ...order, email: e.target.value })}
            aria-invalid={showEmail}
            aria-describedby={showEmail ? 'p7-email-error' : undefined}
          />
        </label>
        {showEmail && (
          <p className="shop-error" id="p7-email-error">
            {errors.email}
          </p>
        )}
        <button className="shop-button" type="submit">
          Заказать
        </button>
      </form>
      <p>Заказ на: {ordered}</p>
    </>
  );
}
// Разбор:
//   type OrderErrors = { name?: string; email?: string }
//       — у каждого поля ошибка может быть, а может не быть: необязательные
//         поля объекта (Блок 1.8, 01, п. 4);
//   const errors: OrderErrors = {}
//       — начинаем с пустого объекта: ошибок нет;
//   if (…) errors.name = 'Введите имя'
//       — правило не выполнено — записать ошибку поля;
//   order.email.includes('@')
//       — есть ли в строке «@», как includes у массива (Блок 1.4, 01);
//   Object.keys(errors).length > 0
//       — в объекте есть хоть одна ошибка (Object.keys — Блок 1.4, 03).
//         Новое поле — новое правило только в validateOrder, handleSubmit
//         не меняется;
//   errors.name !== undefined
//       — ошибка имени есть.
// Для любопытных: touched для нескольких полей — тоже объект, как errors.
// Проверка в браузере — для удобства пользователя, обойти её можно, поэтому
// сервер проверяет данные заново (Блок 1.15). Схемы проверки (Zod) и React
// Hook Form — Блок 2.10.
// Запомнить: правила всех полей — в одной функции проверки; форма валидна,
// когда объект ошибок пустой.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function ValidationBasicsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">03 · Базовая клиентская валидация</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 03_validation_basics.demo.tsx, здесь — живые
        примеры: заполняйте поля и сверяйте с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. required и type="email"</h2>
        <div className="lesson__example">
          <NewsletterBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой нажмите «Подписаться»
          с пустым полем, затем с текстом «anna».
        </p>
        <div className="lesson__example">
          <Newsletter />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Своё правило в onSubmit</h2>
        <div className="lesson__example">
          <OrderNameBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой введите три пробела и
          нажмите «Заказать». Снизу попробуйте и пустое поле.
        </p>
        <div className="lesson__example">
          <OrderName />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. noValidate</h2>
        <p className="lesson__text">
          «Проблема» — «Решение» п. 2, в рамке выше. Здесь «Решение»: нажмите
          «Заказать» с пустым полем, затем с пробелами — сообщение одно.
        </p>
        <div className="lesson__example">
          <OrderNameOwn />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. aria-invalid и aria-describedby</h2>
        <p className="lesson__text">
          «Проблема» — «Решение» п. 3: ошибка с полем не связана. Здесь
          «Решение»: нажмите «Заказать» с пустым полем и посмотрите поле во
          вкладке Accessibility в DevTools.
        </p>
        <div className="lesson__example">
          <OrderNameA11y />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Ошибку вычислять</h2>
        <p className="lesson__text">
          «Проблема» — в рамке п. 4: после ошибки начните вводить имя. Здесь
          «Решение»: то же самое — ошибка пропадает с первой буквы.
        </p>
        <div className="lesson__example">
          <OrderNameLive />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">6. onBlur</h2>
        <p className="lesson__text">
          «Проблема» — в рамке п. 5: щёлкните в поле и нажмите Tab. Здесь
          «Решение»: то же самое — ошибка появляется, когда уходите с поля.
        </p>
        <div className="lesson__example">
          <OrderNameTouched />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">7. Одна функция проверки</h2>
        <div className="lesson__example">
          <CheckoutBroken />
        </div>
        <p className="lesson__text">
          Сверху — «Проблема», снизу — «Решение». В каждой введите имя, в почту
          — «anna» и нажмите «Заказать».
        </p>
        <div className="lesson__example">
          <Checkout />
        </div>
      </section>
    </article>
  );
}
