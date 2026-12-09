/*
  Блок 1.15 · Тема 1: XSS в React — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.15_web_security_basics: npm run dev →
                  в списке слева «01_xss_in_react.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: у каждого пункта — «Проблема» (код без новой возможности и
  что ломается), «Решение» (одна новая вещь), «Разбор» и «Запомнить».

  Слова темы:
    XSS (cross-site scripting) — чужой скрипт, который выполняется на
                       вашей странице; его приносят данные (отзыв,
                       профиль), а не автор сайта. Со страницы он делает
                       то же, что сделал бы пользователь: читает данные,
                       отправляет запросы, уводит токен из Блока 1.12;
    экранирование    — замена `<`, `>`, `&` на безопасные символы: строка
                       попадает в браузер текстом, а не разметкой;
    dangerouslySetInnerHTML — способ React вставить строку как HTML;
                       имя предупреждает: доверять можно не всякой строке.
*/
import './lab.css';

// ------------------------------------------------------------
// 1. Текст из данных остаётся текстом
// ------------------------------------------------------------
// Проблема: отзыв пришёл от пользователя, а в нём — разметка и код:
const userComment =
  '<b>Скидка 20%</b> — спасибо! ' +
  '<img src="x" alt="" onerror="this.alt=\'Внедрённый onerror выполнился\'">';
// Если такой строке разрешить стать HTML, теги оживут. А onerror —
// не оформление, а обработчик события: это готовая программа.
// Решение: вывести строку ребёнком JSX — React экранирует её сам:
function CommentAsText() {
  return <p className="lab__page">{userComment}</p>;
}
// Разбор:
//   на экране виден весь текст вместе с тегами: <b> не стал жирным,
//     onerror не выполнился;
//   в DOM у <p> один текстовый узел, а не <b> и <img>: строка — текст;
//   `{…}` — не «вставить HTML», а «вывести значение»: строка — текстом,
//     элемент React — разметкой.
// Запомнить: данные в JSX-выражении React экранирует; строка не может
// стать разметкой.

// ------------------------------------------------------------
// 2. dangerouslySetInnerHTML: строка как HTML
// ------------------------------------------------------------
// Проблема: описание акции хранится в CMS и уже содержит разметку. Через
// {…} пользователь увидел бы теги текстом, а нужен жирный текст и перенос.
// Решение: передать строку как HTML свойством dangerouslySetInnerHTML:
const cmsHtml = '<b>Скидка 20%</b><br>только сегодня</p>';
function TrustedHtml() {
  return (
    <div className="lab">
      <p className="lab__title">Описание акции из CMS</p>
      <div
        className="lab__page"
        dangerouslySetInnerHTML={{ __html: cmsHtml }}
      />
    </div>
  );
}
// Разбор:
//   __html — строка без экранирования: браузер разбирает её как разметку,
//     поэтому <b> и <br> работают;
//   то же самое с данными пользователя — дыра: обработчик в картинке
//     выполнится, хотя выглядит как обычный тег:
const unsafeHtml =
  '<b>Скидка 20%</b><br>только сегодня ' +
  '<img src="x" alt="" onerror="this.alt=\'Внедрённый onerror выполнился\'">';
function UserHtml() {
  return (
    <div className="lab">
      <p className="lab__title">Та же строка, но пришла от пользователя</p>
      <div
        className="lab__page"
        dangerouslySetInnerHTML={{ __html: unsafeHtml }}
      />
    </div>
  );
}
//   тег <script>, добавленный через innerHTML, браузер не запускает, но
//     атрибуты-обработчики (onerror, onclick) запускает: XSS — не только
//     про <script>;
//   dangerouslySetInnerHTML — для доверенного или очищенного HTML. Для
//     любопытных: очищают библиотекой-санитайзером (DOMPurify) — отдельная
//     тема.
// Запомнить: dangerouslySetInnerHTML превращает строку в разметку — только
// для доверенного HTML.

// ------------------------------------------------------------
// 3. Ссылка javascript: внутри HTML
// ------------------------------------------------------------
// Проблема: тот же опасный адрес, но внутри HTML, который вставлен через
// dangerouslySetInnerHTML. Адрес пришёл из данных профиля:
const htmlWithLink =
  "<a href=\"javascript:void(document.getElementById('link-marker')" +
  ".textContent = 'Выполнилась ссылка javascript:')\">Открыть профиль</a>";
function HtmlWithLink() {
  return (
    <div className="lab">
      <div
        className="lab__page"
        dangerouslySetInnerHTML={{ __html: htmlWithLink }}
      />
      <p className="lab__message" id="link-marker">
        Здесь появится пометка, если ссылка выполнится
      </p>
    </div>
  );
}
// Разбор:
//   React проверяет только свои атрибуты; строка из __html уходит в
//     innerHTML как есть — вложенную в неё ссылку React не видел;
//   javascript: — схема адреса; после неё не путь, а код, и браузер
//     выполняет его при клике вместо перехода;
//   void(…) — чтобы выражение ничего не вернуло: строку-результат браузер
//     показал бы вместо страницы;
//   если бы тот же адрес пришёл в JSX-атрибут <a href={…}>, React 19
//     заблокировал бы его сам (подставил бы javascript:throw …) — но HTML,
//     вставленный строкой, эту защиту обходит.
// Запомнить: HTML из dangerouslySetInnerHTML React не проверяет; ссылка
// javascript: в нём работает.

// ------------------------------------------------------------
// 4. Ссылку из данных строим в JSX и пускаем только http и https
// ------------------------------------------------------------
// Проблема: адрес ссылки приходит из данных. HTML-строкой его выводить
// нельзя (п. 3), а проверять одну «плохую» схему — список обходов длинный.
// Надёжнее наоборот: разрешать только известное.
// Решение: проверить схему до отрисовки; не http/https — не строить <a>:
function safeHref(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  const isHttp = value.startsWith('http://') || value.startsWith('https://');
  return isHttp ? raw.trim() : null;
}
// Разбор:
//   trim() — убирает пробелы по краям: адрес из формы часто приходит с ними;
//   toLowerCase() — схема регистра не различает: HTTPS:// — тот же https;
//   возвращаем исходную строку, только обрезанную, а не нижний регистр:
//     иначе путь /Catalog превратился бы в /catalog;
//   null — «это не ссылка»: показываем текст, а не <a>.
const linksFromData = [
  'https://shop.example/catalog',
  '  HTTPS://shop.example/catalog  ',
  "javascript:void(document.getElementById('link-marker-2').textContent = 'код из адреса')",
];
function CheckedLinks() {
  return (
    <div className="lab">
      {linksFromData.map((raw) => {
        const safe = safeHref(raw);

        return safe ? (
          <a className="lab__link" key={raw} href={safe}>
            {safe}
          </a>
        ) : (
          <p className="lab__message" key={raw}>
            Ссылка отклонена: не http/https
          </p>
        );
      })}
    </div>
  );
}
// Запомнить: адрес ссылки из данных — в JSX и только со схемой из
// белого списка: http или https.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function XssInReactDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · XSS в React</h1>
      <p className="lesson__lead">
        XSS — когда данные превращаются в код. React закрывает главный вход:
        текст в JSX экранируется, но два способа вернуть разметку и код остаются
        на вашей ответственности.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Текст из данных остаётся текстом</h2>
        <p className="lesson__text">
          Отзыв с тегами и обработчиком внутри выведен через {'{…}'}: на экране
          — текст, ни один тег не сработал.
        </p>
        <div className="lesson__example">
          <CommentAsText />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          2. dangerouslySetInnerHTML: строка как HTML
        </h2>
        <p className="lesson__text">
          Сверху — разметка из CMS, ей доверяем. Снизу — та же разметка, но
          пришла от пользователя: жирный текст работает, а onerror из данных
          выполнился и подставил свой текст в alt картинки.
        </p>
        <div className="lesson__example">
          <TrustedHtml />
          <UserHtml />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Ссылка javascript: внутри HTML</h2>
        <p className="lesson__text">
          HTML вставлен строкой, и внутри него — ссылка с кодом вместо адреса.
          Нажмите: ниже появится пометка от выполнившегося кода. В JSX-атрибуте
          React 19 такую ссылку заблокировал бы сам, но содержимое __html он не
          проверяет.
        </p>
        <div className="lesson__example">
          <HtmlWithLink />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          4. Ссылку из данных строим в JSX и пускаем только http и https
        </h2>
        <p className="lesson__text">
          Три адреса из данных: обычный https, он же с пробелами и в верхнем
          регистре, и javascript:. Первые два стали ссылками, третий отклонён и
          показан текстом — разрешено только известное, http и https.
        </p>
        <div className="lesson__example">
          <CheckedLinks />
        </div>
      </section>
    </article>
  );
}
