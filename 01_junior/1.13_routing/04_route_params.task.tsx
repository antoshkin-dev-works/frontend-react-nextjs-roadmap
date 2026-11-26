/*
  Блок 1.13 · Тема 2: параметры роута и query — практика

  Как решать: пишите на местах // YOUR CODE HERE и меняйте код, который
  задание называет неверным.
  Задание решено, когда на странице у него ✓, а npm run typecheck и
  npm run lint не показывают в этом задании ни ошибок, ни предупреждений.

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev → в списке
                  слева «04_route_params.task». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)
  Всё решается материалом 03_route_params.demo.tsx.
  Карта (задание ← пункт demo): з.1 и з.2 ← п. 1; з.3 ← п. 2; з.4 и з.5 ←
  п. 3; з.6 ← п. 2 и 3; з.7 ← п. 4; з.8 ← п. 3 и 4.
  Ярусы: задания 1–5 — база; 6 и 7 — (сложнее), необязательные;
  8 — (ревью-вопрос).

  Проверка (check.tsx) кликает ссылки и кнопки и снимает то же, что видно
  на стенде: строку «Текущий адрес» (путь и query), подпись экрана,
  активный пункт меню. ✗ пишет, что ожидалось и что получилось.
*/
import {
  Link,
  MemoryRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router';
import { checkRoutes } from './check';

// Товары и категории — те же данные, что в demo 03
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

function AddressBar() {
  const { pathname, search } = useLocation();
  return (
    <p className="lab__message">
      Текущий адрес: {pathname}
      {search}
    </p>
  );
}

// Страница товара по id — как в demo 03, п. 1
function ProductPage() {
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

// ============================================================
// ЗАДАНИЕ 1 (п. 1): Приложение открыто по адресу /catalog/2, а на
// странице пусто: в роуте нет параметра, поэтому /catalog/2 ничему не
// соответствует. Исправьте в самом коде path у роута.
// ✓ — экран «Свеча — 300 ₽».
// ============================================================
function Task1App() {
  return (
    <MemoryRouter initialEntries={['/catalog/2']}>
      <Routes>
        <Route path="/catalog/:id" element={<ProductPage />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task1 = checkRoutes('Задание 1', <Task1App />, [], {
  path: '/catalog/2',
  text: 'Свеча — 300 ₽',
});

// ============================================================
// ЗАДАНИЕ 2 (п. 1): Роут ждёт параметр «productId», а страница читает
// из useParams поле «id» — получает undefined, и товар «не найден».
// Приведите имя к одному: или в роуте, или в странице.
// ✓ — экран «Тостер — 2000 ₽».
// ============================================================
function Task2App() {
  return (
    <MemoryRouter initialEntries={['/catalog/1']}>
      <Routes>
        <Route path="/catalog/:id" element={<ProductPage />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task2 = checkRoutes('Задание 2', <Task2App />, [], {
  path: '/catalog/1',
  text: 'Тостер — 2000 ₽',
});

// ============================================================
// ЗАДАНИЕ 3 (п. 2): Ссылки на товары собраны из title, а роут ждёт id:
// /catalog/Свеча товара не находит. Соберите адрес из id — исправьте
// одно выражение в to.
// ✓ — после клика «Свеча»: путь /catalog/2 и «Свеча — 300 ₽».
// ============================================================
function Task3LinkList() {
  return (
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
  );
}

function Task3App() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Task3LinkList />
      <Routes>
        <Route
          path="/catalog"
          element={<p className="lab__page">Выберите товар</p>}
        />
        <Route path="/catalog/:id" element={<ProductPage />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task3 = checkRoutes('Задание 3', <Task3App />, ['Свеча'], {
  path: '/catalog/2',
  text: 'Свеча — 300 ₽',
});

// ============================================================
// ЗАДАНИЕ 4 (п. 3): Фильтр каталога хранится в state: адрес не меняется,
// ссылку «только декор» не отправить. Переведите фильтр в query — читайте
// category через useSearchParams и пишите setSearchParams. Кнопки и
// подписи не меняйте.
// ✓ — после клика «Декор»: адрес /catalog?category=decor и «Товары:
// Свеча, Плед».
// ============================================================
function Task4Catalog() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? 'all';
  const visible = products.filter(
    (product) => category === 'all' || product.category === category,
  );

  return (
    <div className="lab">
      <div className="lab__row">
        {categories.map((item) => (
          <button
            key={item.value}
            type="button"
            className="lab__button"
            onClick={() =>
              setParams(item.value === 'all' ? {} : { category: item.value })
            }
          >
            {item.title}
          </button>
        ))}
      </div>
      <p className="lab__page">
        Товары: {visible.map((product) => product.title).join(', ') || '—'}
      </p>
    </div>
  );
}

function Task4App() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Routes>
        <Route path="/catalog" element={<Task4Catalog />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task4 = checkRoutes('Задание 4', <Task4App />, ['Декор'], {
  path: '/catalog',
  query: '?category=decor',
  text: 'Товары: Свеча, Плед',
});

// ============================================================
// ЗАДАНИЕ 5 (п. 3): Фильтр уже в query, но при адресе без query (?ничего
// нет) params.get('category') возвращает null — и каталог пуст. Добавьте
// значение по умолчанию, чтобы без query показывалось «Все».
// ✓ — на /catalog все три товара; после клика «Техника»: адрес
// /catalog?category=tech и «Товары: Тостер».
// ============================================================
function Task5Catalog() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? 'Все';
  const visible = products.filter(
    (product) => category === 'all' || product.category === category,
  );

  return (
    <div className="lab">
      <div className="lab__row">
        {categories.map((item) => (
          <button
            key={item.value}
            type="button"
            className="lab__button"
            onClick={() =>
              setParams(item.value === 'all' ? {} : { category: item.value })
            }
          >
            {item.title}
          </button>
        ))}
      </div>
      <p className="lab__page">
        Товары:{' '}
        {visible.map((product) => product.title).join(', ') ||
          products.map((product) => product.title).join(', ')}
      </p>
    </div>
  );
}

function Task5App() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Routes>
        <Route path="/catalog" element={<Task5Catalog />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task5 = checkRoutes(
  'Задание 5',
  <Task5App />,
  ['Техника'],
  [
    { path: '/catalog', query: '', text: 'Товары: Тостер, Свеча, Плед' },
    { path: '/catalog', query: '?category=tech', text: 'Товары: Тостер' },
  ],
);

// ============================================================
// ЗАДАНИЕ 6 (сложнее; п. 2 и 3): Готовы только products, ProductPage и
// AddressBar — каталог и общий каркас пишете вы. Каркас — <Route> без
// path с <Outlet />: в нём меню категорий-ссылок (у «Все» — просто
// /catalog) и место, куда выходит экран. Экран каталога — как в demo 03,
// п. 3: отфильтрованные товары ссылками на /catalog/:id и подпись тем же
// <p className="lab__page">Товары: …</p>, что в demo (не свой <div>).
// Страница товара — роут /catalog/:id. Приложение открыто на
// /catalog?category=decor.
// ✓ — на /catalog?category=decor: «Товары: Свеча, Плед»; после клика
// «Свеча»: путь /catalog/2 и «Свеча — 300 ₽».
// ============================================================
function Layout() {
  return (
    <div className="layout">
      <nav>
        {categories.map((c) => (
          <Link
            key={c.value}
            to={c.value === 'all' ? '/catalog' : `/catalog?category=${c.value}`}
          >
            {c.title}
          </Link>
        ))}
      </nav>

      <Outlet />
    </div>
  );
}
function CatalogPage() {
  const [searchParams] = useSearchParams();
  // Нет категории в адресе или «all» — не фильтровать: это не категория
  const category = searchParams.get('category');
  const filtered =
    !category || category === 'all'
      ? products
      : products.filter((p) => p.category === category);

  return (
    <div>
      <ul>
        {filtered.map((p) => (
          <li key={p.id}>
            <Link to={`/catalog/${p.id}`}>{p.title}</Link>
          </li>
        ))}
      </ul>
      <p className="lab__page">
        Товары: {filtered.map((p) => p.title).join(', ') || '—'}
      </p>
    </div>
  );
}

function Task6App() {
  return (
    <MemoryRouter initialEntries={['/catalog?category=decor']}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:id" element={<ProductPage />} />
        </Route>
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task6 = checkRoutes(
  'Задание 6',
  <Task6App />,
  ['Свеча'],
  [
    { path: '/catalog', query: '?category=decor', text: 'Товары: Свеча, Плед' },
    { path: '/catalog/2', text: 'Свеча — 300 ₽' },
  ],
);

// ============================================================
// ЗАДАНИЕ 7 (сложнее; п. 4): Адрес открыт с ?category=nope — такой
// категории нет, и каталог пуст. Проверьте значение из query по списку
// допустимых (как в demo 03, п. 4): неизвестное — считайте «Все».
// ✓ — на /catalog?category=nope показаны все три товара; после клика
// «Декор»: /catalog?category=decor и «Товары: Свеча, Плед».
// ============================================================
function Task7Catalog() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('category') ?? 'all';
  const category = categoryValues.includes(raw) ? raw : 'all';
  const visible = products.filter(
    (product) => category === 'all' || product.category === category,
  );

  return (
    <div className="lab">
      <div className="lab__row">
        {categories.map((item) => (
          <button
            key={item.value}
            type="button"
            className="lab__button"
            onClick={() =>
              setParams(item.value === 'all' ? {} : { category: item.value })
            }
          >
            {item.title}
          </button>
        ))}
      </div>
      <p className="lab__page">
        Товары: {visible.map((product) => product.title).join(', ') || '—'}
      </p>
    </div>
  );
}

function Task7App() {
  return (
    <MemoryRouter initialEntries={['/catalog?category=nope']}>
      <Routes>
        <Route path="/catalog" element={<Task7Catalog />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}
const task7 = checkRoutes(
  'Задание 7',
  <Task7App />,
  ['Декор'],
  [
    {
      path: '/catalog',
      query: '?category=nope',
      text: 'Товары: Тостер, Свеча, Плед',
    },
    { path: '/catalog', query: '?category=decor', text: 'Товары: Свеча, Плед' },
  ],
);

// ============================================================
// ЗАДАНИЕ 8 (ревью-вопрос, без кода; п. 3 и 4): В PR пришло: «Фильтры
// каталога перевёл из state в query-строку». Одной-двумя фразами: что это
// даёт пользователю и что теперь обязательно проверять у значения из
// адреса?
// ============================================================
/*
  Ответ (что даёт фильтр в query и что проверять):

  Фильтр в query делает состояние частью URL: ссылку можно передать и сохранить в закладки, работают back/forward и reload. При этом значение из адреса — недоверенный ввод, поэтому его обязательно валидировать по списку допустимых значений и при невалидном подставлять дефолт.
*/

// ------------------------------------------------------------
// Страница: проверки всех заданий
// ------------------------------------------------------------
export default function RouteParamsTask() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">04 · Параметры роута и query — задания</h1>
      <p className="lesson__lead">
        ✓ — адрес, экран и активный пункт совпали с ожидаемыми, ✗ — под заданием
        видно, что ожидалось и что получилось. Задание 8 — письменное, в файле.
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
