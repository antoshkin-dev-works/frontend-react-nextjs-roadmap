/*
  Блок 1.13 · Тема 2: параметры роута и query — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.13_routing: npm run dev → в списке
                  слева «03_route_params.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: у каждого пункта — «Проблема» (код без новой возможности и
  что ломается), «Решение» (одна новая вещь), «Разбор» и «Запомнить».
  Ниже пунктов — живой магазин с фильтром и страницей товара.

  Слова темы:
    динамический параметр — изменяемая часть адреса: в «/catalog/:id»
                       вместо «:id» подставляется значение;
    useParams        — хук роутера: параметры текущего роута объектом;
    query-строка     — часть адреса после «?»: «?category=decor»; путь она
                       не меняет;
    useSearchParams  — хук роутера: читает query (get) и меняет его
                       (setSearchParams).
*/
import { useState } from 'react';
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
import './lab.css';

// Товары мини-магазина — данные, знакомые по прошлым блокам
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

// Строка «Текущий адрес»: путь вместе с query — видно, что меняет пункт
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
// 1. Параметр пути: /catalog/:id и useParams
// ------------------------------------------------------------
// Проблема: товар выбирали state'ом. Адрес у всех товаров один, ссылку на
// свечу не отправить, F5 возвращает тостер.
function ProductByState() {
  const [id, setId] = useState(1);
  const product = products.find((item) => item.id === id);

  return (
    <div className="lab">
      <div className="lab__row">
        {products.map((item) => (
          <button
            key={item.id}
            type="button"
            className="lab__button"
            onClick={() => setId(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <p className="lab__page">
        Товар: {product?.title} — {product?.price} ₽
      </p>
    </div>
  );
}
// Что ломается:
//   адрес не меняется: из ссылки не видно, какой товар открыт;
//   F5 открывает приложение заново — state пропал, снова тостер;
//   у каждого товара нет своего адреса, хотя это разные страницы.
// Решение — сегмент адреса с параметром: «:id» в path значит «здесь
// любое значение»:
//   <Route path="/catalog/:id" element={<ProductPage />} />
//   const { id } = useParams();        // { id: '2' }
function ProductPage() {
  const { id } = useParams();
  // id — строка из адреса: Number превращает её в число для сравнения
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
// Разбор:
//   «:id» — сегмент пути между «/»: /catalog/2 попадёт в роут, /catalog —
//     нет (там другой роут);
//   useParams возвращает параметры текущего роута: значения — строки,
//     даже если в адресе число;
//   Number('2') — 2; для мусора получится NaN, find ничего не найдёт, и
//     экран скажет «Товар не найден»;
//   своя страница для неизвестного адреса — тема demo 05; здесь
//     достаточно сообщения на странице.
// Запомнить: изменяемую часть адреса объявляют параметром «:имя», читают
// через useParams — всегда строкой.

function ParamsDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog/2']}>
      <Routes>
        <Route path="/catalog/:id" element={<ProductPage />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 2. Ссылки на элемент списка — адрес собираем из данных
// ------------------------------------------------------------
// Каждый товар получает свой адрес: путь склеиваем из id.
function ProductLinks() {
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
// Разбор:
//   to={`/catalog/${product.id}`} — шаблонная строка: адрес берётся из
//     данных, а не пишется руками;
//   добавили товар — добавилась ссылка; путь и роут правятся в одном
//     месте;
//   такую ссылку можно отправить другу и открыть в новой вкладке: это
//     адрес, а не состояние.
// Запомнить: ссылка на элемент списка — путь с его id, собранный из
// данных.

function LinksDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <ProductLinks />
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

// ------------------------------------------------------------
// 3. Фильтр каталога — в query, а не в state
// ------------------------------------------------------------
// Проблема: фильтр — state. F5 сбрасывает его, ссылку «только декор» не
// отправить, кнопка «назад» не возвращает прошлый фильтр.
function CatalogByState() {
  const [category, setCategory] = useState('all');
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
            onClick={() => setCategory(item.value)}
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
// Решение — хранить категорию в query-строке. Её читает и меняет
// useSearchParams:
//   const [params, setParams] = useSearchParams();
//   const category = params.get('category') ?? 'all';
//   setParams({ category: 'decor' });      // адрес: /catalog?category=decor
function CatalogWithQuery() {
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
// Разбор:
//   params.get('category') — значение из адреса или null, если параметра
//     нет; «?? 'all'» подставляет значение по умолчанию;
//   setParams({ category: 'decor' }) меняет только query: путь /catalog
//     остаётся, адрес становится /catalog?category=decor;
//   пустой объект setParams({}) убирает query целиком — это «Все»;
//   каждое setParams — запись в истории: «назад» вернёт прошлый фильтр;
//   фильтр в адресе можно отправить ссылкой: /catalog?category=decor
//     откроется сразу с декором.
// Запомнить: состояние фильтров живёт в query; читать — useSearchParams,
// писать — setSearchParams, путь при этом не меняется.

function QueryDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog']}>
      <Routes>
        <Route path="/catalog" element={<CatalogWithQuery />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// 4. Значение из query проверяем, как любой ввод
// ------------------------------------------------------------
// Проблема: query правит кто угодно — ссылка, закладка, адресная строка.
// Категории «nope» нет: сравнение с ней отсекает все товары, и каталог
// пуст без объяснения.
function CatalogChecked() {
  const [params, setParams] = useSearchParams();
  // Проверка: значение из адреса принимаем, только если оно из списка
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
// Разбор:
//   includes проверяет значение по списку допустимых — тому же, из
//     которого нарисованы кнопки;
//   неизвестное значение → 'all': каталог показывает всё, а не пустоту;
//   в адресе при этом остаётся ?category=nope — подменять его не
//     обязательно, главное, что экран его не слушается;
//   то же для чисел из адреса: Number('abc') — NaN, сравнивать нельзя.
// Запомнить: query — пользовательский ввод: проверяй значение до
// использования.

function CheckedQueryDemo() {
  return (
    <MemoryRouter initialEntries={['/catalog?category=nope']}>
      <Routes>
        <Route path="/catalog" element={<CatalogChecked />} />
      </Routes>
      <AddressBar />
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// Живой магазин: фильтр ссылками и страницы товаров
// ------------------------------------------------------------
// Фильтр здесь — ссылки, а не setSearchParams: так адрес фильтра можно
// открыть в новой вкладке. setSearchParams (п. 3) — когда фильтр меняет
// код: после отправки формы, по таймеру.
function ShopMenu() {
  return (
    <nav className="lab__nav" aria-label="Категории">
      {categories.map((item) => (
        <Link
          key={item.value}
          className="lab__link"
          to={
            item.value === 'all'
              ? '/catalog'
              : `/catalog?category=${item.value}`
          }
        >
          {item.title}
        </Link>
      ))}
    </nav>
  );
}

function ShopCatalog() {
  const [params] = useSearchParams();
  const raw = params.get('category') ?? 'all';
  const category = categoryValues.includes(raw) ? raw : 'all';
  const visible = products.filter(
    (product) => category === 'all' || product.category === category,
  );

  return (
    <div className="lab">
      <nav className="lab__nav" aria-label="Товары">
        {visible.map((product) => (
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
        Товары: {visible.map((product) => product.title).join(', ') || '—'}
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
  return (
    <MemoryRouter initialEntries={['/catalog?category=decor']}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/catalog" element={<ShopCatalog />} />
          <Route path="/catalog/:id" element={<ProductPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

// ------------------------------------------------------------
// Страница: пункты и живой магазин
// ------------------------------------------------------------
export default function RouteParamsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">03 · Параметры роута и query</h1>
      <p className="lesson__lead">
        Код и разбор — в файле 03_route_params.demo.tsx. Внизу — живой магазин:
        фильтр в адресе, страница товара по id.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. Параметр пути и useParams</h2>
        <p className="lesson__text">
          Кнопки меняют state — адрес стоит. Ниже тот же товар открыт по адресу
          /catalog/2: смотрите строку «Текущий адрес».
        </p>
        <div className="lesson__example">
          <ProductByState />
        </div>
        <div className="lesson__example">
          <ParamsDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Ссылки на товары</h2>
        <p className="lesson__text">
          Адрес каждой ссылки собран из id товара. Нажимайте — меняется только
          «Текущий адрес».
        </p>
        <div className="lesson__example">
          <LinksDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Фильтр в query</h2>
        <p className="lesson__text">
          Первый каталог держит фильтр в state, второй — в query: у второго
          адрес несёт категорию.
        </p>
        <div className="lesson__example">
          <CatalogByState />
        </div>
        <div className="lesson__example">
          <QueryDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Проверка значения из query</h2>
        <p className="lesson__text">
          Адрес открыт с ?category=nope. Без проверки каталог был бы пуст; с
          проверкой показывается «Все».
        </p>
        <div className="lesson__example">
          <CheckedQueryDemo />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">Живой магазин</h2>
        <p className="lesson__text">
          Категории — ссылки с query, товары — ссылки с id. Переходите и следите
          за адресом.
        </p>
        <div className="lesson__example">
          <ShopDemo />
        </div>
      </section>
    </article>
  );
}
