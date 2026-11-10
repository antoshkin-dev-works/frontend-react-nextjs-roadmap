/*
  Ассессмент Блока 1.11 · Часть 2 — практика: отзывы о товаре

  Как решать: пишите код на местах // YOUR CODE HERE, шаг за шагом —
  шаг 5 использует функцию из шага 4. Шаг решён, когда у него на
  странице ✓ и npm run lint не показывает ни ошибок, ни предупреждений
  на строках шага (пока шаг не решён, предупреждение о неиспользуемом
  setX или параметре заглушки — это нормально). any не использовать.
  Demo 01 и 03 открывать можно — как документацию.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.11_forms_validation: npm run dev →
                  в списке слева «shop-forms»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но
  нарушено требование шага (например, ошибка хранится в state, а не
  вычисляется). Шаги 1–6 — 6 баллов, шаг 7 (сложнее) в гейт не входит.

  Проверки (check, checkActions — как в task-файлах) и готовый код с
  пометкой «не меняйте» — условие задачи. Разметка в условии шага — что
  должно получиться в HTML (в JSX атрибут — className). Новые атрибуты
  дописывайте после уже имеющихся — так порядок атрибутов совпадёт с
  проверкой. Точная строка — в проверке шага; при ✗ под шагом видно,
  чем отличается.
*/
// Остальные импорты из react допишите сами, когда понадобятся, — как в
// demo.
import { useState, useRef } from 'react';
import type { SubmitEvent } from 'react';
import './01_controlled_forms.demo.css';
import './03_validation_basics.demo.css';
import { check, checkActions } from './check';

// ============================================================
// ШАГ 1 (demo 01, п. 1, 4, 5, 6): ReviewDraft — черновик отзыва.
// Три управляемых поля, их значения — в одном объекте draft:
//   Имя — текст; Оценка — число 1–5 (в draft — number, не строка);
//   Рекомендую — флажок.
// Строка под полями показывает черновик: «Черновик: Анна, 4,
// рекомендую» (флажок снят — «не рекомендую»). Разметка уже готова,
// допишите, чтобы поля показывали draft и меняли его.
// ============================================================
interface Draft {
  name: string;
  rating: number;
  recommend: boolean;
}
const emptyDraft: Draft = { name: '', rating: 5, recommend: false };

// YOUR CODE HERE — поля показывают draft и меняют его
function ReviewDraft() {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  return (
    <>
      <label className="shop-field">
        Имя
        <input
          className="shop-field__input"
          type="text"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </label>
      <label className="shop-field">
        Оценка
        <select
          className="shop-field__input"
          value={draft.rating}
          onChange={(e) =>
            setDraft({ ...draft, rating: Number(e.target.value) })
          }
        >
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
        </select>
      </label>
      <label className="shop-check">
        <input
          type="checkbox"
          checked={draft.recommend}
          onChange={(e) => setDraft({ ...draft, recommend: e.target.checked })}
        />
        Рекомендую
      </label>
      <p className="shop-row">
        Черновик: {draft.name}, {draft.rating},{' '}
        {draft.recommend ? 'рекомендую' : 'не рекомендую'}
      </p>
    </>
  );
}
const step1a = checkActions(
  'Шаг 1 (а) — заполнили черновик',
  <ReviewDraft />,
  [
    { type: 'Анна', into: 'Имя' },
    { choose: '4', into: 'Оценка' },
    { toggle: 'Рекомендую' },
  ],
  '<label class="shop-field">Имя<input class="shop-field__input" type="text" value="Анна"></label><label class="shop-field">Оценка<select class="shop-field__input"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4" selected="">4</option><option value="5">5</option></select></label><label class="shop-check"><input type="checkbox" checked="">Рекомендую</label><p class="shop-row">Черновик: Анна, 4, рекомендую</p>',
);
const step1b = checkActions(
  'Шаг 1 (б) — флажок поставили и сняли',
  <ReviewDraft />,
  [{ toggle: 'Рекомендую' }, { toggle: 'Рекомендую' }],
  '<label class="shop-field">Имя<input class="shop-field__input" type="text" value=""></label><label class="shop-field">Оценка<select class="shop-field__input"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5" selected="">5</option></select></label><label class="shop-check"><input type="checkbox">Рекомендую</label><p class="shop-row">Черновик: , 5, не рекомендую</p>',
);

// ============================================================
// ШАГ 2 (demo 01, п. 1 и 8): ReviewText — текст отзыва со счётчиком.
// Под полем «Отзыв» — сколько символов ещё можно написать из 200, и
// кнопка «Очистить», которая очищает поле. Счётчик вычисляйте при
// рендере: без второго state и без useEffect.
//   <p class="shop-row">Осталось символов: 185<button class="shop-button"
//     type="button">Очистить</button></p>
// ============================================================
// YOUR CODE HERE — поле, счётчик и «Очистить»
function ReviewText() {
  const [text, setText] = useState('');
  return (
    <>
      <label className="shop-field">
        Отзыв
        <textarea
          className="shop-field__input"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <p className="shop-row">
        Осталось символов: {200 - text.length}
        <button
          className="shop-button"
          type="button"
          onClick={() => setText('')}
        >
          Очистить
        </button>
      </p>
    </>
  );
}
const step2a = checkActions(
  'Шаг 2 (а) — ввели текст',
  <ReviewText />,
  [{ type: 'Отличный тостер', into: 'Отзыв' }],
  '<label class="shop-field">Отзыв<textarea class="shop-field__input">Отличный тостер</textarea></label><p class="shop-row">Осталось символов: 185<button class="shop-button" type="button">Очистить</button></p>',
);
const step2b = checkActions(
  'Шаг 2 (б) — ввели и очистили',
  <ReviewText />,
  [{ type: 'Отличный тостер', into: 'Отзыв' }, { click: 'Очистить' }],
  '<label class="shop-field">Отзыв<textarea class="shop-field__input"></textarea></label><p class="shop-row">Осталось символов: 200<button class="shop-button" type="button">Очистить</button></p>',
);

// ============================================================
// ШАГ 3 (demo 01, п. 7): PromoField — промокод на скидку за отзыв.
// Поле неуправляемое: начальный текст SPRING, текст поля в state не
// храните. При отправке строка показывает текст поля на этот момент:
// «Применён: SUMMER». Разметка уже готова.
// Управляемое поле проверка (б) не пропустит: у него React переписывает
// атрибут value в HTML на введённый текст, у неуправляемого атрибут так и
// остаётся SPRING.
// ============================================================
// YOUR CODE HERE — неуправляемое поле и чтение его текста при отправке
function PromoField() {
  const promoRef = useRef<HTMLInputElement>(null);
  const [applied, setApplied] = useState('нет');
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setApplied(promoRef.current?.value ?? '');
  }
  return (
    <>
      <form className="shop-form" onSubmit={handleSubmit}>
        <label className="shop-field">
          Промокод
          <input
            className="shop-field__input"
            type="text"
            ref={promoRef}
            defaultValue="SPRING"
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
const step3a = checkActions(
  'Шаг 3 (а) — отправили как есть',
  <PromoField />,
  [{ click: 'Применить' }],
  '<form class="shop-form"><label class="shop-field">Промокод<input class="shop-field__input" type="text" value="SPRING"></label><button class="shop-button" type="submit">Применить</button></form><p>Применён: SPRING</p>',
);
const step3b = checkActions(
  'Шаг 3 (б) — ввели свой код',
  <PromoField />,
  [{ type: 'SUMMER', into: 'Промокод' }, { click: 'Применить' }],
  '<form class="shop-form"><label class="shop-field">Промокод<input class="shop-field__input" type="text" value="SPRING"></label><button class="shop-button" type="submit">Применить</button></form><p>Применён: SUMMER</p>',
);

// ============================================================
// ШАГ 4 (demo 03, п. 2 и 7): validateReview — все правила отзыва в одной
// функции. Возвращает объект ошибок:
//   имя пустое или из одних пробелов —
//     name: 'Введите имя'
//   в тексте без пробелов по краям меньше 10 символов —
//     text: 'Отзыв — от 10 символов'
// Правило выполнено — поля в объекте нет совсем (отзыв верный — {}).
// ============================================================
interface Review {
  name: string;
  text: string;
}
type ReviewErrors = { name?: string; text?: string };
const emptyReview: Review = { name: '', text: '' };

// YOUR CODE HERE — тело validateReview
function validateReview(review: Review): ReviewErrors {
  const errors: ReviewErrors = {};

  if (review.name.trim() === '') errors.name = 'Введите имя';
  if (review.text.trim().length < 10) errors.text = 'Отзыв — от 10 символов';

  return errors;
}

// Отзывы для проверки шага 4 (не меняйте)
const reviewCases: Review[] = [
  { name: '', text: '' },
  { name: '   ', text: 'Хороший тостер' },
  { name: 'Анна', text: '  коротко  ' },
  { name: 'Анна', text: 'Хороший тостер' },
];
function ValidateCheck() {
  return (
    <ul>
      {reviewCases.map((review) => {
        const errors = validateReview(review);
        return (
          <li key={`${review.name}|${review.text}`}>
            {`${errors.name ?? '—'} | ${errors.text ?? '—'} | ошибок: ${Object.keys(errors).length}`}
          </li>
        );
      })}
    </ul>
  );
}
const step4 = check(
  'Шаг 4',
  <ValidateCheck />,
  '<ul><li>Введите имя | Отзыв — от 10 символов | ошибок: 2</li><li>Введите имя | — | ошибок: 1</li><li>— | Отзыв — от 10 символов | ошибок: 1</li><li>— | — | ошибок: 0</li></ul>',
);

// ============================================================
// ШАГ 5 (demo 03, п. 3–7): ReviewForm — форма отзыва.
// 1. Сообщения об ошибках — только свои, подсказок браузера нет.
// 2. Ошибки — из validateReview (шаг 4), вычислять при рендере, не
//    хранить в state.
// 3. Ошибку поля показывать после ухода с поля или после попытки
//    отправки, не с первого символа. Флаг — touched.
// 4. Абзац ошибки — сразу после <label> своего поля; поле связано с ним
//    для скринридера: aria-invalid и aria-describedby — в этом порядке,
//    после имеющихся атрибутов. id абзацев: review-name-error и
//    review-text-error. aria-invalid — true, только пока ошибку поля
//    показывают; пока не показывают — aria-describedby у поля нет.
//      <p class="shop-error" id="review-name-error">Введите имя</p>
// 5. Отправка: есть ошибки — отзыв не публикуется; handleSubmit не
//    перечисляет поля, а смотрит, пустой ли объект ошибок. Нет ошибок —
//    строка «Опубликован отзыв: Анна», поля пустые, ошибок не видно.
// Поля уже управляемые (как в шаге 1), required у них остаётся.
// ============================================================
// YOUR CODE HERE — ReviewForm
function ReviewForm() {
  const [review, setReview] = useState<Review>(emptyReview);
  const [touched, setTouched] = useState<{ name?: boolean; text?: boolean }>(
    {},
  );
  const [published, setPublished] = useState('нет');
  const errors: ReviewErrors = validateReview(review);
  const showNameError = Boolean(touched.name && errors.name !== undefined);
  const showTextError = Boolean(touched.text && errors.text !== undefined);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ name: true, text: true });
    if (Object.keys(errors).length > 0) return;
    setPublished(review.name);
    setReview(emptyReview);
    setTouched({});
  }
  return (
    <>
      <form className="shop-form" noValidate onSubmit={handleSubmit}>
        <label className="shop-field">
          Имя
          <input
            className="shop-field__input"
            required
            aria-invalid={showNameError}
            type="text"
            value={review.name}
            onChange={(e) => setReview({ ...review, name: e.target.value })}
            onBlur={() => setTouched({ ...touched, name: true })}
            aria-describedby={showNameError ? 'review-name-error' : undefined}
          />
        </label>
        {showNameError && (
          <p className="shop-error" id="review-name-error">
            {errors.name}
          </p>
        )}
        <label className="shop-field">
          Отзыв
          <textarea
            className="shop-field__input"
            required
            aria-invalid={showTextError}
            value={review.text}
            onChange={(e) => setReview({ ...review, text: e.target.value })}
            onBlur={() => setTouched({ ...touched, text: true })}
            aria-describedby={showTextError ? 'review-text-error' : undefined}
          />
        </label>
        {showTextError && (
          <p className="shop-error" id="review-text-error">
            {errors.text}
          </p>
        )}
        <button className="shop-button" type="submit">
          Опубликовать
        </button>
      </form>
      <p>Опубликован отзыв: {published}</p>
    </>
  );
}
const step5a = checkActions(
  'Шаг 5 (а) — отправили пустую форму',
  <ReviewForm />,
  [{ click: 'Опубликовать' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" required="" aria-invalid="true" type="text" value="" aria-describedby="review-name-error"></label><p class="shop-error" id="review-name-error">Введите имя</p><label class="shop-field">Отзыв<textarea class="shop-field__input" required="" aria-invalid="true" aria-describedby="review-text-error"></textarea></label><p class="shop-error" id="review-text-error">Отзыв — от 10 символов</p><button class="shop-button" type="submit">Опубликовать</button></form><p>Опубликован отзыв: нет</p>',
);
const step5b = checkActions(
  'Шаг 5 (б) — печатают имя',
  <ReviewForm />,
  [{ type: 'А', into: 'Имя' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" required="" aria-invalid="false" type="text" value="А"></label><label class="shop-field">Отзыв<textarea class="shop-field__input" required="" aria-invalid="false"></textarea></label><button class="shop-button" type="submit">Опубликовать</button></form><p>Опубликован отзыв: нет</p>',
);
const step5c = checkActions(
  'Шаг 5 (в) — ушли с обоих полей',
  <ReviewForm />,
  [{ blur: 'Имя' }, { blur: 'Отзыв' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" required="" aria-invalid="true" type="text" value="" aria-describedby="review-name-error"></label><p class="shop-error" id="review-name-error">Введите имя</p><label class="shop-field">Отзыв<textarea class="shop-field__input" required="" aria-invalid="true" aria-describedby="review-text-error"></textarea></label><p class="shop-error" id="review-text-error">Отзыв — от 10 символов</p><button class="shop-button" type="submit">Опубликовать</button></form><p>Опубликован отзыв: нет</p>',
);
const step5d = checkActions(
  'Шаг 5 (г) — верный отзыв',
  <ReviewForm />,
  [
    { type: 'Анна', into: 'Имя' },
    { type: 'Хороший тостер', into: 'Отзыв' },
    { click: 'Опубликовать' },
  ],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" required="" aria-invalid="false" type="text" value=""></label><label class="shop-field">Отзыв<textarea class="shop-field__input" required="" aria-invalid="false"></textarea></label><button class="shop-button" type="submit">Опубликовать</button></form><p>Опубликован отзыв: Анна</p>',
);

// ============================================================
// ШАГ 6 (demo 01, п. 3; demo 03, п. 1): SubscribeForm — подписка на
// новые отзывы. Пустую почту и текст без @ не пропускает браузер:
// строка остаётся «нет». Верная почта уходит, страница при этом не
// перезагружается, поле после подписки пустое.
// ============================================================
// YOUR CODE HERE — атрибуты проверки браузера и отправка без перезагрузки
function SubscribeForm() {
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
            required
            type="email"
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
const step6a = checkActions(
  'Шаг 6 (а) — пустая почта',
  <SubscribeForm />,
  [{ click: 'Подписаться' }],
  '<form class="shop-form"><label class="shop-field">Почта<input class="shop-field__input" required="" type="email" value=""></label><button class="shop-button" type="submit">Подписаться</button></form><p>Подписан: нет</p>',
);
const step6b = checkActions(
  'Шаг 6 (б) — почта без @',
  <SubscribeForm />,
  [{ type: 'anna', into: 'Почта' }, { click: 'Подписаться' }],
  '<form class="shop-form"><label class="shop-field">Почта<input class="shop-field__input" required="" type="email" value="anna"></label><button class="shop-button" type="submit">Подписаться</button></form><p>Подписан: нет</p>',
);
const step6c = checkActions(
  'Шаг 6 (в) — верная почта',
  <SubscribeForm />,
  [{ type: 'anna@mail.ru', into: 'Почта' }, { click: 'Подписаться' }],
  '<form class="shop-form"><label class="shop-field">Почта<input class="shop-field__input" required="" type="email" value=""></label><button class="shop-button" type="submit">Подписаться</button></form><p>Подписан: anna@mail.ru</p>',
);

// ============================================================
// ШАГ 7 (сложнее, в гейт не входит): в ReviewForm уйдите с поля «Имя» —
// ошибка загорится и у «Отзыва», хотя его ещё не трогали. Пусть ошибка
// поля появляется после ухода с этого поля или после отправки. Проверки
// шага 5 должны остаться ✓.
// ============================================================
const step7 = checkActions(
  'Шаг 7 (сложнее) — ушли только с «Имени»',
  <ReviewForm />,
  [{ blur: 'Имя' }],
  '<form class="shop-form" novalidate=""><label class="shop-field">Имя<input class="shop-field__input" required="" aria-invalid="true" type="text" value="" aria-describedby="review-name-error"></label><p class="shop-error" id="review-name-error">Введите имя</p><label class="shop-field">Отзыв<textarea class="shop-field__input" required="" aria-invalid="false"></textarea></label><button class="shop-button" type="submit">Опубликовать</button></form><p>Опубликован отзыв: нет</p>',
);

// ------------------------------------------------------------
// Страница: проверки всех шагов
// ------------------------------------------------------------
export default function ShopFormsAssessment() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">Ассессмент 1.11 · Отзывы о товаре</h1>
      <p className="lesson__lead">
        ✓ — результат совпал, ✗ — под шагом видно, чем он отличается. Условия
        шагов — в файле shop-forms.tsx.
      </p>
      {step1a}
      {step1b}
      {step2a}
      {step2b}
      {step3a}
      {step3b}
      {step4}
      {step5a}
      {step5b}
      {step5c}
      {step5d}
      {step6a}
      {step6b}
      {step6c}
      {step7}
    </article>
  );
}
