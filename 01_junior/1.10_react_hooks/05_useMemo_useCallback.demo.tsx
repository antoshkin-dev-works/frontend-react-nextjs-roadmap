/*
  Блок 1.10 · Тема 3: useMemo и useCallback — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm run dev → в
                  списке слева «05_useMemo_useCallback.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo 01 — код пункта здесь, результат на странице в
  рамке с тем же номером; примеры живые, нажимайте. Пункты 1–2 смотрят в
  консоль: F12 → вкладка Console. Слова «рендер» и «commit» — из словаря
  в начале demo 01.
  При открытии страницы строки в консоли идут парами — у «Проблемы» и у
  «Решения». Это StrictMode (demo 01, п. 4), а не баг из пункта: баг
  виден после кликов.
*/
import { useCallback, useEffect, useMemo, useState } from 'react';
import './01_useEffect.demo.css';

// Данные примеров — товары, как в demo 01
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };
const catalog = [toaster, blanket, candle];

// ------------------------------------------------------------
// 1. useMemo: не считать заново в каждом рендере
// ------------------------------------------------------------
// Проблема: каталог фильтруется по цене. Фильтр стоит в теле компонента
// и работает в каждом рендере — и тогда, когда поменялось что-то другое
// (♥). Здесь товаров три, и фильтр мгновенный: строка в консоли заменяет
// медленную работу — как строки вместо подписки в demo 01, п. 4. В
// настоящем каталоге — тысячи товаров, и каждый лишний проход заметен.
function filterByPrice(products: Product[], maxPrice: number, label: string) {
  console.log(`фильтр ${label}: до ${maxPrice} ₽`);
  return products.filter((product) => product.price <= maxPrice);
}

function CatalogBroken() {
  const [maxPrice, setMaxPrice] = useState(1500);
  const [likes, setLikes] = useState(0);
  const visible = filterByPrice(catalog, maxPrice, 'без useMemo');
  return (
    <p className="shop-row">
      Без useMemo: {visible.map((product) => product.title).join(', ')} · ♥{' '}
      {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setMaxPrice(2500)}
      >
        До 2500 ₽
      </button>
    </p>
  );
}
// Нажмите ♥, затем «До 2500 ₽» — по шагам:
//   открыли страницу   фильтр без useMemo: до 1500 ₽   ← рендер, и ещё раз:
//                      фильтр без useMemo: до 1500 ₽     StrictMode
//                                                        вызывает компонент
//                                                        дважды (Блок 1.9,
//                                                        05, п. 3)
//   ♥                  те же две строки                ← maxPrice тот же,
//                                                        а фильтр работает
//                                                        снова
//   «До 2500 ₽»        две строки «до 2500 ₽»          ← здесь фильтр и
//                                                        нужен
// Каждый рендер — новый вызов функции компонента (demo 03, п. 1), и всё в
// его теле выполняется заново. ♥ меняет likes, а от likes фильтр не
// зависит: результат тот же, работа лишняя.
// Решение: мемоизация — React сохраняет результат вычисления и в
// следующих рендерах отдаёт сохранённый, пока зависимости те же. Для
// значения это хук useMemo.
function Catalog() {
  const [maxPrice, setMaxPrice] = useState(1500);
  const [likes, setLikes] = useState(0);
  const visible = useMemo(
    () => filterByPrice(catalog, maxPrice, 'с useMemo'),
    [maxPrice],
  );
  return (
    <p className="shop-row">
      С useMemo: {visible.map((product) => product.title).join(', ')} · ♥{' '}
      {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setMaxPrice(2500)}
      >
        До 2500 ₽
      </button>
    </p>
  );
}
// Те же шаги с useMemo:
//   открыли страницу   фильтр с useMemo: до 1500 ₽     ← первый рендер:
//                      фильтр с useMemo: до 1500 ₽       сохранённого ещё
//                                                        нет; StrictMode
//                                                        вызывает функцию
//                                                        дважды
//   ♥                  (ничего)                        ← maxPrice тот же —
//                                                        сохранённый
//                                                        результат
//   «До 2500 ₽»        две строки «до 2500 ₽»          ← maxPrice другой —
//                                                        считает заново
// Разбор:
//   useMemo(() => filterByPrice(…), [maxPrice])
//       — первый аргумент — функция, которая считает значение. React
//         вызывает её сам, при рендере, и отдаёт её результат: visible —
//         массив товаров, как и без useMemo;
//       — второй — массив зависимостей, как у useEffect (demo 01, п. 2):
//         всё, что функция читает из props и state. catalog — константа
//         модуля, а не props и не state, поэтому в массиве её нет;
//   следующий рендер
//       — React сравнивает зависимости с прошлыми как ===: все те же —
//         отдаёт сохранённый результат, функцию не вызывает; хоть одна
//         другая — вызывает и сохраняет новый результат.
// Отличие от useEffect: функция из useMemo работает во время рендера и
// возвращает значение, а не после commit. Поэтому она, как и тело
// компонента, должна быть чистой (Блок 1.9, 01, п. 5): только вычислить,
// без setX и без document.title. StrictMode и вызывает её дважды, чтобы
// нечистая функция выдала себя сразу.
// Забытая зависимость — устаревшее значение: с [] вместо [maxPrice]
// фильтр так и останется «до 1500 ₽», хотя maxPrice уже 2500. ESLint
// предупреждает:
//   React Hook useMemo has a missing dependency: 'maxPrice'. Either
//   include it or remove the dependency array
// useMemo нужен не везде. По react.dev: если вы не перебираете тысячи
// объектов, вычисление, скорее всего, дешёвое. Проверить можно так:
// console.time('фильтр') перед вычислением запускает отсчёт,
// console.timeEnd('фильтр') после печатает, сколько прошло. От 1 мс есть
// смысл в useMemo. Первый рендер useMemo не ускоряет: в нём посчитать
// всё равно нужно.
// Запомнить: дорогое вычисление при рендере — useMemo(() => …, [что оно
// читает]); считается заново, только когда зависимость другая.

// ------------------------------------------------------------
// 2. useCallback: та же функция в следующем рендере
// ------------------------------------------------------------
// Проблема: цену товара нужно показать, когда карточка появилась на
// странице, и по кнопке «Цена сейчас». Функция showPrice одна — для
// эффекта и для кнопки. Эффект вызывает showPrice, значит, она в массиве
// зависимостей (demo 01, п. 2).
function PriceBroken({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- «Проблема» п. 2
  function showPrice() {
    console.log(`цена без useCallback: ${product.title} — ${product.price} ₽`);
  }
  useEffect(() => {
    showPrice();
  }, [showPrice]);
  return (
    <p className="shop-row">
      Без useCallback: ♥ {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button className="shop-button" type="button" onClick={showPrice}>
        Цена сейчас
      </button>
    </p>
  );
}
// Нажмите ♥ — по шагам:
//   открыли страницу   цена без useCallback: Тостер — 2000 ₽  ← mount
//                      цена без useCallback: Тостер — 2000 ₽  ← StrictMode:
//                                                               лишний круг
//   ♥                  цена без useCallback: Тостер — 2000 ₽  ← товар тот
//                                                               же, а эффект
//                                                               запустился
//   «Цена сейчас»      та же строка                           ← так и задумано
// Почему: showPrice объявлена в теле компонента, и каждый рендер создаёт
// новую функцию. Две функции с одинаковым кодом — два разных объекта и
// по === не равны (Блок 1.4, 03, п. 6; так было с объектом filter в task
// 02, з.8). Для React зависимость другая после каждого рендера.
// Здесь эффект только пишет в консоль. Настоящая подписка с cleanup
// отписывалась бы и подписывалась заново после каждого ♥.
// ESLint это ловит (без директивы над function showPrice):
//   The 'showPrice' function makes the dependencies of useEffect Hook (at
//   line …) change on every render. To fix this, wrap the definition of
//   'showPrice' in its own useCallback() Hook
// Решение: useCallback — мемоизация для функции: React отдаёт ту же самую
// функцию, пока зависимости те же.
function Price({ product }: { product: Product }) {
  const [likes, setLikes] = useState(0);
  const showPrice = useCallback(() => {
    console.log(`цена с useCallback: ${product.title} — ${product.price} ₽`);
  }, [product]);
  useEffect(() => {
    showPrice();
  }, [showPrice]);
  return (
    <p className="shop-row">
      С useCallback: ♥ {likes}
      <button
        className="shop-button"
        type="button"
        onClick={() => setLikes(likes + 1)}
      >
        ♥
      </button>
      <button className="shop-button" type="button" onClick={showPrice}>
        Цена сейчас
      </button>
    </p>
  );
}
// Те же шаги с useCallback:
//   открыли страницу   две строки «цена с useCallback» ← mount и круг
//                                                        StrictMode — как
//                                                        без useCallback
//   ♥                  (ничего)                        ← product тот же:
//                                                        функция та же,
//                                                        эффект не
//                                                        запускается
//   «Цена сейчас»      цена с useCallback: Тостер — 2000 ₽
// Разбор:
//   useCallback(() => { … }, [product])
//       — первый аргумент — сама функция. React её не вызывает, а
//         сохраняет и отдаёт: showPrice — та же функция, что в прошлом
//         рендере;
//       — [product] — зависимости, как у useMemo: всё, что функция читает
//         из props и state. Пришёл другой товар — React отдаст новую
//         функцию, и эффект запустится: цену нового товара показать и
//         нужно;
//   useEffect(…, [showPrice])
//       — showPrice теперь меняется только вместе с product.
// useMemo и useCallback — одна идея: useMemo сохраняет результат вызова
// функции, useCallback — саму функцию. useCallback(fn, deps) — то же, что
// useMemo(() => fn, deps).
// Если функция нужна только эффекту, её объявляют внутри эффекта: тогда
// она не зависимость, и useCallback не нужен. ESLint в этом случае так и
// советует: «Move it inside the useEffect callback». Здесь showPrice
// нужна ещё и кнопке — поэтому useCallback.
// С объектом в зависимостях то же самое: useMemo(() => ({ maxPrice }),
// [maxPrice]) отдаёт один и тот же объект, пока maxPrice тот же. Но если
// эффекту хватает поля, проще поставить в массив его — [filter.maxPrice],
// как в task 02, з.8.
// Если знаете классовые компоненты: метод this.showPrice — одна функция на
// всё время жизни экземпляра. В функциональном компоненте функция новая в
// каждом рендере; useCallback оставляет её той же, пока зависимости те
// же.
// Для любопытных: чаще всего useCallback нужен, когда функцию передают в
// компонент, обёрнутый в React.memo, — это Блок 2.2.
// Запомнить: функция из тела компонента в зависимостях эффекта —
// useCallback(fn, [что она читает]); нужна только эффекту — объявить её
// внутри эффекта.

// ------------------------------------------------------------
// 3. React Compiler: когда мемоизировать руками
// ------------------------------------------------------------
// Коротко — что делать в проекте:
//   1. Узнать, включён ли React Compiler. Сам он не работает — его
//      подключают в настройках сборки. Есть в vite.config.ts или
//      next.config слово reactCompiler или babel-plugin-react-compiler —
//      включён; нет — выключен. В этой папке его нет: в vite.config.ts
//      только react().
//   2. Выключен (эта папка и многие рабочие проекты) — по умолчанию ничего
//      не мемоизировать. Руками — только в двух случаях:
//        а) вычисление правда тяжёлое: фильтр или сортировка тысяч
//           товаров — useMemo (п. 1);
//        б) эффект запускается лишний раз из-за функции или объекта в
//           зависимостях — useCallback или useMemo (п. 2). Тут ESLint
//           подскажет сам: «wrap … in its own useCallback() Hook».
//      В остальных случаях useMemo ничего не ускоряет, а только добавляет
//      код.
//   3. Включён — руками почти ничего: компилятор мемоизирует сам.
//      useMemo или useCallback — только если увидели, что эффект всё
//      равно запускается лишний раз.
// Дальше — откуда это берётся.
// Проблема: в п. 1–2 мемоизацию пишут руками: надо заметить, где она
// нужна, и не ошибиться в зависимостях. В большом приложении таких мест
// сотни.
// Решение: React Compiler — инструмент сборки. Он читает код компонентов
// до того, как код попадёт в браузер, и сам добавляет мемоизацию значений
// и функций — как useMemo и useCallback из п. 1–2, только без них в
// коде. Для Vite включение выглядит так (react.dev → React Compiler →
// Installation):
//   // vite.config.ts
//   import react, { reactCompilerPreset } from '@vitejs/plugin-react';
//   import babel from '@rolldown/plugin-babel';
//   export default defineConfig({
//     plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
//   });
// плюс пакеты babel-plugin-react-compiler и @rolldown/plugin-babel. В
// Next.js — опция reactCompiler в next.config.
// Разбор:
//   когда работает   — при сборке (npm run dev, npm run build), а не в
//                      браузере;
//   что мемоизирует  — только компоненты и хуки, а не любую функцию;
//   что пропускает   — компонент, который нарушает правила React (рендер
//                      не чистый, props или state меняются напрямую, ref
//                      читается при рендере). Такой компонент компилятор
//                      оставляет как есть, а остальное приложение
//                      компилирует;
//   старый код       — если в проекте уже есть useMemo и useCallback,
//                      после включения компилятора их не удаляют без
//                      проверки: без них компилятор может мемоизировать
//                      иначе (react.dev).
// ESLint вы уже слышали от имени компилятора. Ошибки из demo 01 и 03 —
// «This value cannot be modified», «Calling setState synchronously within
// an effect», «Cannot access refs during render» — это его проверки:
// плагин eslint-plugin-react-hooks показывает их, даже если компилятор не
// включён. Это и есть «нарушает правила React» из строки выше. А
// предупреждение о зависимостях («missing dependency») — обычное правило
// плагина, не компилятора.
// Запомнить: компилятор выключен — руками только тяжёлое вычисление
// (useMemo) и лишний запуск эффекта (useCallback); включён — руками почти
// ничего.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function UseMemoUseCallbackDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">05 · useMemo и useCallback</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 05_useMemo_useCallback.demo.tsx, здесь — живые
        примеры: нажимайте кнопки и сверяйте консоль с разбором в файле.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. useMemo</h2>
        <div className="lesson__example">
          <CatalogBroken />
          <Catalog />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение». В каждой нажмите ♥,
          затем «До 2500 ₽» и посмотрите в консоль.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. useCallback</h2>
        <div className="lesson__example">
          <PriceBroken product={toaster} />
          <Price product={toaster} />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение». Нажмите ♥ в каждой и
          посмотрите в консоль.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          3. React Compiler: когда мемоизировать руками
        </h2>
        <p className="lesson__text">
          Живого примера нет: в этой папке компилятор не включён. Что делать в
          проекте — в начале п. 3 в файле.
        </p>
      </section>
    </article>
  );
}
