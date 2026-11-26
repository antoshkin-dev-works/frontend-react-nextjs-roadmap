/*
  Блок 1.13 · Тема 3: навигация и защита маршрутов — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev → в списке
                  слева «05_navigation_and_guards.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: у каждого пункта — «Проблема» (код без новой возможности и
  что ломается), «Решение» (одна новая вещь), «Разбор» и «Запомнить».
  Ниже пунктов — живой магазин со входом и закрытым разделом.

  Слова темы:
    useNavigate   — хук роутера: возвращает функцию перехода по адресу из
                    кода (после действия);
    <Navigate>    — компонент-редирект: при отрисовке меняет адрес;
    replace       — переход занимает место текущей записи истории, а не
                    добавляет новую;
    защита маршрута (guard) — проверка перед показом экрана: пускать или
                    отправить на вход;
    404-роут      — роут path="*": любой адрес, которого нет среди роутов.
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
import './lab.css';

// Товары — те же данные, что в demo 03
type Product = {
  id: number;
  title: string;
  price: number;
  category: 'tech' | 'decor';
};

const products: Product[] = [
  { id: 1, title: 'Тостер', price: 2000, category: 'tech' },
  { id: 2, title: 'Свеча', price: 300, category: 'decor' },
  { id: 3, title: 'Плед', price: 1200, category: 'decor' },
];

// Строка «Текущий адрес»: путь вместе с query — видно, куда ушёл переход
function AddressBar() {
  const { pathname, search } = useLocation();
  return (
    <p className="lab__message">
      Текущий адрес: {pathname}
      {search}
    </p>
  );
}

// ------------------------------------------------------------
// 1. Перейти из кода — useNavigate
// ------------------------------------------------------------
// Проблема: после оформления заказа надо уйти в корзину. «Оформить
// заказ» — действие, а не ссылка: обёрнутая в <Link> кнопка выглядит как
// переход, и Ctrl+клик откроет корзину в новой вкладке, а заказ не
// оформится.
function CheckoutByLink() {
  return (
    <div className="lab">
      <Link className="lab__link" to="/cart">
        Оформить заказ
      </Link>
      <p className="lab__message">
        Ctrl+клик по ссылке открывает /cart в новой вкладке — заказ пропущен
      </p>
    </div>
  );
}
// Ссылке нужен роутер вокруг — даже если это пример «как не надо»
function CheckoutByLinkDemo() {
  return (
    <MemoryRouter initialEntries={['/checkout']}>
      <CheckoutByLink />
      <AddressBar />
    </MemoryRouter>
  );
}
// Решение — переход из обработчика: useNavigate возвращает функцию
// navigate, которая меняет адрес без перезагрузки.
//   const navigate = useNavigate();
//   onClick={() => navigate('/cart')}
function CheckoutPage() {
  const navigate = useNavigate();
  return (
    <div className="lab">
      <button
        type="button"
        className="lab__button"
        onClick={() => navigate('/cart')}
      >
        Оформить заказ
      </button>
    </div>
  );
}
// Разбор:
//   navigate('/cart') — то же, что переход по ссылке: адрес меняется,
//     роутер рисует экран /cart, страница не перезагружается;
//   зовём в обработчике: в теле компонента переход случился бы при каждой
//     отрисовке (её в StrictMode две — demo 01, п. 4);
//   navigate(-1) — как кнопка «назад» в браузере: вернуться туда, откуда
//     пришли, не зная адреса;
//   ссылку оставляют там, где она и есть ссылка: переход по ней — смысл
//     разметки; действие — кнопка.
// Запомнить: переход из кода — useNavigate(), вызов в обработчике, а не в
// отрисовке.

function CheckoutDemo() {
  return (
    <MemoryRouter initialEntries={['/checkout']}>
      <Routes>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route
          path="/cart"
          element={<p className="lab__page">Корзина: 1 товар</p>}
        />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 2. Редирект в отрисовке — <Navigate>
// ------------------------------------------------------------
// Проблема: адрес /catalog/99 — товара нет. Экран пишет «Товар не найден»
// и остаётся на битом адресе: F5 — снова «не найден», ссылку не отправить.
function ProductPageWithMessage() {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));
  if (!product) {
    return <p className="lab__page">Товар не найден</p>;
  }
  return (
    <p className="lab__page">
      {product.title} — {product.price} ₽
    </p>
  );
}
// Решение — вернуть компонент <Navigate>: он сам меняет адрес на /catalog,
// как только его отрисовали.
//   if (!product) return <Navigate to="/catalog" replace />;
function ProductPageWithRedirect() {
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
// Разбор:
//   <Navigate> — компонент, а не вызов: в отрисовке он ничего не делает,
//     а объявляет «этот экран здесь не живёт»; переход выполняет роутер
//     после отрисовки;
//   поэтому его можно вернуть из условия — в отличие от navigate(),
//     который в отрисовке был бы побочным эффектом;
//   replace — переход занимает место текущей записи истории: «назад» из
//     /catalog не вернёт /catalog/99 (без replace вернул бы — и снова
//     редирект);
//   выбор тот же, что в п. 1: решение в отрисовке — <Navigate>, решение в
//     обработчике — navigate().
// Запомнить: редирект из отрисовки — <Navigate to="…" replace />.

function RedirectDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog/99']}>
      <Routes>
        <Route
          path="/catalog"
          element={<p className="lab__page">Выберите товар</p>}
        />
        <Route path="/catalog/:id" element={<ProductPageWithRedirect />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 3. Неизвестный адрес — роут path="*"
// ------------------------------------------------------------
// Проблема: в приложении есть только /catalog и /cart. Адрес /nope не
// совпал ни с одним роутом — на экране пусто, и непонятно, жив ли сайт.
function KnownRoutesOnly() {
  return (
    <MemoryRouter initialEntries={['/nope']}>
      <Routes>
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
        <Route path="/cart" element={<p className="lab__page">Корзина</p>} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
// Решение — роут-ловушка path="*": он совпадает с любым адресом, которого
// не покрыли более точные роуты.
//   <Route path="*" element={<NotFoundPage />} />
function NotFoundPage() {
  const { pathname } = useLocation();
  return <p className="lab__page">Страница не найдена: {pathname}</p>;
}
// Разбор:
//   «*» — любой остаток пути, включая вложенные сегменты; роутер выбирает
//     самый точный шаблон, поэтому /catalog по-прежнему попадает в свой
//     роут, а «*» ловит только остальное;
//   пишут его последним — не потому, что порядок решает (решает
//     точность), а чтобы читалось: конкретные адреса, потом «всё
//     остальное»;
//   в 404 полезно показать сам адрес: пользователь видит опечатку, а
//     разработчик — что искать;
//   «*» можно поставить внутрь каркаса: тогда 404 откроется с меню, а не
//     вместо всего приложения.
// Запомнить: неизвестный адрес ловит роут path="*", лучше внутри каркаса.

function NotFoundDemo() {
  return (
    <MemoryRouter initialEntries={['/nope']}>
      <Routes>
        <Route element={<SimpleLayout />}>
          <Route
            path="/catalog"
            element={<p className="lab__page">Каталог</p>}
          />
          <Route path="/cart" element={<p className="lab__page">Корзина</p>} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

function SimpleLayout() {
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

// ------------------------------------------------------------
// 4. Закрытый маршрут — проверка в элементе роута
// ------------------------------------------------------------
// Проблема: «Мои заказы» видны только вошедшим, но адрес /orders роут
// отдаёт всем: ни ссылка, ни закладка, ни кнопка «назад» не спрашивают,
// вошли ли вы.
function Protected({
  loggedIn,
  children,
}: {
  loggedIn: boolean;
  children: ReactNode;
}) {
  return loggedIn ? children : <Navigate to="/login" replace />;
}
// Решение — обернуть закрытый экран проверкой: не вошли — <Navigate> на
// вход (п. 2), вошли — сам экран.
//   <Route
//     path="/orders"
//     element={
//       <Protected loggedIn={loggedIn}>
//         <OrdersPage />
//       </Protected>
//     }
//   />
function OrdersPage() {
  return <p className="lab__page">Мои заказы: 2 — Тостер, Свеча</p>;
}
// Разбор:
//   проверка стоит в элементе роута, поэтому срабатывает на любой способ
//     открыть /orders: ссылка, закладка, кнопка «назад», прямой ввод;
//   не вошли — видим вход: <Navigate to="/login">, а не пустоту и не
//     «403»;
//   проверка одна на все закрытые экраны: обернули — закрыли; копировать
//     её в каждый экран не надо;
//   loggedIn в демо — state родителя; в приложении он приходит из
//     контекста или сервера (иначе F5 «разлогинит» — это тема Блока 1.15);
//   куда вернуться после входа, проверка ещё не знает — это п. 5.
// Запомнить: закрытый экран проверяет вход в своём элементе роута и
// отдаёт <Navigate> на вход.

// Вход, который после успеха всегда уводит на каталог
function LoginToCatalog({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="lab">
      <button
        type="button"
        className="lab__button"
        onClick={() => {
          onLogin();
          navigate('/catalog');
        }}
      >
        Войти
      </button>
    </div>
  );
}

function GuardDemo() {
  const [loggedIn, setLoggedIn] = useState(false);
  return (
    <MemoryRouter initialEntries={['/orders']}>
      <Routes>
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
        <Route
          path="/orders"
          element={
            <Protected loggedIn={loggedIn}>
              <OrdersPage />
            </Protected>
          }
        />
        <Route
          path="/login"
          element={<LoginToCatalog onLogin={() => setLoggedIn(true)} />}
        />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 5. После входа — туда, куда шли
// ------------------------------------------------------------
// Проблема: открыли /orders, вошли — и оказались на каталоге: вход не
// знает, откуда пришли. Приходится искать «Мои заказы» заново.
// Решение — проверка запоминает адрес в state перехода, а вход возвращает
// туда:
//   <Navigate to="/login" state={{ from: location.pathname }} replace />
//   navigate(from, { replace: true });
function ProtectedFrom({
  loggedIn,
  children,
}: {
  loggedIn: boolean;
  children: ReactNode;
}) {
  const location = useLocation();
  if (loggedIn) return children;
  return <Navigate to="/login" state={{ from: location.pathname }} replace />;
}

function LoginBack({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Адрес, куда шли; при прямом открытии /login его нет — на каталог
  const from = (location.state as { from?: string } | null)?.from ?? '/catalog';
  return (
    <div className="lab">
      <button
        type="button"
        className="lab__button"
        onClick={() => {
          onLogin();
          navigate(from, { replace: true });
        }}
      >
        Войти
      </button>
    </div>
  );
}
// Разбор:
//   state — данные перехода, не часть адреса: в строке их не видно, читает
//     их useLocation().state;
//   проверка кладёт туда путь, который закрывала: /orders;
//   вход берёт from; если state нет (адрес /login открыли напрямую),
//     остаётся /catalog;
//   navigate(from, { replace: true }) — вход занял место /login в
//     истории: «назад» из /orders не вернёт форму входа, на которой уже
//     вошли.
// Запомнить: куда шли — в state перехода; после входа —
// navigate(from, { replace: true }).

function GuardFromDemo() {
  const [loggedIn, setLoggedIn] = useState(false);
  return (
    <MemoryRouter initialEntries={['/orders']}>
      <Routes>
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
        <Route
          path="/orders"
          element={
            <ProtectedFrom loggedIn={loggedIn}>
              <OrdersPage />
            </ProtectedFrom>
          }
        />
        <Route
          path="/login"
          element={<LoginBack onLogin={() => setLoggedIn(true)} />}
        />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// Живой магазин: каталог, закрытые заказы, вход и 404
// ------------------------------------------------------------
function ShopMenu() {
  return (
    <nav className="lab__nav" aria-label="Разделы">
      <Link className="lab__link" to="/catalog">
        Каталог
      </Link>
      <Link className="lab__link" to="/orders">
        Мои заказы
      </Link>
    </nav>
  );
}

function ShopCatalog() {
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

function ShopLayout() {
  return (
    <div className="lab">
      <ShopMenu />
      <Outlet />
      <AddressBar />
    </div>
  );
}

function ShopDemo() {
  const [loggedIn, setLoggedIn] = useState(false);
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/catalog" element={<ShopCatalog />} />
          <Route path="/catalog/:id" element={<ProductPageWithRedirect />} />
          <Route
            path="/orders"
            element={
              <ProtectedFrom loggedIn={loggedIn}>
                <OrdersPage />
              </ProtectedFrom>
            }
          />
          <Route
            path="/login"
            element={<LoginBack onLogin={() => setLoggedIn(true)} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// Страница: пункты и живой магазин
// ------------------------------------------------------------
export default function NavigationDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">05 · Навигация и защита маршрутов</h1>
      <p className="lesson__lead">
        Код и разбор — в файле 05_navigation_and_guards.demo.tsx. Внизу — живой
        магазин: заказы закрыты, вход возвращает туда, куда шли.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Переход из кода</h2>
        <p className="lesson__text">
          Слева — действие в виде ссылки; справа — кнопка, которая сначала
          работает, потом уходит в корзину. Смотрите «Текущий адрес».
        </p>
        <div className="lesson__example">
          <CheckoutByLinkDemo />
        </div>
        <div className="lesson__example">
          <CheckoutDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Редирект в отрисовке</h2>
        <p className="lesson__text">
          Адрес открыт с несуществующим товаром /catalog/99: второй пример сам
          уводит в каталог.
        </p>
        <div className="lesson__example">
          <MemoryRouter initialEntries={['/catalog/99']}>
            <Routes>
              <Route
                path="/catalog"
                element={<p className="lab__page">Выберите товар</p>}
              />
              <Route path="/catalog/:id" element={<ProductPageWithMessage />} />
            </Routes>
            <AddressBar />
          </MemoryRouter>
        </div>
        <div className="lesson__example">
          <RedirectDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Неизвестный адрес</h2>
        <p className="lesson__text">
          Первый пример открыт на /nope без роута «*» — экран пуст. Второй ловит
          тот же адрес и показывает страницу с меню.
        </p>
        <div className="lesson__example">
          <KnownRoutesOnly />
        </div>
        <div className="lesson__example">
          <NotFoundDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Закрытый маршрут</h2>
        <p className="lesson__text">
          Адрес /orders открыт без входа: проверка отправляет на /login. Нажмите
          «Войти» — и посмотрите, куда приведёт.
        </p>
        <div className="lesson__example">
          <GuardDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Возврат после входа</h2>
        <p className="lesson__text">
          Тот же /orders без входа, но проверка запомнила, куда вы шли: после
          «Войти» вы уже на заказах.
        </p>
        <div className="lesson__example">
          <GuardFromDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">Живой магазин</h2>
        <p className="lesson__text">
          «Мои заказы» закрыты: откроются после входа, и вход вернёт в них.
          Неизвестный адрес ловится страницей 404, товар не из каталога —
          редиректом.
        </p>
        <div className="lesson__example">
          <ShopDemo />
        </div>
      </section>
    </article>
  );
}
