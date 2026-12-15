/*
  Ассессмент Блока 1.15 · Часть 2 — практика: страница отзывов магазина

  Как решать: пишите на местах // YOUR CODE HERE, шаг за шагом — шаги
  дополняют одну страницу, поэтому решайте по порядку.
  Шаг решён, когда у него на странице ✓ и npm run typecheck / npm run lint
  не показывают на строках шага ошибок; предупреждения о неиспользуемых
  переменных, пока шаг не решён, — это нормально.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.15_web_security_basics: npm run dev →
                  в списке слева «security-review.practice»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но
  требование шага нарушено. Шаги 1–6 — 6 баллов, шаг 7 (сложнее,
  письменный) в гейт не входит. Каждый шаг — отдельный коммит.

  Проверки (checkRender, checkCalls, checkRun) и данные с пометкой
  «не меняйте» — условие задачи.
*/
import { useState } from 'react';
import type { ReactNode } from 'react';
import { checkCalls, checkRender, checkRun } from './check';
import './lab.css';

const TOKEN = 'demo-token-anna';
const TOKEN_KEY = 'task15-token';

// ============================================================
// ШАГ 1 (demo 01, п. 1): Отзывы пользователей приходят с разметкой и
// обработчиками. Выведите каждый отзыв так, чтобы он остался текстом:
// теги видны пользователю, ни один тег не срабатывает.
// ✓ — в разметке шага нет ни <b>, ни <img>, оба отзыва видны целиком
// текстом, вместе с тегами.
// ============================================================
const REVIEWS = [
  '<b>Скидка 20%</b> — спасибо!',
  '<img src="x" alt="" onerror="this.alt=\'Внедрённый onerror выполнился\'">',
];

function Reviews() {
  return <div className="lab__page">{REVIEWS}</div>;
}
const step1 = checkRender('Шаг 1', <Reviews />, (root) => {
  if (root.querySelector('b') !== null || root.querySelector('img') !== null) {
    return 'Разметка из отзывов ожила: отзыв должен остаться текстом.';
  }
  const text = root.textContent ?? '';
  if (!text.includes('<b>') || !text.includes('<img')) {
    return 'Отзывы не выведены текстом: теги должны быть видны как текст.';
  }
  return null;
});

// ============================================================
// ШАГ 2 (demo 01, п. 2): Описание акции из CMS — доверенный HTML. Его
// нужно вывести как разметку: <b> жирным, <br> — переносом.
// ✓ — в разметке шага есть элемент <b> и текст «только сегодня», а
// строки «<b>» в тексте нет.
// ============================================================
const CMS_HTML = '<b>Скидка 20%</b><br>только сегодня';

function CmsDescription() {
  return (
    <div className="lab__page" dangerouslySetInnerHTML={{ __html: CMS_HTML }} />
  );
}
const step2 = checkRender('Шаг 2', <CmsDescription />, (root) => {
  if (root.querySelector('b') === null) {
    return 'Разметка CMS не отрисована как HTML — <b> нет в результате.';
  }
  const text = root.textContent ?? '';
  if (!text.includes('только сегодня')) {
    return 'Текст описания не выведен.';
  }
  if (text.includes('<b>')) {
    return 'Теги видны как текст: HTML должен отрисоваться разметкой.';
  }
  return null;
});

// ============================================================
// ШАГ 3 (demo 01, п. 4): Адрес профиля автора приходит из данных.
// Верните адрес, если это http/https, иначе — null. Пробелы по краям
// убрать, регистр схемы отклонять не должен, возвращать — исходную
// строку без пробелов (не в нижнем регистре: путь важен).
// ✓ — https и HTTPS проходят, javascript: и ftp:// дают null.
// ============================================================
function safeProfileLink(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  const isHttp = value.startsWith('http://') || value.startsWith('https://');

  return isHttp ? raw.trim() : null;
}
const step3 = checkCalls('Шаг 3', safeProfileLink, [
  {
    input: 'https://shop.example/anna',
    expected: 'https://shop.example/anna',
  },
  {
    input: '  HTTPS://shop.example/anna  ',
    expected: 'HTTPS://shop.example/anna',
  },
  { input: 'javascript:void(0)', expected: null },
  { input: 'ftp://shop.example/anna', expected: null },
]);

// ============================================================
// ШАГ 4 (demo 03, п. 1–2): Панель входа хранит токен в состоянии
// компонента: «Войти» показывает токен, «Выйти» его убирает. В
// localStorage токен не класть.
// ✓ — после «Войти» токен на экране, localStorage пуст; после «Выйти» —
// «Токен: нет».
// ============================================================
function SessionPanel() {
  const [token, setToken] = useState<string | null>(null);
  function login() {
    setToken(TOKEN);
  }

  function logout() {
    setToken(null);
  }

  return (
    <div className="lab">
      <div className="lab__row">
        <button className="lab__button" type="button" onClick={login}>
          Войти
        </button>
        <button className="lab__button" type="button" onClick={logout}>
          Выйти
        </button>
      </div>
      <p className="lab__message">Токен: {token ?? 'нет'}</p>
    </div>
  );
}
const step4 = checkRun('Шаг 4', <SessionPanel />, [
  {
    action: { click: 'Войти' },
    verify: (root) => {
      if (!root.textContent?.includes(TOKEN)) {
        return 'После «Войти» токен не показан.';
      }
      if (localStorage.getItem(TOKEN_KEY) !== null) {
        return 'Токен попал в localStorage — панель должна держать его в памяти.';
      }
      return null;
    },
  },
  {
    action: { click: 'Выйти' },
    verify: (root) => {
      if (!root.textContent?.includes('Токен: нет')) {
        return 'После «Выйти» должно быть «Токен: нет».';
      }
      return null;
    },
  },
]);

// ============================================================
// ШАГ 5 (demo 03, п. 3): Ключ платёжного API попал в код. Проверка
// повторяет действие злоумышленника: ищет значение в скачанном тексте
// (бандле). Верните true, если значение в тексте есть.
// ✓ — значение находится в тексте, где оно есть, и не находится, где его
// нет.
// ============================================================
const SECRET = 'sk_live_demo_53cr3t';

function secretInBundle(bundle: string): boolean {
  return bundle.includes(SECRET);
}
const step5 = checkCalls('Шаг 5', (input) => String(secretInBundle(input)), [
  { input: 'const key = "sk_live_demo_53cr3t";', expected: 'true' },
  { input: 'const key = "sk_live_demo";', expected: 'false' },
]);

// ============================================================
// ШАГ 6 (demo 03, п. 4): Экран «Мои отзывы» доступен только вошедшему.
// Пока пользователя нет — вывести «Войдите» и не показывать
// содержимое; когда есть — показать содержимое.
// ✓ — без входа виден только «Войдите»; с входом — только «Мои отзывы».
// ============================================================
function ReviewsGate({
  user,
  children,
}: {
  user: string | null;
  children: ReactNode;
}) {
  if (!user) return 'Войдите';
  return <>{children}</>;
}
const step6 = checkRender(
  'Шаг 6',
  <div className="lab">
    <section data-case="guest">
      <ReviewsGate user={null}>
        <p>Мои отзывы</p>
      </ReviewsGate>
    </section>
    <section data-case="user">
      <ReviewsGate user="Анна">
        <p>Мои отзывы</p>
      </ReviewsGate>
    </section>
  </div>,
  (root) => {
    const textOf = (caze: string) =>
      root.querySelector(`[data-case="${caze}"]`)?.textContent?.trim() ?? '';
    if (textOf('guest') !== 'Войдите') {
      return `Без входа: «${textOf('guest')}», нужно только «Войдите».`;
    }
    if (textOf('user') !== 'Мои отзывы') {
      return `С входом: «${textOf('user')}», нужно только «Мои отзывы».`;
    }
    return null;
  },
);

// ============================================================
// ШАГ 7 (сложнее, demo 03, п. 2): Токен в памяти компонента XSS не
// прочитает из localStorage. Почему это всё равно не полная защита?
// Одной-двумя фразами.
// ============================================================
// Ответ (почему хранение токена в памяти — не полная защита?):

// XSS выполняется в том же JS-контексте и с теми же правами, что и приложение: он может перехватить fetch/XMLHttpRequest, зацепиться за состояние компонента или просто делать запросы от имени пользователя, пока токен жив. Поэтому хранение в памяти сужает вектор (токен не утащат строкой из localStorage), но не спасает от XSS как такового — нужны экранирование, CSP и HttpOnly-cookie.

// ------------------------------------------------------------
// Страница: проверки всех шагов
// ------------------------------------------------------------
export default function SecurityReviewPractice() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">Ассессмент 1.15 · страница отзывов</h1>
      <p className="lesson__lead">
        ✓ — шаг решён, ✗ — под шагом причина. Шаг 7 — письменный, ответ в файле.
      </p>
      {step1}
      {step2}
      {step3}
      {step4}
      {step5}
      {step6}
    </article>
  );
}
