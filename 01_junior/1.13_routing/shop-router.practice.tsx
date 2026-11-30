/*
  Ассессмент Блока 1.13 · Часть 2 — практика: магазин на роутере

  Как решать: пишите на местах // YOUR CODE HERE, шаг за шагом —
  шаги 2–4 дополняют один экран каталога, поэтому решайте по порядку.
  Шаг решён, когда у него на странице ✓ и npm run lint не показывает на
  строках шага ошибок; предупреждения о неиспользуемых импортах и
  параметрах заглушек, пока шаг не решён, — это нормально.
  any не использовать.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev →
                  в списке слева «shop-router.practice»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Счёт: шаг — 1, если ✓ и требования шага выполнены; 0.5 — ✓, но
  нарушено требование шага. Шаги 1–6 — 6 баллов, шаг 7 (сложнее) в гейт
  не входит. Каждый шаг — отдельный коммит.

  Проверки (checkRoutes) и код с пометкой «не меняйте» — условие задачи.
*/
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Link,
  MemoryRouter,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { checkRoutes } from './check';
import './lab.css';

// Данные — те же, что в demo 03 и 05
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

const categories = [
  { value: 'all', title: 'Все' },
  { value: 'tech', title: 'Техника' },
  { value: 'decor', title: 'Декор' },
];
const categoryValues: string[] = categories.map((item) => item.value);

// Строка «Текущий адрес» — по ней проверка видит путь и query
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
// ШАГ 1 (demo 01, п. 4–5): общий каркас магазина.
// В меню — NavLink «Каталог» на /catalog и «Корзина» на /cart;
// активный пункт получает класс lab__link--active (className —
// функция от isActive, как в demo 01, п. 4). Под меню — <Outlet />.
// ✓ — на /catalog меню и «Товары: …», после клика «Корзина» —
// /cart и «Корзина: 1 товар»; меню (nav) во всём приложении одно.
// ============================================================
function ShopLayout() {
  return (
    <div className="lab">
      <nav className="lab__nav" aria-label="Разделы">
        <NavLink
          to={'/catalog'}
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
        >
          Каталог
        </NavLink>
        <NavLink
          to={'/cart'}
          className={({ isActive }) =>
            isActive ? 'lab__link lab__link--active' : 'lab__link'
          }
        >
          Корзина
        </NavLink>
      </nav>
      <Outlet />
      <AddressBar />
    </div>
  );
}

function CartPage() {
  return <p className="lab__page">Корзина: 1 товар</p>;
}

// ============================================================
// ШАГ 2 (demo 03, п. 1–2): страница товара по id.
// Ссылку на товар собирайте из данных: to={`/catalog/${product.id}`}
// с подписью product.title. ProductPage берёт id из адреса через
// useParams (помните: значение — строка), находит товар в products
// и показывает «Название — цена ₽»; товара нет — «Товар не найден».
// ✓ — на /catalog есть ссылка «Свеча»; клик открывает /catalog/2
// с экраном «Свеча — 300 ₽».
// ============================================================
function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('category') ?? 'all';
  const category = categoryValues.includes(raw) ? raw : 'all';
  const visible = products.filter(
    (product) => category === 'all' || product.category === category,
  );
  return (
    <div className="lab">
      <div className="lab__row">
        {categories.map((category) => (
          <button
            key={category.value}
            type="button"
            className="lab__button"
            onClick={() =>
              setParams(
                category.value === 'all' ? {} : { category: category.value },
              )
            }
          >
            {category.title}
          </button>
        ))}
      </div>
      <div className="lab__row">
        {visible.map((product) => (
          <Link to={`/catalog/${product.id}`} key={product.id}>
            <span>{product.title}</span>
          </Link>
        ))}
      </div>
      <p className="lab__page">
        Товары: {visible.map((product) => product.title).join(', ')}
      </p>
    </div>
  );
}

function ProductPage() {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));
  if (!product) {
    return <p className="lab__page">Товар не найден</p>;
  }
  return <p className="lab__page">{`${product.title} — ${product.price} ₽`}</p>;
}

// ============================================================
// ШАГ 3 (demo 03, п. 3): фильтр категории — в query.
// Категория читается из адреса (?category=tech), а не из state:
// по умолчанию 'all' — все товары. Категория меняет адрес: «Все» —
// /catalog, остальные — /catalog?category=<value> (ссылки или кнопки
// с setSearchParams — оба варианта есть в demo 03, п. 3).
// ✓ — /catalog?category=decor показывает «Товары: Свеча, Плед»;
// клик «Техника» меняет query на ?category=tech и экран на «Тостер».
// ============================================================

// ============================================================
// ШАГ 4 (demo 03, п. 4): значение из query проверяем.
// Адрес правит кто угодно: /catalog?category=nope. Прежде чем
// использовать, сверьте значение с categoryValues; неизвестное — 'all'.
// Адрес при этом не переписывайте: проверка ждёт ?category=nope.
// ✓ — /catalog?category=nope показывает все товары.
// ============================================================

// ============================================================
// ШАГ 5 (demo 05, п. 3): страница 404.
// Добавьте в ShopApp роут path="*" внутрь каркаса — с меню, а не
// вместо приложения. Незнакомый адрес показывайте строкой
// «Страница не найдена: <адрес>» (адрес — из useLocation).
// ✓ — /nope показывает «Страница не найдена: /nope» и меню.
// ============================================================
function NotFoundPage() {
  const { pathname } = useLocation();
  return <p className="lab__page">Страница не найдена: {pathname}</p>;
}

// ============================================================
// ШАГ 6 (demo 05, п. 4–5): закрытые заказы и возврат после входа.
// Protected: не вошли — редирект на /login, но адрес, куда шли,
// запомните в state перехода. LoginPage после «Войти» возвращает
// туда; state нет (открыли /login напрямую) — '/catalog'.
// ✓ — /orders без входа открывает «Вход» по адресу /login; клик
// «Войти» возвращает на /orders и показывает заказы.
// ============================================================
function OrdersPage() {
  return <p className="lab__page">Мои заказы: 2 — Тостер, Свеча</p>;
}

function Protected({
  loggedIn,
  children,
}: {
  loggedIn: boolean;
  children: ReactNode;
}) {
  const location = useLocation();
  if (loggedIn) return children;
  return <Navigate to={'/login'} state={{ from: location.pathname }} replace />;
}

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from: string } | null)?.from ?? '/catalog';
  return (
    <div className="lab">
      <p className="lab__page">Вход</p>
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

function ShopApp({ entry }: { entry: string }) {
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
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
            element={<LoginPage onLogin={() => setLoggedIn(true)} />}
          />
          <Route path={'*'} element={<NotFoundPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

const step1 = checkRoutes(
  'Шаг 1',
  <ShopApp entry="/catalog" />,
  ['Корзина'],
  [
    {
      path: '/catalog',
      text: 'Товары: Тостер, Свеча, Плед',
      active: 'Каталог',
      navs: 1,
    },
    {
      path: '/cart',
      text: 'Корзина: 1 товар',
      active: 'Корзина',
      navs: 1,
    },
  ],
);

const step2 = checkRoutes(
  'Шаг 2',
  <ShopApp entry="/catalog" />,
  ['Свеча'],
  [
    { path: '/catalog', text: 'Товары: Тостер, Свеча, Плед' },
    { path: '/catalog/2', text: 'Свеча — 300 ₽' },
  ],
);

const step3 = checkRoutes(
  'Шаг 3',
  <ShopApp entry="/catalog?category=decor" />,
  ['Техника'],
  [
    { path: '/catalog', query: '?category=decor', text: 'Товары: Свеча, Плед' },
    { path: '/catalog', query: '?category=tech', text: 'Товары: Тостер' },
  ],
);

const step4 = checkRoutes(
  'Шаг 4',
  <ShopApp entry="/catalog?category=nope" />,
  [],
  {
    path: '/catalog',
    query: '?category=nope',
    text: 'Товары: Тостер, Свеча, Плед',
  },
);

const step5 = checkRoutes('Шаг 5', <ShopApp entry="/nope" />, [], {
  path: '/nope',
  text: 'Страница не найдена: /nope',
  navs: 1,
});

const step6 = checkRoutes(
  'Шаг 6',
  <ShopApp entry="/orders" />,
  ['Войти'],
  [
    { path: '/login', text: 'Вход' },
    { path: '/orders', text: 'Мои заказы: 2 — Тостер, Свеча' },
  ],
);

// ============================================================
// ШАГ 7 (сложнее, в гейт не входит; demo 05, п. 1):
// История: /catalog → /checkout. «Оформить заказ» уводит в /cart так,
// чтобы «назад» не возвращала на форму. «Назад» в корзине — шаг назад
// по истории.
// ✓ — /checkout → «Оформить заказ» → /cart; «Назад» → /catalog.
// ============================================================
function CheckoutPage() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className="lab__button"
      onClick={() => navigate('/cart', { replace: true })}
    >
      Оформить заказ
    </button>
  );
}

function CheckoutCartPage() {
  const navigate = useNavigate();
  return (
    <div className="lab">
      <p className="lab__page">Корзина: 1 товар</p>
      <button
        type="button"
        className="lab__button"
        onClick={() => navigate(-1)}
      >
        Назад
      </button>
    </div>
  );
}

function CheckoutDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog', '/checkout']}>
      <Routes>
        <Route path="/catalog" element={<p className="lab__page">Каталог</p>} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/cart" element={<CheckoutCartPage />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

const step7 = checkRoutes(
  'Шаг 7 (сложнее)',
  <CheckoutDemo />,
  ['Оформить заказ', 'Назад'],
  [
    { path: '/checkout' },
    { path: '/cart', text: 'Корзина: 1 товар' },
    { path: '/catalog', text: 'Каталог' },
  ],
);

// ------------------------------------------------------------
// Страница: проверки всех шагов
// ------------------------------------------------------------
export default function ShopRouterPractice() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">
        1.13 · практика ассессмента — магазин на роутере
      </h1>
      <p className="lesson__lead">
        ✓ — шаг решён. Под ✗ видно, что ожидалось и что получилось. Проверка
        кликает по ссылкам и кнопкам с подписями из условия.
      </p>
      {step1}
      {step2}
      {step3}
      {step4}
      {step5}
      {step6}
      {step7}
    </article>
  );
}
