/*
  Блок 1.13 · Тема 3: навигация и защита маршрутов — практика

  Как решать: пишите на местах // YOUR CODE HERE и меняйте код, который
  задание называет неверным.
  Задание решено, когда на странице у него ✓, а npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev → в списке
                  слева «06_navigation_and_guards.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 05_navigation_and_guards.demo.tsx.
  Карта (задание ← пункт demo): з.1 и з.2 ← п. 1; з.3 ← п. 2; з.4 ← п. 3;
  з.5 ← п. 4; з.6 ← п. 5; з.7 ← п. 2 и 3; з.8 ← п. 1; з.9 ← п. 2 и 4.
  Ярусы: задания 1–6 — база; 7 и 8 — (сложнее), необязательные;
  9 — (ревью-вопрос).

  Проверка (check.tsx) кликает кнопки и ссылки и снимает то же, что видно
  на стенде: строку «Текущий адрес», экран `.lab__page`, число меню (nav).
  ✗ пишет, что ожидалось и что получилось.
*/
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Link,
  MemoryRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router';
import { checkRoutes } from './check';
import './lab.css';

// Товары и категории — те же данные, что в demo 05
type Product = {
  id: number;
  title: string;
  price: number;
};

const products: Product[] = [
  { id: 1, title: 'Тостер', price: 2000 },
  { id: 2, title: 'Свеча', price: 300 },
  { id: 3, title: 'Плед', price: 1200 },
];

// Строка «Текущий адрес»: по ней проверка видит, куда ушёл переход
function AddressBar() {
  const { pathname, search } = useLocation();
  return (
    <p className="lab__message">
      Текущий адрес: {pathname}
      {search}
    </p>
  );
}

// ============================================================
// ЗАДАНИЕ 1 (п. 1): Кнопка «Оформить заказ» ничего не делает. Уйдите из
// обработчика на /checkout — адрес и экран должны смениться.
// ✓ — после клика: путь /checkout и экран «Оформление заказа».
// ============================================================
function Task1Cart() {
  const navigate = useNavigate();

  return (
    <div className="lab">
      <button
        type="button"
        className="lab__button"
        onClick={() => {
          navigate('/checkout');
        }}
      >
        Оформить заказ
      </button>
    </div>
  );
}

function Task1App() {
  return (
    <MemoryRouter initialEntries={['/cart']}>
      <Routes>
        <Route path="/cart" element={<Task1Cart />} />
        <Route
          path="/checkout"
          element={<p className="lab__page">Оформление заказа</p>}
        />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task1 = checkRoutes('Задание 1', <Task1App />, ['Оформить заказ'], {
  path: '/checkout',
  text: 'Оформление заказа',
});

// ============================================================
// ЗАДАНИЕ 2 (п. 1): Кнопка «Назад» ничего не делает. Верните
// пользователя на шаг назад — туда, откуда он пришёл, не зная адреса.
// ✓ — после клика: путь /catalog и экран «Каталог».
// ============================================================
function Task2Cart() {
  const navigate = useNavigate();

  return (
    <div className="lab">
      <button
        type="button"
        className="lab__button"
        onClick={() => {
          navigate(-1);
        }}
      >
        Назад
      </button>
    </div>
  );
}

function Task2App() {
  return (
    <MemoryRouter initialEntries={['/catalog', '/cart']}>
      <Routes>
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
        <Route path="/cart" element={<Task2Cart />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task2 = checkRoutes('Задание 2', <Task2App />, ['Назад'], {
  path: '/catalog',
  text: 'Каталог',
});

// ============================================================
// ЗАДАНИЕ 3 (п. 2): Адрес /catalog/99 — такого товара нет. Вместо
// «Товар не найден» отправьте пользователя в каталог так, чтобы кнопка
// «назад» не возвращала его на битый адрес.
// ✓ — на /catalog/99 сразу: путь /catalog и экран «Выберите товар».
// ============================================================
function Task3Product() {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));
  if (!product) {
    return <Navigate to={'/catalog'} replace />;
  }
  return (
    <p className="lab__page">
      {product.title} — {product.price} ₽
    </p>
  );
}

function Task3App() {
  return (
    <MemoryRouter initialEntries={['/catalog/99']}>
      <Routes>
        <Route
          path="/catalog"
          element={<p className="lab__page">Выберите товар</p>}
        />
        <Route path="/catalog/:id" element={<Task3Product />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task3 = checkRoutes('Задание 3', <Task3App />, [], {
  path: '/catalog',
  text: 'Выберите товар',
});

// ============================================================
// ЗАДАНИЕ 4 (п. 3): Приложение открыто на /nope — такого адреса нет, и
// экран пуст. Добавьте роут-ловушку так, чтобы страница «не найдено»
// открылась внутри каркаса с меню (компонент NotFound готов).
// ✓ — на /nope: путь /nope, экран «Страница не найдена: /nope», меню (nav)
// одно.
// ============================================================
function Task4Layout() {
  return (
    <div className="lab">
      <nav className="lab__nav" aria-label="Разделы">
        <Link className="lab__link" to="/catalog">
          Каталог
        </Link>
        <Link className="lab__link" to="/cart">
          Корзина
        </Link>
      </nav>
      <Outlet />
    </div>
  );
}

function Task4NotFound() {
  const { pathname } = useLocation();
  return <p className="lab__page">Страница не найдена: {pathname}</p>;
}

function Task4App() {
  return (
    <MemoryRouter initialEntries={['/nope']}>
      <Routes>
        <Route element={<Task4Layout />}>
          <Route
            path="/catalog"
            element={<p className="lab__page">Каталог</p>}
          />
          <Route path="/cart" element={<p className="lab__page">Корзина</p>} />
          <Route path="*" element={<Task4NotFound />} />
        </Route>
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task4 = checkRoutes('Задание 4', <Task4App />, [], {
  path: '/nope',
  text: 'Страница не найдена: /nope',
  navs: 1,
});

// ============================================================
// ЗАДАНИЕ 5 (п. 4): Адрес /orders открыт без входа — сейчас видны заказы.
// Закройте маршрут проверкой: не вошли — на /login.
// ✓ — на /orders без входа: путь /login и экран «Вход».
// ============================================================
function Task5Protected({
  loggedIn,
  children,
}: {
  loggedIn: boolean;
  children: ReactNode;
}) {
  // YOUR CODE HERE: вошли — рисуем children; не вошли — отправляем на /login
  return loggedIn ? children : <Navigate to={'/login'} replace />;
}

function Task5Orders() {
  return <p className="lab__page">Мои заказы: 2</p>;
}

function Task5Login() {
  return <p className="lab__page">Вход</p>;
}

function Task5App() {
  const [loggedIn] = useState(false);

  return (
    <MemoryRouter initialEntries={['/orders']}>
      <Routes>
        <Route
          path="/orders"
          element={
            <Task5Protected loggedIn={loggedIn}>
              <Task5Orders />
            </Task5Protected>
          }
        />
        <Route path="/login" element={<Task5Login />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task5 = checkRoutes('Задание 5', <Task5App />, [], {
  path: '/login',
  text: 'Вход',
});

// ============================================================
// ЗАДАНИЕ 6 (п. 5): Адрес /orders открыт без входа, проверка уже
// отправляет на /login. Но после «Войти» пользователь оказывается на
// каталоге, а шёл он в заказы. Верните его туда, куда он шёл.
// ✓ — на /orders: после клика «Войти» путь /orders и экран «Мои заказы: 2».
// ============================================================
function Task6Protected({
  loggedIn,
  children,
}: {
  loggedIn: boolean;
  children: ReactNode;
}) {
  const location = useLocation();
  return loggedIn ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
}

function Task6Orders() {
  return <p className="lab__page">Мои заказы: 2</p>;
}

function Task6Login({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  // YOUR CODE HERE: возьмите адрес из state перехода; если его нет —
  // '/catalog'
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/catalog';

  function handleLogin() {
    onLogin();
    navigate(from, { replace: true });
  }

  return (
    <div className="lab">
      <button type="button" className="lab__button" onClick={handleLogin}>
        Войти
      </button>
    </div>
  );
}

function Task6App() {
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <MemoryRouter initialEntries={['/orders']}>
      <Routes>
        <Route
          path="/orders"
          element={
            <Task6Protected loggedIn={loggedIn}>
              <Task6Orders />
            </Task6Protected>
          }
        />
        <Route
          path="/login"
          element={<Task6Login onLogin={() => setLoggedIn(true)} />}
        />
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task6 = checkRoutes('Задание 6', <Task6App />, ['Войти'], {
  path: '/orders',
  text: 'Мои заказы: 2',
});

// ============================================================
// ЗАДАНИЕ 7 (сложнее; п. 2 и 3): Соберите приложение: каркас с меню
// (Каталог, Корзина) и <Outlet />, каталог со ссылками на товары,
// страница товара /catalog/:id, роут-ловушка. Каркас, каталог, 404 и
// AddressBar готовы; на странице товара не хватает редиректа, а в
// приложении — роутов. Приложение открыто на /catalog.
// ✓ — на /catalog: «Товары: Тостер, Свеча, Плед»; после клика «Свеча»:
// путь /catalog/2 и «Свеча — 300 ₽».
// ============================================================
function Task7Layout() {
  return (
    <div className="lab">
      <nav className="lab__nav" aria-label="Разделы">
        <Link className="lab__link" to="/catalog">
          Каталог
        </Link>
        <Link className="lab__link" to="/cart">
          Корзина
        </Link>
      </nav>
      <Outlet />
      <AddressBar />
    </div>
  );
}

function Task7Catalog() {
  return (
    <div className="lab">
      <nav className="lab__nav" aria-label="Товары">
        {products.map((product) => (
          <Link
            key={product.id}
            className="lab__link"
            to={`/catalog/${product.id}`}
          >
            {product.title}
          </Link>
        ))}
      </nav>
      <p className="lab__page">
        Товары: {products.map((product) => product.title).join(', ')}
      </p>
    </div>
  );
}

function Task7Product() {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));
  if (!product) {
    return <Navigate to="/catalog" replace />;
  }
  return (
    <p className="lab__page">
      {product.title} — {product.price} ₽
    </p>
  );
}

function Task7NotFound() {
  const { pathname } = useLocation();
  return <p className="lab__page">Страница не найдена: {pathname}</p>;
}

function Task7App() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Routes>
        <Route element={<Task7Layout />}>
          <Route path="/catalog" element={<Task7Catalog />} />
          <Route path="/catalog/:id" element={<Task7Product />} />
          <Route path="*" element={<Task7NotFound />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
const task7 = checkRoutes(
  'Задание 7',
  <Task7App />,
  ['Свеча'],
  [
    { path: '/catalog', text: 'Товары: Тостер, Свеча, Плед' },
    { path: '/catalog/2', text: 'Свеча — 300 ₽' },
  ],
);

// ============================================================
// ЗАДАНИЕ 8 (сложнее; п. 1): Оформили заказ — уходим в корзину, но
// «назад» не должна возвращать на форму оформления: она уже не нужна.
// Затем кнопка «Назад» в корзине возвращает в каталог.
// ✓ — шаги: /checkout; после «Оформить заказ» — /cart и «Корзина: 1
// товар»; после «Назад» — /catalog и «Каталог».
// ============================================================
function Task8Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from: string } | null)?.from ?? '/cart';

  return (
    <div className="lab">
      <button
        type="button"
        className="lab__button"
        onClick={() => {
          // Уйдите в /cart так, чтобы «назад» вела в каталог
          navigate(from, { replace: true });
        }}
      >
        Оформить заказ
      </button>
    </div>
  );
}

function Task8Cart() {
  const navigate = useNavigate();

  return (
    <div className="lab">
      <p className="lab__page">Корзина: 1 товар</p>
      <button
        type="button"
        className="lab__button"
        onClick={() => {
          // Шаг назад — туда, откуда пришли
          navigate(-1);
        }}
      >
        Назад
      </button>
    </div>
  );
}

function Task8App() {
  return (
    <MemoryRouter initialEntries={['/catalog', '/checkout']}>
      <Routes>
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
        <Route path="/checkout" element={<Task8Checkout />} />
        <Route path="/cart" element={<Task8Cart />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task8 = checkRoutes(
  'Задание 8',
  <Task8App />,
  ['Оформить заказ', 'Назад'],
  [
    { path: '/checkout' },
    { path: '/cart', text: 'Корзина: 1 товар' },
    { path: '/catalog', text: 'Каталог' },
  ],
);

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода; п. 2 и 4): В PR пришло:
// «Закрытую страницу защитил эффектом»:
//
//   function Protected({ loggedIn, children }) {
//     const navigate = useNavigate();
//     useEffect(() => {
//       if (!loggedIn) navigate('/login');
//     }, [loggedIn, navigate]);
//     return loggedIn ? children : null;
//   }
//
// Что увидит пользователь без входа и почему проверку делают в отрисовке
// (<Navigate>), а не в useEffect? Одной-двумя фразами.
// ============================================================
/*
  Ответ (что увидит пользователь и почему не эффект):

  Пользователь без входа увидит пустоту/мигание пустой страницы, а редирект произойдёт только после отрисовки — в useEffect. Поэтому проверку делают в рендере через <Navigate>: редирект срабатывает сразу, без мигания и без риска показать защищённый контент.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function NavigationTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">
        06 · Навигация и защита маршрутов — задания
      </h1>
      <p className="lesson__lead">
        ✓ — адрес, экран и меню совпали с ожидаемыми, ✗ — под заданием видно,
        что ожидалось и что получилось. Задание 9 — письменное, в файле.
      </p>
      {task1}
      {task2}
      {task3}
      {task4}
      {task5}
      {task6}
      {task7}
      {task8}
    </article>
  );
}
