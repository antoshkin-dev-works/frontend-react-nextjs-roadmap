/*
  Блок 1.15 · Тема 1: XSS в React — практика

  Как решать: пишите на местах // YOUR CODE HERE и YOUR ANSWER HERE.
  Задание решено, когда на странице у него ✓ И npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.15_web_security_basics: npm run dev →
                  в списке слева «02_xss_in_react.task»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 01_xss_in_react.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 1; з.2 ← п. 2; з.3 ← п. 4;
  з.4 ← п. 4; з.5 ← п. 2; з.6 ← п. 1 и 2; з.7 ← п. 2; з.8 ← п. 2.
  Ярусы: задания 1–6 — база; 7 — (сложнее), необязательное;
  8 — (ревью-вопрос).

  Проверка (check.tsx) рисует компонент вне страницы и смотрит на его
  разметку: какие элементы появились, что в тексте. ✗ пишет причину.
*/
import './lab.css';
import { checkCalls, checkRender } from './check';

type Review = { author: string; text: string };

// Отзыв — как в demo 01, п. 1: текст пришёл от пользователя
const annaReview: Review = {
  author: 'Анна',
  text:
    '<b>Скидка 20%</b> — спасибо! ' +
    '<img src="x" alt="" onerror="this.alt=\'Внедрённый onerror выполнился\'">',
};

// Описание акции — как в demo 01, п. 2: разметка из CMS
const cmsDescription = '<b>Скидка 20%</b><br>только сегодня до 20:00';

// ============================================================
// ЗАДАНИЕ 1 (demo 01, п. 1): Отзыв пришёл от пользователя, а в нём —
// разметка и обработчик. Сейчас теги оживают: в разметке появляются <b> и
// <img>. Выведите отзыв так, чтобы его текст остался текстом.
// ✓ — в разметке нет ни <b>, ни <img>, а теги видны словами.
// ============================================================
function ReviewItem({ review }: { review: Review }) {
  return <p className="lab__page">{review.text}</p>;
}
const task1 = checkRender(
  'Задание 1',
  <ReviewItem review={annaReview} />,
  (root) => {
    if (root.querySelector('b, img, script')) {
      return 'В разметке есть элементы из отзыва: текст стал HTML.';
    }
    if (!root.textContent?.includes('<b>Скидка 20%</b>')) {
      return 'Теги отзыва должны быть видны в тексте словами.';
    }
    return null;
  },
);

// ============================================================
// ЗАДАНИЕ 2 (demo 01, п. 2): Описание акции приходит из CMS — его
// разметке доверяем. Сейчас <b> и <br> видны текстом. Выведите описание
// как HTML.
// ✓ — в разметке есть <b> с текстом «Скидка 20%» и перенос <br>.
// ============================================================
function PromoBanner() {
  return (
    <div
      className="lab__page"
      dangerouslySetInnerHTML={{ __html: cmsDescription }}
    />
  );
}
const task2 = checkRender('Задание 2', <PromoBanner />, (root) => {
  const bold = root.querySelector('b');
  if (!bold || bold.textContent !== 'Скидка 20%') {
    return 'Разметка CMS не выведена как HTML: <b> должен стать жирным.';
  }
  if (!root.querySelector('br')) {
    return 'Перенос <br> из описания не выведен.';
  }
  return null;
});

// ============================================================
// ЗАДАНИЕ 3 (demo 01, п. 4): Напишите проверку адреса из данных: верните
// адрес с http/https (пробелы по краям не важны, регистр схемы тоже), а
// для любой другой схемы — null.
// ✓ — все четыре строки таблицы совпали.
// ============================================================
function safeHref(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  const isHttp = value.startsWith('http://') || value.startsWith('https://');
  return isHttp ? raw.trim() : null;
}
const task3 = checkCalls('Задание 3', safeHref, [
  {
    input: 'https://shop.example/catalog',
    expected: 'https://shop.example/catalog',
  },
  {
    input: '  HTTPS://shop.example/catalog  ',
    expected: 'HTTPS://shop.example/catalog',
  },
  { input: "javascript:void(document.body.dataset.xss = '1')", expected: null },
  { input: 'mailto:anna@example.com', expected: null },
]);

// ============================================================
// ЗАДАНИЕ 4 (demo 01, п. 4): Адрес профиля приходит из данных. Сделайте
// так: http/https — ссылка из safeHref, любая другая схема — текст
// «Ссылка недоступна» и не <a>.
// ✓ — на странице ровно одна ссылка (на https), для javascript: —
// текст «Ссылка недоступна».
// ============================================================
function ProfileLink({ link }: { link: string }) {
  const safe = safeHref(link);
  return safe ? (
    <a className="lab__link" href={safe}>
      {safe}
    </a>
  ) : (
    <p className="lab__message" key={safe}>
      Ссылка недоступна
    </p>
  );
}
const task4 = checkRender(
  'Задание 4',
  <div className="lab">
    <ProfileLink link="https://shop.example/profile" />
    <ProfileLink link="javascript:void(document.body.dataset.xss = '1')" />
  </div>,
  (root) => {
    const links = Array.from(root.querySelectorAll('a'));
    if (links.length !== 1) {
      return `Ссылок на странице: ${links.length}, нужна ровно одна — для https.`;
    }
    const href = links[0].getAttribute('href') ?? '';
    if (href !== 'https://shop.example/profile') {
      return `Адрес ссылки: ${href}.`;
    }
    if (!root.textContent?.includes('Ссылка недоступна')) {
      return 'Для javascript: нет текста «Ссылка недоступна».';
    }
    return null;
  },
);

// ============================================================
// ЗАДАНИЕ 5 (demo 01, п. 2): Объясните одной-двумя фразами, что сможет
// сделать чужой код, если вывести отзыв пользователя через
// dangerouslySetInnerHTML.
// ============================================================
// Ответ (что сможет сделать чужой код, если вывести отзыв пользователя
// через dangerouslySetInnerHTML):
// Чужой код может выполнить вредоносный код через dangerouslySetInnerHTML,
// так как он разрешает вставлять строку как HTML-разметку.

// ============================================================
// ЗАДАНИЕ 6 (demo 01, п. 1 и 2): Карточка выводит два текста:
//   1) description — описание из CMS; его разметке (<b>, <br>) доверяем;
//   2) review — отзыв пользователя; его тегам не доверяем.
// Сейчас оба выведены через dangerouslySetInnerHTML, поэтому <img> из отзыва
// ожил. Измените только отзыв: description оставьте как HTML, review
// выведите как текст — так же, как отзыв в задании 1.
// ✓ — <b> из описания есть в разметке, <img> из отзыва нет, а теги отзыва
// видны словами.
// ============================================================
function OfferCard({
  description,
  review,
}: {
  description: string;
  review: string;
}) {
  return (
    <div className="lab">
      <div
        className="lab__page"
        dangerouslySetInnerHTML={{ __html: description }}
      />
      <p className="lab__page">{review}</p>
    </div>
  );
}
const task6 = checkRender(
  'Задание 6',
  <OfferCard description={cmsDescription} review={annaReview.text} />,
  (root) => {
    if (!root.querySelector('b')) {
      return 'Описание из CMS не выведено как HTML.';
    }
    if (root.querySelector('img')) {
      return 'Отзыв пользователя выведен HTML: <img> из отзыва сработал.';
    }
    if (!root.textContent?.includes('<b>Скидка 20%</b>')) {
      return 'В отзыве теги должны быть видны словами.';
    }
    return null;
  },
);

// ============================================================
// ЗАДАНИЕ 7 (сложнее, demo 01, п. 2): HTML пришёл от пользователя, и его
// надо показать. Выведите его так, чтобы никакой его тег не ожил.
// ✓ — в разметке нет ни <img>, ни <b>, а текст с тегами виден.
// ============================================================
function SafeWidget({ html }: { html: string }) {
  return <div className="lab__page">{html}</div>;
}
const task7 = checkRender(
  'Задание 7',
  <SafeWidget html={annaReview.text} />,
  (root) => {
    if (root.querySelector('b, img')) {
      return 'Теги из данных стали элементами — HTML ожил.';
    }
    if (!root.textContent?.includes('<img src="x"')) {
      return 'Текст с тегами должен быть виден целиком.';
    }
    return null;
  },
);

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, demo 01, п. 2): В PR пришло предложение:
// «перед dangerouslySetInnerHTML вырежем из строки теги <script>
// регулярным выражением — скриптов не останется, значит, безопасно».
// Одной-двумя фразами: что ответить?
// ============================================================
// Ответ (что ответить?):
// Регулярка — не парсер HTML: <img onerror>, <svg onload>,
// <a href="javascript:"> и обфускации тега <script> пройдут мимо, поэтому
// вырезание тегов регуляркой не делает вставку безопасной — нужен
// allowlist-санитайзер (DOMPurify) или рендер как текст.

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function XssInReactTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · XSS в React — задания</h1>
      <p className="lesson__lead">
        ✓ — задание решено, ✗ — под заданием причина. Задания 5 и 8 —
        письменные, ответы в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task6}
      {task7}
    </article>
  );
}
