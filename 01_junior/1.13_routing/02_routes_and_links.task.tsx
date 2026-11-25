/*
  Блок 1.13 · Тема 1: роуты и ссылки — практика

  Как решать: пишите на местах // YOUR CODE HERE.
  Задание решено, когда на странице у него ✓, а npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev → в списке
                  слева «02_routes_and_links.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 01_routes_and_links.demo.tsx.
  Карта (задание ← пункт demo): з.1 ← п. 2; з.2 ← п. 2; з.3 ← п. 3;
  з.4 ← п. 4; з.5 ← п. 5; з.6 ← п. 2–5; з.7 ← п. 6; з.8 ← п. 6.
  Ярусы: задания 1–5 — база; 6 и 7 — (сложнее), необязательные;
  8 — (ревью-вопрос).

  Проверка (check.tsx) кликает по ссылкам и снимает то же, что видно на
  стенде: строку «Текущий путь», подпись экрана, активный пункт меню и
  число меню. ✗ пишет, что ожидалось и что получилось.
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
import type { RouteObject } from 'react-router';
import { checkRoutes } from './check';

// Экраны мини-магазина — одинаковые во всех заданиях
const homePage = <p className="lab__page">Главная: добро пожаловать</p>;
const catalogPage = <p className="lab__page">Каталог: Тостер, Свеча</p>;
const cartPage = <p className="lab__page">Корзина: 1 товар</p>;

function PathBar() {
  const { pathname } = useLocation();
  return <p className="lab__message">Текущий путь: {pathname}</p>;
}

// ============================================================
// ЗАДАНИЕ 1 (п. 1 и 2): Раньше экран выбирался state'ом, и из адреса не
// было видно, где вы. Меню уже на ссылках, а роутов нет вовсе: под ним
// нет ни <Routes>, ни <Route>. Опишите два роута: адрес «/» → Главная,
// адрес «/cart» → Корзина.
// ✓ — после клика «Корзина»: путь /cart и «Корзина: 1 товар».
// ============================================================
function Task1App() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <nav className="lab__nav" aria-label="Задание 1">
        <Link className="lab__link" to="/">
          Главная
        </Link>
        <Link className="lab__link" to="/cart">
          Корзина
        </Link>
      </nav>
      <Routes>
        <Route path="/" element={homePage} />
        <Route path="/cart" element={cartPage} />
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}
const task1 = checkRoutes('Задание 1', <Task1App />, ['Корзина'], {
  path: '/cart',
  text: 'Корзина: 1 товар',
});

// ============================================================
// ЗАДАНИЕ 2 (п. 2): Роуты на месте, а пункт «Корзина» никуда не ведёт:
// в его адресе опечатка. Исправьте в самом коде значение '/carts'.
// ✓ — после клика «Корзина»: путь /cart и «Корзина: 1 товар».
// ============================================================
function Task2App() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <nav className="lab__nav" aria-label="Задание 2">
        <Link className="lab__link" to="/">
          Главная
        </Link>
        <Link className="lab__link" to="/cart">
          Корзина
        </Link>
      </nav>
      <Routes>
        <Route path="/" element={homePage} />
        <Route path="/cart" element={cartPage} />
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}
const task2 = checkRoutes('Задание 2', <Task2App />, ['Корзина'], {
  path: '/cart',
  text: 'Корзина: 1 товар',
});

// ============================================================
// ЗАДАНИЕ 3 (п. 3): Пункт «Каталог» — обычная ссылка <a href>. Внутри
// приложения она перезагружает страницу. Замените её на <Link to>.
// ✓ — после клика «Каталог»: путь /catalog и «Каталог: Тостер, Свеча».
// ============================================================
function Task3App() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <nav className="lab__nav" aria-label="Задание 3">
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
const task3 = checkRoutes('Задание 3', <Task3App />, ['Каталог'], {
  path: '/catalog',
  text: 'Каталог: Тостер, Свеча',
});

// ============================================================
// ЗАДАНИЕ 4 (п. 4): В меню нужно подсветить текущий экран: активный
// пункт — класс lab__link--active (в lab.css он жирный). Все пункты —
// Link; переделайте их в NavLink. Осторожно с «Главной»: без end «/»
// совпадает с началом любого пути.
// ✓ — после клика «Каталог» активен только «Каталог», и он помечен для
// скринридера (aria-current).
// ============================================================
function Task4App() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <nav className="lab__nav" aria-label="Задание 4">
        <NavLink
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
          to="/"
        >
          Главная
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
          to="/catalog"
        >
          Каталог
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
          to="/cart"
        >
          Корзина
        </NavLink>
      </nav>
      <Routes>
        <Route path="/" element={homePage} />
        <Route path="/catalog" element={catalogPage} />
        <Route path="/cart" element={cartPage} />
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}
const task4 = checkRoutes('Задание 4', <Task4App />, ['Каталог'], {
  path: '/catalog',
  text: 'Каталог: Тостер, Свеча',
  active: 'Каталог',
});

// ============================================================
// ЗАДАНИЕ 5 (п. 5): Меню нарисовано только внутри экрана Главной: ушли
// на «Каталог» — меню пропало. Сделайте маршрут-каркас: меню с <Outlet>
// общее для всех экранов. Экраны и пути не меняйте.
// ✓ — после клика «Каталог»: путь /catalog, «Каталог: Тостер, Свеча» и
// одно меню на странице.
// ============================================================
function ShopLayout() {
  return (
    <div className="lab">
      <ShopMenu />

      <Outlet />
    </div>
  );
}

function ShopMenu() {
  return (
    <nav className="lab__nav" aria-label="Задание 5">
      <Link className="lab__link" to="/">
        Главная
      </Link>
      <Link className="lab__link" to="/catalog">
        Каталог
      </Link>
    </nav>
  );
}

function Task5App() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/" element={homePage} />
          <Route path="/catalog" element={catalogPage} />
        </Route>
      </Routes>
      <PathBar />
    </MemoryRouter>
  );
}
const task5 = checkRoutes('Задание 5', <Task5App />, ['Каталог'], {
  path: '/catalog',
  text: 'Каталог: Тостер, Свеча',
  navs: 1,
});

// ============================================================
// ЗАДАНИЕ 6 (сложнее; п. 2–5): Соберите приложение с нуля: каркас с меню
// (NavLink с активным пунктом), <Outlet>, роуты «/», «/catalog», «/cart»
// и PathBar под каркасом. Приложение открывается на «/cart».
// ✓ — на /cart: «Корзина: 1 товар», активна «Корзина», меню одно; после
// клика «Главная»: путь /, «Главная: добро пожаловать», активна «Главная».
// ============================================================
function Layout() {
  return (
    <div className="app">
      <nav className="navigation">
        <NavLink to="/" end>
          Главная
        </NavLink>
        <NavLink to="/catalog">Каталог</NavLink>
        <NavLink to="/cart">Корзина</NavLink>
      </nav>

      <main>
        <Outlet />
      </main>

      <PathBar />
    </div>
  );
}

function Task6App() {
  return (
    <MemoryRouter initialEntries={['/cart']}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={homePage} />
          <Route path="catalog" element={catalogPage} />
          <Route path="cart" element={cartPage} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
const task6 = checkRoutes(
  'Задание 6',
  <Task6App />,
  ['Главная'],
  [
    { path: '/cart', text: 'Корзина: 1 товар', active: 'Корзина', navs: 1 },
    { path: '/', text: 'Главная: добро пожаловать', active: 'Главная' },
  ],
);

// ============================================================
// ЗАДАНИЕ 7 (сложнее; п. 6): Та же витрина, но в data mode: каркас,
// меню и PathBar готовы, не хватает самих роутов — массив объектов
// вместо <Routes>. Опишите в массиве каркас с children: «/» → Главная,
// «/catalog» → Каталог.
// ✓ — на «/» активна «Главная»; после клика «Каталог»: путь /catalog,
// «Каталог: Тостер, Свеча», активен «Каталог».
// ============================================================
function DataLayout() {
  return (
    <div className="lab">
      <nav className="lab__nav" aria-label="Задание 7">
        <NavLink
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
          end
          to="/"
        >
          Главная
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
          to="/catalog"
        >
          Каталог
        </NavLink>
      </nav>
      <Outlet />
      <PathBar />
    </div>
  );
}

const task7Routes: RouteObject[] = [
  {
    element: <DataLayout />,
    children: [
      { path: '/', element: homePage },
      { path: '/catalog', element: catalogPage },
    ],
  },
];

function Task7App() {
  // Роутер — один на этот экран: инициализатор useState выполняется при
  // первом рендере и больше не запускается. В приложении его создают
  // вне React (п. 6 demo); здесь — при рендере, чтобы витрина каждый раз
  // открывалась с «/». Пустой массив createMemoryRouter не принимает,
  // пока роутов нет — вместо витрины подпись.
  const [router] = useState(() =>
    task7Routes.length > 0
      ? createMemoryRouter(task7Routes, { initialEntries: ['/'] })
      : null,
  );
  return router ? (
    <RouterProvider router={router} />
  ) : (
    <p className="lab__page">Роуты не описаны</p>
  );
}
const task7 = checkRoutes(
  'Задание 7',
  <Task7App />,
  ['Каталог'],
  [
    { path: '/', text: 'Главная: добро пожаловать', active: 'Главная' },
    { path: '/catalog', text: 'Каталог: Тостер, Свеча', active: 'Каталог' },
  ],
);

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, без кода; п. 6): В PR пришло: «Переходим на
// createBrowserRouter и loader, чтобы данные грузились до экрана».
// Коллега спрашивает: «У нас же и так ссылки работают — зачем?».
// Одной-двумя фразами: что даёт data mode и устарел ли <BrowserRouter>?
// ============================================================
/*
  Ответ (что даёт data mode и устарел ли BrowserRouter):

  Data mode (createBrowserRouter + loader) позволяет загружать данные до рендера экрана, убирая useEffect-запросы и давая единый поток «loader → компонент» с обработкой ошибок и pending-состояний. При этом сам <BrowserRouter> не устарел — это «декларативный» режим, который просто не поддерживает эти data-API
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function RoutesAndLinksTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">02 · Роуты и ссылки — задания</h1>
      <p className="lesson__lead">
        ✓ — клики и переходы совпали с ожидаемыми, ✗ — под заданием видно, что
        ожидалось и что получилось. Задание 8 — письменное, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
    </article>
  );
}
