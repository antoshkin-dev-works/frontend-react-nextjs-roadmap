/*
  Блок 1.10 · Тема 1: useEffect — теория

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.10_react_hooks: npm install (один
                  раз), npm run dev → в списке слева «01_useEffect.demo»
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: как в demo Блока 1.9 — код пункта здесь, результат на
  странице в рамке с тем же номером; примеры живые, нажимайте. Где
  сказано «в консоли» — откройте её: F12 → вкладка Console. «Вкладка» —
  заголовок вкладки браузера над адресной строкой.
*/
import { useEffect, useState } from 'react';
import './01_useEffect.demo.css';

// Данные примеров — товары, как в Блоке 1.9
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const toaster: Product = { id: 4, title: 'Тостер', price: 2000, stock: 2 };
const blanket: Product = { id: 5, title: 'Плед', price: 1200, stock: 0 };
const candle: Product = { id: 6, title: 'Свеча', price: 300, stock: 10 };

// ------------------------------------------------------------
// Словарь: рендер, commit, эффект
// ------------------------------------------------------------
// В Блоке 1.9 «отрисовкой» называли вызов компонента. Эффект работает
// между шагами обновления, поэтому здесь каждый шаг — своим словом:
//   рендер           — React вызывает функцию компонента и получает JSX.
//                      Это просто вызов: на странице пока ничего не
//                      поменялось. «Рендер» и «вызов компонента» — одно и
//                      то же;
//   повторный рендер — тот же вызов ещё раз: после setX или когда
//   (ре-рендер)        рендерится родитель — дочерние компоненты
//                      рендерятся вместе с ним;
//   commit           — React сравнивает новый JSX с прошлым и вносит
//                      разницу в DOM. Теперь страница изменилась;
//   эффект           — функция из useEffect. React запускает её после
//                      commit, когда страница уже обновлена.
// Один круг: setX → рендер → commit → эффекты (Блок 1.9, 05, п. 3 — те
// же шаги, без последнего).
// «Вне JSX» — всё, чего нет в разметке, которую вернул компонент:
// заголовок вкладки, таймер, подписка.

// ------------------------------------------------------------
// 1. useEffect: код после commit
// ------------------------------------------------------------
// Проблема: число товаров в корзине нужно и в заголовке вкладки. Заголовок
// — не JSX: это свойство document.title, запись в него меняет текст
// вкладки. Такую строку в теле компонента вы уже назвали нарушением
// чистоты (Блок 1.9, task 02, з. 10). Запись прямо в теле:
function CartTitleBroken() {
  const [count, setCount] = useState(0);
  // eslint-disable-next-line react-hooks/immutability -- «Проблема» п. 1
  document.title = `Без эффекта: ${count} шт.`;
  return (
    <p className="shop-row">
      Без эффекта: {count} шт.
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
    </p>
  );
}
// Заголовок меняется, но тело компонента теперь меняет мир снаружи, а оно
// должно только вычислять JSX (Блок 1.9, 01, п. 5): рендер бывает
// сколько угодно раз, в StrictMode — дважды (Блок 1.9, 05, п. 3). ESLint
// это ловит —
// без директивы над строкой он скажет:
//   Error: This value cannot be modified
//   Modifying a variable defined outside a component or hook is not
//   allowed. Consider using an effect.
// Решение: эффект — функция, которую React вызывает после commit, когда
// страница уже обновлена. Её передают в useEffect из пакета react.
function CartTitle() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    document.title = `С эффектом: ${count} шт.`;
  });
  return (
    <p className="shop-row">
      С эффектом: {count} шт.
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
    </p>
  );
}
// Разбор:
//   import { useEffect }    — хук из пакета react, как useState;
//   useEffect(() => { … })  — React запоминает функцию-эффект и вызывает
//                             её после commit: тело компонента остаётся
//                             чистым, а мир меняется уже после commit;
//   document.title = …      — эффект видит count своего рендера
//                             (снимок, Блок 1.9, 05, п. 4).
// Эффект — синхронизация с тем, что вне React: заголовок вкладки, таймер,
// подписка. Всё, что можно описать JSX, описывают JSX.
// Заголовок останется и после перехода к другому файлу: этот эффект за
// собой не убирает. Как эффект убирает за собой — п. 3.
// Запомнить: изменить что-то вне JSX — useEffect(() => …); React
// запустит его после commit.

// ------------------------------------------------------------
// 2. Массив зависимостей: когда эффект запускается снова
// ------------------------------------------------------------
// Проблема: эффект из п. 1 запускается после каждого рендера. Для
// заголовка это лишняя работа, а эффект с таймером (п. 3) заводил бы
// новый таймер после каждого рендера — там это каждую секунду. Чтобы
// запустить эффект один раз, вторым аргументом передали пустой массив — и
// заголовок перестал меняться.
function DepsTitleBroken() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    document.title = `п. 2, [ ]: ${count} шт.`;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- «Проблема» п. 2
  }, []);
  return (
    <p className="shop-row">
      [ ]: {count} шт.
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
    </p>
  );
}
// Кликните: на странице 1, 2, 3, а вкладка не меняется. [] значит «после
// первого рендера, и больше никогда»: эффект запустился, когда компонент
// появился на странице, и видел снимок первого рендера, где count = 0.
// После кликов он не запускается. ESLint предупреждает (без
// директивы над массивом):
//   React Hook useEffect has a missing dependency: 'count'. Either
//   include it or remove the dependency array
// Решение: в массив — всё, что эффект читает из props и state.
function DepsTitle() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    document.title = `п. 2, [count]: ${count} шт.`;
  }, [count]);
  return (
    <p className="shop-row">
      [count]: {count} шт.
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
    </p>
  );
}
// Разбор — три формы:
//   useEffect(fn)          — после каждого рендера;
//   useEffect(fn, [])      — только после первого;
//   useEffect(fn, [count]) — после первого и после тех, где count другой.
// После каждого рендера React сравнивает зависимости с прошлыми как ===
// (как setX — Блок 1.9, 05, п. 5): хоть одна другая — эффект запускается.
// Запомнить: в массив зависимостей — всё, что эффект читает из props и
// state; пропущенное подскажет ESLint.

// ------------------------------------------------------------
// 3. Cleanup: эффект убирает за собой
// ------------------------------------------------------------
// Проблема: баннер распродажи считает секунды через setInterval (Блок
// 1.5, 01, п. 6.3). Кнопка «Показать баннер» выводит его на страницу, «Скрыть
// баннер» — убирает.
function SaleTimerBroken() {
  const [seconds, setSeconds] = useState(300);
  useEffect(() => {
    setInterval(() => {
      console.log('тик: без cleanup');
      setSeconds((s) => s - 1);
    }, 1000);
  }, []);
  return <p className="shop-row">Без cleanup: осталось {seconds} с</p>;
}
// Две беды:
//   1) Скройте баннер: в консоли «тик» идёт дальше. Баннера нет, а таймер
//      жив — его никто не остановил. Покажите снова — таймеров станет
//      ещё больше.
//   2) Счёт идёт через 2, ещё до скрытия. В режиме разработки React
//      проверяет эффекты: запускает, убирает и запускает снова (п. 4).
//      Убирать здесь нечем — вот и два таймера.
// setSeconds((s) => s - 1) — функция-обновитель (Блок 1.9, 05, п. 4):
// эффект с [] видит только первый снимок (п. 2), а обновитель получает
// свежее значение. Поэтому [] здесь честный: seconds эффект не читает, а
// setSeconds между рендерами не меняется — ESLint молчит.
// Решение: эффект возвращает функцию cleanup — React вызовет её, когда
// эффект нужно убрать.
function SaleTimer() {
  const [seconds, setSeconds] = useState(300);
  useEffect(() => {
    const id = setInterval(() => {
      console.log('тик: с cleanup');
      setSeconds((s) => s - 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <p className="shop-row">С cleanup: осталось {seconds} с</p>;
}
// Разбор:
//   const id = setInterval(…)       — номер таймера (Блок 1.5, 01,
//                                     п. 6.3): по нему таймер
//                                     останавливают;
//   return () => clearInterval(id)  — cleanup: эффект возвращает функцию,
//                                     React сохраняет её и вызовет, когда
//                                     баннер уберут со страницы.
// Скройте баннер — «тик: с cleanup» прекращается; счёт — по секунде.
// Запомнить: эффект что-то запустил — вернуть () => остановить это.

// Баннер сначала скрыт: таймер без cleanup не остановить, и его «тик» не
// должен начинаться, пока вы читаете п. 1–2.
function SaleBanner() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <button
        className="shop-button"
        type="button"
        onClick={() => setVisible(!visible)}
      >
        {visible ? 'Скрыть баннер' : 'Показать баннер'}
      </button>
      {visible && <SaleTimerBroken />}
      {visible && <SaleTimer />}
    </>
  );
}

// ------------------------------------------------------------
// 4. Жизненный цикл эффекта и StrictMode
// ------------------------------------------------------------
// Проблема: в п. 3 без cleanup таймеров стало два, хотя баннер появился
// один раз. Когда React запускает эффект, а когда убирает?
// Решение: проследить по консоли. Эффект «подписывается» на цену товара,
// cleanup «отписывается»: вместо настоящей подписки — строки в консоли.
// Если в п. 3 открывали баннер, сначала обновите страницу (F5): таймер
// без cleanup не остановить, и его «тик» заслонит строки этого пункта.
function PriceWatcher({ product }: { product: Product }) {
  useEffect(() => {
    console.log(`подписка: ${product.title}`);
    return () => console.log(`отписка: ${product.title}`);
  }, [product]);
  return <p className="shop-row">Следим за ценой: {product.title}</p>;
}

function PriceWatcherDemo() {
  const [product, setProduct] = useState(toaster);
  const [visible, setVisible] = useState(true);
  return (
    <>
      <p className="shop-row">
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(toaster)}
        >
          Тостер
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setProduct(candle)}
        >
          Свеча
        </button>
        <button
          className="shop-button"
          type="button"
          onClick={() => setVisible(!visible)}
        >
          {visible ? 'Скрыть' : 'Показать'}
        </button>
      </p>
      {visible && <PriceWatcher product={product} />}
    </>
  );
}
// Разбор — что в консоли:
//   открыли страницу   подписка: Тостер    ← появился на странице (mount)
//                      отписка: Тостер     ← StrictMode: проверка cleanup
//                      подписка: Тостер    ← и снова запуск
//   «Свеча»            отписка: Тостер     ← product другой: сначала
//                      подписка: Свеча       cleanup старого эффекта
//   «Свеча» ещё раз    (ничего)            ← product тот же: не запускается
//   «Скрыть»           отписка: Свеча      ← убран со страницы (unmount)
//   «Показать»         три строки, как при открытии: снова mount
// Жизненный цикл эффекта:
//   mount               — запуск;
//   зависимость другая  — cleanup прошлого запуска, затем новый запуск;
//   unmount             — cleanup.
// Если знаете классовые компоненты: там жизненный цикл — у компонента, в
// трёх методах. У эффекта свой цикл, и пара «запуск — cleanup» заменяет
// все три:
//   componentDidMount     ≈ запуск эффекта после первого commit;
//   componentDidUpdate    ≈ зависимость другая → cleanup, новый запуск;
//   componentWillUnmount  ≈ cleanup при unmount.
// Разница: в классе «подписаться», «переподписаться на другой товар» и
// «отписаться» живут в трёх методах, и одно из трёх легко забыть. Эффект
// держит всё вместе: что запустить, как остановить и от чего это
// зависит. В курсе классовых компонентов нет — новый код пишут на
// функциях и хуках.
// StrictMode (он включён в просмотрщике, main.tsx) в режиме разработки
// добавляет при mount лишний круг «cleanup → запуск». Если cleanup
// написан верно, пользователь разницы не видит — как у таймера с cleanup
// в п. 3. Если нет — ошибка видна сразу, а не когда баннер скроют. В
// сборке для пользователей (npm run build) лишнего круга нет.
// Запомнить: двойной запуск в разработке — проверка cleanup; не прятать
// его, а писать cleanup.

// ------------------------------------------------------------
// 5. Эффект не нужен: значение вычисляется из state
// ------------------------------------------------------------
// Проблема: сумму корзины считают в эффекте и кладут во второй state.
function CartTotalBroken() {
  const [items, setItems] = useState([toaster, candle]);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- «Проблема» п. 5
    setTotal(items.reduce((sum, product) => sum + product.price, 0));
  }, [items]);
  return (
    <p className="shop-row">
      Через эффект: итого {total} ₽
      <button
        className="shop-button"
        type="button"
        onClick={() => setItems([...items, blanket])}
      >
        + Плед
      </button>
    </p>
  );
}
// На странице сумма верная, но каждый клик — два круга «рендер → commit»:
// первый — с прежней суммой, затем эффект зовёт setTotal и просит второй.
// И лишний
// state, который надо держать в согласии с items (Блок 1.9, 09, п. 3).
// ESLint это ловит (без директивы над строкой):
//   Error: Calling setState synchronously within an effect can trigger
//   cascading renders
// Решение: посчитать при рендере — без эффекта и без второго state.
function CartTotal() {
  const [items, setItems] = useState([toaster, candle]);
  const total = items.reduce((sum, product) => sum + product.price, 0);
  return (
    <p className="shop-row">
      При рендере: итого {total} ₽
      <button
        className="shop-button"
        type="button"
        onClick={() => setItems([...items, blanket])}
      >
        + Плед
      </button>
    </p>
  );
}
// Разбор:
//   const total = items.reduce(…)  — считается в каждом рендере из
//                                    свежих items: отстать ему не от чего.
// Запомнить: можно вычислить из props и state — вычислить при рендере,
// без эффекта.

// ------------------------------------------------------------
// 6. Эффект не нужен: ответ на действие пользователя
// ------------------------------------------------------------
// Проблема: после «+1» нужно сообщение «Товар добавлен». Его показывают
// из эффекта, который следит за количеством. В корзине уже лежит 1 товар
// — с прошлого визита.
function CartNoticeBroken() {
  const [count, setCount] = useState(1);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- «Проблема» п. 6
    setNotice('Товар добавлен');
  }, [count]);
  return (
    <p className="shop-row">
      Через эффект: {count} шт. {notice}
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count + 1)}
      >
        +1
      </button>
      <button
        className="shop-button"
        type="button"
        onClick={() => setCount(count - 1)}
      >
        −1
      </button>
    </p>
  );
}
// «Товар добавлен» — сразу при открытии страницы, хотя никто ничего не
// добавлял, и после «−1» тоже. Эффект знает, что count изменился, но не
// знает, какая кнопка это сделала. ESLint ругается так же, как в п. 5.
// Решение: сообщение — в обработчике той кнопки, которая добавляет.
function CartNotice() {
  const [count, setCount] = useState(1);
  const [notice, setNotice] = useState('');
  function handleAdd() {
    setCount(count + 1);
    setNotice('Товар добавлен');
  }
  function handleRemove() {
    setCount(count - 1);
    setNotice('Товар убран');
  }
  return (
    <p className="shop-row">
      В обработчике: {count} шт. {notice}
      <button className="shop-button" type="button" onClick={handleAdd}>
        +1
      </button>
      <button className="shop-button" type="button" onClick={handleRemove}>
        −1
      </button>
    </p>
  );
}
// Разбор:
//   handleAdd  — сообщение рядом с действием, которое его вызвало: при
//                открытии страницы и после «−1» оно не появится.
// Как выбрать: код нужен, потому что пользователь что-то сделал, —
// обработчик (Блок 1.9, 05, п. 1). Код нужен, потому что компонент
// показан на странице с такими данными, — эффект (п. 1).
// Для любопытных: загрузка данных с сервера — тоже эффект, с cleanup для
// отмены запроса; это Блок 1.12.
// Запомнить: «пользователь нажал» — обработчик; «компонент на странице» —
// эффект.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function UseEffectDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">01 · useEffect</h1>
      <p className="lesson__lead">
        Код пунктов — в файле 01_useEffect.demo.tsx, здесь — живые примеры:
        нажимайте кнопки и смотрите на заголовок вкладки и в консоль.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">1. useEffect</h2>
        <div className="lesson__example">
          <CartTitleBroken />
          <CartTitle />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема», вторая — «Решение». Нажмите +1 и
          посмотрите на вкладку.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">2. Массив зависимостей</h2>
        <div className="lesson__example">
          <DepsTitleBroken />
          <DepsTitle />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема»: после +1 вкладка не меняется. Вторая —
          «Решение».
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. Cleanup</h2>
        <div className="lesson__example">
          <SaleBanner />
        </div>
        <p className="lesson__text">
          Покажите баннер: первая строка — «Проблема», вторая — «Решение».
          Скройте его и посмотрите в консоль. Перед п. 4 обновите страницу.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          4. Жизненный цикл эффекта и StrictMode
        </h2>
        <div className="lesson__example">
          <PriceWatcherDemo />
        </div>
        <p className="lesson__text">
          Нажимайте кнопки и сверяйте консоль с разбором в файле.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. Эффект не нужен: вычисление</h2>
        <div className="lesson__example">
          <CartTotalBroken />
          <CartTotal />
        </div>
        <p className="lesson__text">
          Обе строки считают верно; разница — в коде и в числе рендеров.
        </p>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          6. Эффект не нужен: действие пользователя
        </h2>
        <div className="lesson__example">
          <CartNoticeBroken />
          <CartNotice />
        </div>
        <p className="lesson__text">
          Первая строка — «Проблема»: сообщение уже есть, хотя вы ничего не
          добавляли. Вторая — «Решение».
        </p>
      </section>
    </article>
  );
}
