/*
  Блок 1.13 · Тема 1: роуты и ссылки — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev → в списке
                  слева «01_routes_and_links.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: у каждого пункта — «Проблема» (код без новой возможности и
  что ломается), «Решение» (одна новая вещь), «Разбор» и «Запомнить».
  Ниже пунктов — живой мини-магазин, собранный из всех решений.

  Слова темы:
    SPA              — Single Page Application: один HTML на всё приложение,
                       экраны меняет JavaScript, а не сервер;
    роутинг          — выбор экрана по адресу;
    роут (route)     — правило «адрес → элемент»: какому пути какой экран;
    Link             — ссылка внутри роутера: меняет путь без перезагрузки
                       страницы;
    NavLink          — Link, который сам знает, активен ли он;
    вложенный маршрут — роут внутри роута: общий каркас (шапка, меню) и
                       сменяемая часть;
    Outlet           — место в каркасе, куда вставляется дочерний экран.
*/
import { useState } from 'react';
import {
  Link,
  MemoryRouter,
  NavLink,
  Outlet,
  Route,
  RouterProvider,
  Routes,
  createMemoryRouter,
  useLocation,
} from 'react-router';
import './lab.css';

// ------------------------------------------------------------
// 1. Проблема: экран выбирается state'ом
// ------------------------------------------------------------
// Два экрана переключаются одной переменной:
function StateScreens() {
  const [screen, setScreen] = useState<'catalog' | 'cart'>('catalog');

  return (
    <div className="lab">
      <div className="lab__row">
        <button
          type="button"
          className="lab__button"
          onClick={() => setScreen('catalog')}
        >
          Каталог
        </button>
        <button
          type="button"
          className="lab__button"
          onClick={() => setScreen('cart')}
        >
          Корзина
        </button>
      </div>
      <p className="lab__page">
        {screen === 'catalog' ? 'Каталог: Тостер, Свеча' : 'Корзина: 1 товар'}
      </p>
    </div>
  );
}
// Что ломается:
//   адрес у экранов один и тот же — из адресной строки не видно, где вы;
//   ссылку на «Корзину» не отправить другу: у неё нет своего адреса;
//   F5 после перезагрузки вернёт «Каталог» — state пропал;
//   кнопка «назад» в браузере выйдет со всего приложения, а не на прошлый
//     экран.
// Причина: экран — это состояние (state), а состояние не живёт в адресе.
// Адрес — единственное, что браузер умеет сохранять: в закладки, в
// историю, в ссылку. Значит, текущий экран должен следовать из адреса.

// ------------------------------------------------------------
// 2. Решение: <Routes> и <Route path element>
// ------------------------------------------------------------
// Правила «адрес → элемент» описываем списком роутов, а экран выбирает
// роутер по текущему пути. Путь показывает PathBar — смотрим, как меняется.
function PathBar() {
  const { pathname } = useLocation();
  // useLocation — хук роутера: текущее место, где мы находимся. pathname —
  // часть адреса без домена и query: /catalog, /cart…
  return <p className="lab__message">Текущий путь: {pathname}</p>;
}

const homePage = <p className="lab__page">Главная: добро пожаловать</p>;
const catalogPage = <p className="lab__page">Каталог: Тостер, Свеча</p>;

function RoutesDemo() {
  return (
    // MemoryRouter — роутер, у которого путь живёт в памяти, а не в
    // адресной строке. На стенде он нужен, чтобы примеры не переписывали
    // адрес просмотрщика. В приложении на его месте BrowserRouter — и
    // тогда тот же путь виден в адресной строке браузера.
    <MemoryRouter initialEntries={['/']}>
      <nav className="lab__nav" aria-label="Мини-магазин">
        <Link className="lab__link" to="/">
          Главная
        </Link>
        <Link className="lab__link" to="/catalog">
          Каталог
        </Link>
      </nav>
      <Routes>
        <Route path="/" element={homePage} />
        <Route path="/catalog" element={catalogPage} />
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}
// Разбор — что даёт каждая часть:
//   MemoryRouter — держит текущий путь и умеет его менять. Все роутер-
//     компоненты должны быть внутри него (или BrowserRouter);
//   Routes — выбирает из описаний ниже ОДИН роут, чей path совпал с
//     текущим путём;
//   Route — само правило: path — какому адресу, element — что показать;
//   Link — переход: меняет путь роутера, экран перерисовывается, страница
//     не перезагружается;
//   адрес главной — «/»: открыли приложение — уже главная, без нажатий.
// Запомнить: экран следует из адреса; адрес → <Route path>, экран →
// element; переход — <Link to>.
// Это declarative mode — самый простой режим роутера. Есть и data mode,
// где те же роуты задаются объектом; разбор — в п. 6.

// ------------------------------------------------------------
// 3. `<Link>` вместо `<a>`
// ------------------------------------------------------------
// Проблема — обычная ссылка в SPA:
//   <a href="/catalog">Каталог</a>
// Она говорит браузеру «загрузи этот адрес с сервера»: страница
// перезагружается целиком, приложение стартует заново, state теряется, и
// снова качается весь JS. Вне SPA это правильно, внутри — нет.
// Решение:
//   <Link to="/catalog">Каталог</Link>
// Link перехватывает клик и просит роутер сменить путь — без запроса к
// серверу за новой страницей. Отличие от <a> одно: «to» вместо «href» и
// никакой перезагрузки.
// Разбор:
//   внешние сайты (https://…), скачивание файлов — обычный <a>: это не
//     маршруты вашего приложения;
//   <a href="/catalog"> внутри приложения работал бы по адресу, но с
//     перезагрузкой — именно её и убирает Link;
//   Control/Cmd+клик и «открыть в новой вкладке» у Link тоже работают:
//     он оставляет браузеру поведение обычной ссылки, когда это нужно.
// Запомнить: внутри SPA — только <Link to>; <a href> — для внешних
// адресов.

// ------------------------------------------------------------
// 4. NavLink: активный пункт меню
// ------------------------------------------------------------
// Проблема: в меню нужно подсветить текущий экран. С Link пришлось бы
// сравнивать адрес вручную в каждом пункте. NavLink сравнивает сам.
function NavLinks() {
  return (
    <nav className="lab__nav" aria-label="Мини-магазин">
      <NavLink
        to="/"
        className={({ isActive }) =>
          isActive ? 'lab__link lab__link--active' : 'lab__link'
        }
        end
      >
        Главная
      </NavLink>
      <NavLink
        to="/catalog"
        className={({ isActive }) =>
          isActive ? 'lab__link lab__link--active' : 'lab__link'
        }
      >
        Каталог
      </NavLink>
      <NavLink
        to="/cart"
        className={({ isActive }) =>
          isActive ? 'lab__link lab__link--active' : 'lab__link'
        }
      >
        Корзина
      </NavLink>
    </nav>
  );
}
// Разбор:
//   className у NavLink — функция: роутер передаёт isActive — совпал ли
//     путь пункта с текущим;
//   активному пункту NavLink сам ставит aria-current="page" — для
//     скринридера это «вы здесь» (Блок 1.1);
//   end — «только точное совпадение»: <NavLink to="/catalog"> без него
//     подсвечивался бы и на /catalog/1 — у пункта, у которого есть
//     вложенные адреса, это баг;
//   у «Главной» end стоит для порядка, но на результат не влияет: в
//     React Router 8 путь «/» и так совпадает только с «/» — так записано
//     в описании параметра end;
//   стиль активного пункта — наш класс lab__link--active; не подчёркиваем
//     (в lab.css) — ссылку видно по цвету.
// Запомнить: активный пункт меню — NavLink, не Link; end — когда
// подсветка должна кончаться ровно на этом пути.

function NavLinkDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <NavLinks />
      <Routes>
        <Route path="/" element={homePage} />
        <Route path="/catalog" element={catalogPage} />
        <Route
          path="/cart"
          element={<p className="lab__page">Корзина: 1 товар</p>}
        />
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 5. Вложенные маршруты и <Outlet>
// ------------------------------------------------------------
// Проблема: меню и рамка страницы одинаковы на всех экранах, а контент
// разный. Дублировать меню в каждом элементе — копипаста, которую потом
// чинят в нескольких местах. Решение — маршрут-каркас:
function ShopLayout() {
  return (
    <div className="lab">
      <NavLinks />
      {/* Outlet — дырка в каркасе: сюда вставляется дочерний экран,
          который выбрали вложенные роуты ниже */}
      <Outlet />
    </div>
  );
}
// Один каркас (меню) и три экрана внутри:
//   <Route element={<ShopLayout />}>            ← путь не нужен
//     <Route path="/" element={homePage} />
//     <Route path="/catalog" element={catalogPage} />
//     <Route path="/cart" element={cartPage} />
//   </Route>
// Сравните с п. 2: там меню приходилось бы повторять в каждом элементе
// или держать рядом с <Routes>; здесь меню принадлежит каркасу и
// перерисовывается один раз, а Outlet меняет только содержимое.
// Разбор:
//   у каркаса нет path — он не экран по адресу, а общий родитель: такой
//     роут действует для всех вложенных;
//   дочерние пути — от «/» (абсолютные): /catalog, /cart. Относительные
//     (path="catalog" внутри каркаса с path="/shop") — для любопытных;
//   меню ставим в каркас, рядом с Outlet — стандартная раскладка
//     приложения: шапка / меню сверху, страница под ними.
// Запомнить: общий каркас — роут без path с <Outlet />; дочерние роуты
// вкладываются в него.
function NestedDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/" element={homePage} />
          <Route path="/catalog" element={catalogPage} />
          <Route
            path="/cart"
            element={<p className="lab__page">Корзина: 1 товар</p>}
          />
        </Route>
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 6. Режимы роутера: declarative и data
// ------------------------------------------------------------
// Проблема: в документации React Router v8 маршруты часто показаны
// массивом объектов и <RouterProvider> — не как в п. 2. Возникает
// вопрос: <BrowserRouter> устарел? Документация v8 отвечает: нет. У
// роутера три режима —
//   declarative — <BrowserRouter> + <Routes> (п. 1–5 этого файла);
//   data        — конфиг-объект + <RouterProvider>;
//   framework   — data с плагином Vite, ближе к Next.js.
// Declarative назван самым простым: его берут, когда нужны только
// адреса и ссылки. Data добавляет то, чего в declarative нет: загрузку
// данных до отрисовки экрана (loader), обработку ошибок на уровне роута
// (errorElement), состояние ожидания (useNavigation). Для приложения с
// загрузкой данных документация рекомендует data mode.
// Важное: Link, NavLink, Outlet, useParams работают в обоих режимах
// одинаково — меняется только место, где описан список роутов.

// Решение: те же path и element, что у <Route>, только объектом:
//   const router = createBrowserRouter([
//     { path: '/', element: homePage },
//     { path: '/catalog', element: catalogPage },
//   ]);
//   createRoot(container).render(<RouterProvider router={router} />);

// Каркас — как ShopLayout, но с PathBar: видно, что путь тоже живёт в
// data mode.
function DataModeLayout() {
  return (
    <div className="lab">
      <NavLinks />
      <Outlet />
      <PathBar />
    </div>
  );
}

// На стенде вместо createBrowserRouter — createMemoryRouter: путь живёт
// в памяти и не переписывает адрес просмотрщика. Массив роутов тот же.
const dataRouter = createMemoryRouter(
  [
    {
      element: <DataModeLayout />,
      children: [
        { path: '/', element: homePage },
        { path: '/catalog', element: catalogPage },
        {
          path: '/cart',
          element: <p className="lab__page">Корзина: 1 товар</p>,
        },
      ],
    },
  ],
  { initialEntries: ['/catalog'] },
);

// Разбор:
//   роутер создаётся один раз, вне React: он держит историю и подписки,
//     пересоздавать его на каждой отрисовке нельзя;
//   <RouterProvider router> заменяет <BrowserRouter> + <Routes>: список
//     роутов уже внутри роутера, отдельного <Routes> нет;
//   element в объекте — тот же JSX, что в <Route element>; в документации
//     встретите Component: Root — это то же самое, компонент вместо
//     готового элемента;
//   вложенность — children: у каркаса по-прежнему нет path;
//   loader/errorElement — темы следующих блоков (загрузка данных), здесь
//     только названы как причина выбрать data mode.
// Запомнить: <BrowserRouter> не устарел — это declarative mode; data
// mode — тот же роутер, но конфиг-объект и <RouterProvider>.
function DataModeDemo() {
  return <RouterProvider router={dataRouter} />;
}

// ------------------------------------------------------------
// Страница: пункты и живой магазин
// ------------------------------------------------------------
export default function RoutesAndLinksDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · Роуты и ссылки</h1>
      <p className="lesson__lead">
        Код и разбор — в файле 01_routes_and_links.demo.tsx. Внизу — живой
        магазин: нажимайте пункты меню и следите за строкой «Текущий путь».
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Проблема: экран в state</h2>
        <p className="lesson__text">
          Переключайте экраны — у них один адрес, и путь не меняется.
        </p>
        <div className="lesson__example">
          <StateScreens />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Решение: Routes и Route</h2>
        <p className="lesson__text">
          Адрес выбирает экран. Нажмите ссылки и следите за путём.
        </p>
        <div className="lesson__example">
          <RoutesDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Link вместо a</h2>
        <p className="lesson__text">
          Код «проблемы» и «решения» — в комментариях файла. Живой пример уже
          везде ссылки Link: страница при переходах не перезагружается.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. NavLink: активный пункт</h2>
        <p className="lesson__text">
          Активный пункт — жирный, остальные обычные. Пункт «Главная» активен,
          только когда путь ровно «/».
        </p>
        <div className="lesson__example">
          <NavLinkDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Вложенные роуты и Outlet</h2>
        <p className="lesson__text">
          Меню рисует каркас один раз, под ним меняется экран через Outlet.
        </p>
        <div className="lesson__example">
          <NestedDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          6. Режимы роутера: declarative и data
        </h2>
        <p className="lesson__text">
          Те же экраны, но роуты заданы массивом объектов, а рисует их
          RouterProvider. Ссылки и «Текущий путь» работают как в п. 2–5.
        </p>
        <div className="lesson__example">
          <DataModeDemo />
        </div>
      </section>
    </article>
  );
}
