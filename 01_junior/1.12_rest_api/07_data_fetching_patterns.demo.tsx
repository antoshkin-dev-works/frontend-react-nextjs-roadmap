/*
  Блок 1.12 · Тема 4: отмена запросов и паттерны data fetching

  КАК ЗАПУСТИТЬ:  в папке 01_junior/1.12_rest_api: npm run dev → в списке
                  слева «07_data_fetching_patterns.demo». Страница — строго
                  http://localhost:5173
  КАК ПРОВЕРИТЬ:  npm run typecheck и npm run lint (там же)

  Как читать: код пункта здесь, результат — на странице в рамке с тем же
  номером. Держите открытыми F12 → Network: отмена запроса видна там.

  Слова темы:
    зависимость эффекта — значение, при смене которого React снимает
                          старый эффект и запускает новый (второй аргумент
                          useEffect, Блок 1.10, demo 01);
    гонка ответов       — ответы приходят не в том порядке, в каком ушли
                          запросы: медленный, отправленный первым, может
                          прийти последним и перетереть экран;
    AbortController     — объект с кнопкой «отменить»: его signal передаётся
                          в fetch, а abort() обрывает запрос.
*/
import { useEffect, useState } from 'react';
import './lab.css';

// Адрес сервера — из .env.development, как в demo 03, п. 4
const API_URL: string = import.meta.env.VITE_API_URL;

interface Product {
  id: number;
  title: string;
  price: number;
}

// Учебный сервер: /products/:id/slow?ms=… отвечает через ms миллисекунд
const SLOW_MS = 2000;
const FAST_MS = 300;

// Общий кусок всех пунктов: один товар с задержкой ответа.
// signal передаётся в fetch — по нему запрос можно отменить (п. 3).
async function loadProduct(
  id: number,
  delayMs: number,
  signal?: AbortSignal,
): Promise<Product> {
  const response = await fetch(`${API_URL}/products/${id}/slow?ms=${delayMs}`, {
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as Product;
}

// Тостер отвечает две секунды, Свеча — мгновенно: так видна гонка ответов
function delayFor(id: number): number {
  return id === 1 ? SLOW_MS : FAST_MS;
}

function productText(product: Product): string {
  return `${product.title} — ${product.price} ₽`;
}

// Пара кнопок выбора товара для пунктов 1, 2 и 4
function ProductButtons({
  id,
  onSelect,
}: {
  id: number;
  onSelect: (id: number) => void;
}) {
  return (
    <div className="lab__row">
      <button
        className="lab__button"
        type="button"
        aria-pressed={id === 1}
        onClick={() => onSelect(1)}
      >
        Тостер (2 с)
      </button>
      <button
        className="lab__button"
        type="button"
        aria-pressed={id === 2}
        onClick={() => onSelect(2)}
      >
        Свеча (0,3 с)
      </button>
    </div>
  );
}

// ------------------------------------------------------------
// 1. Запрос по выбранному товару: зависимость эффекта
// ------------------------------------------------------------
// Проблема: адрес запроса зашит — первый товар. Кнопки меняют выбор, но
// эффект с пустым массивом запустился один раз, при появлении компонента,
// поэтому на экране всегда Тостер, каким бы ни был выбор.
function ProductFrozen() {
  const [id, setId] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    async function load() {
      const data = await loadProduct(1, FAST_MS);
      setProduct(data);
    }
    load();
  }, []);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">
        Выбрано: {id}. На экране:{' '}
        {product === null ? 'ждём ответ…' : productText(product)}
      </p>
    </div>
  );
}
// Решение: выбранный id — в массиве зависимостей, адрес запроса — из него.
// Выбор изменился — эффект снят и запущен заново, уходит новый запрос.
function ProductFollowsChoice() {
  const [id, setId] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    async function load() {
      const data = await loadProduct(id, FAST_MS);
      setProduct(data);
    }
    load();
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">
        Выбрано: {id}. На экране:{' '}
        {product === null ? 'ждём ответ…' : productText(product)}
      </p>
    </div>
  );
}
// Разбор: после каждой отрисовки React сравнивает массив зависимостей
// поэлементно: было [1], стало [2] — изменилось, эффект перезапускается.
// Пустой массив — «зависимостей нет»: эффект выполняется один раз.
// Запомнить: запрос зависит от значения — это значение в массив
// зависимостей.

// ------------------------------------------------------------
// 2. Гонка ответов: последний отправленный ≠ последний пришедший
// ------------------------------------------------------------
// Проблема: нажмите «Тостер (2 с)», затем сразу «Свеча (0,3 с)». Свеча
// пришла первой, через две секунды следом пришёл ответ Тотера и перетёр
// экран: выбрана Свеча, а показан Тостер.
function RaceNaive() {
  const [id, setId] = useState(2);
  const [shown, setShown] = useState<Product | null>(null);

  useEffect(() => {
    async function load() {
      const data = await loadProduct(id, delayFor(id));
      setShown(data);
    }
    load();
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">
        Выбрано: {id}. На экране:{' '}
        {shown === null ? 'ждём ответ…' : productText(shown)}
      </p>
    </div>
  );
}
// Решение: флаг «этот эффект ещё нужен» — тот же приём, что в demo 05,
// п. 4. Ответ применяется, только если флаг не переключён.
function RaceGuarded() {
  const [id, setId] = useState(2);
  const [shown, setShown] = useState<Product | null>(null);

  useEffect(() => {
    // 1. Флаг своего эффекта: true — «нас сняли, ответ не нужен».
    let cancelled = false;
    async function load() {
      const data = await loadProduct(id, delayFor(id));
      // 2. Ответ применяем, только если эффект ещё жив.
      if (!cancelled) setShown(data);
    }
    load();
    // 3. Смена id: React сначала снимает старый эффект — его флаг
    //    переключается, и запоздалый ответ Тотера уже не пройдёт.
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">
        Выбрано: {id}. На экране:{' '}
        {shown === null ? 'ждём ответ…' : productText(shown)}
      </p>
    </div>
  );
}
// Разбор: медленный ответ Тотера приходит через две секунды, когда флаг
// первого эффекта уже true — setShown не зовётся. Экран показывает товар,
// который выбран последним, а не ответ, который пришёл последним.
// Запомнить: запоздалый ответ отбрасывайте флагом из cleanup.

// ------------------------------------------------------------
// 3. AbortController: отменить сам запрос, а не спрятать ответ
// ------------------------------------------------------------
// Проблема: флаг прячет ответ, но запрос продолжает лететь. Пользователь
// ушёл со страницы — ответ всё равно придёт через две секунды и займёт
// сеть. В Network такой запрос выглядит обычным, с ответом 200.
function SlowWithFlag({ onAnswer }: { onAnswer: (text: string) => void }) {
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const data = await loadProduct(1, SLOW_MS);
      if (!cancelled) onAnswer(`Ответ пришёл: ${productText(data)}`);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [onAnswer]);
  return <p className="lab__message">Грузим 2 с… нажмите «Снять»</p>;
}
function LeaveWithFlag() {
  const [isMounted, setIsMounted] = useState(false);
  const [answer, setAnswer] = useState('');
  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setIsMounted((mounted) => !mounted)}
      >
        {isMounted ? 'Снять' : 'Поставить'}
      </button>
      {isMounted && <SlowWithFlag onAnswer={setAnswer} />}
      {answer !== '' && <p className="lab__message">{answer}</p>}
    </div>
  );
}
// Решение: fetch получает signal, cleanup зовёт abort() — запрос
// обрывается. В Network строка станет (canceled), ответа не будет вовсе.
function SlowWithAbort({ onAnswer }: { onAnswer: (text: string) => void }) {
  useEffect(() => {
    // 1. «Выключатель» для запросов этого эффекта.
    const controller = new AbortController();
    async function load() {
      try {
        // 2. signal — провод от выключателя к fetch.
        const data = await loadProduct(1, SLOW_MS, controller.signal);
        onAnswer(`Ответ пришёл: ${productText(data)}`);
      } catch {
        // Отмена — не ошибка: экран не трогаем (подробно — п. 4).
      }
    }
    load();
    // 3. Снятие компонента обрывает запрос, а не ждёт ответа.
    return () => controller.abort();
  }, [onAnswer]);
  return <p className="lab__message">Грузим 2 с… нажмите «Снять»</p>;
}
function LeaveWithAbort() {
  const [isMounted, setIsMounted] = useState(false);
  const [answer, setAnswer] = useState('');
  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setIsMounted((mounted) => !mounted)}
      >
        {isMounted ? 'Снять' : 'Поставить'}
      </button>
      {isMounted && <SlowWithAbort onAnswer={setAnswer} />}
      {answer !== '' && <p className="lab__message">{answer}</p>}
    </div>
  );
}
// Разбор: флаг и abort решают разные задачи. Флаг — «ответ пришёл, но он
// уже не нужен»: запрос выполнен целиком. abort — «запрос больше не нужен»:
// он обрывается на середине, и ответа не будет.
// Запомнить: флаг прячет результат, abort отменяет сам запрос.

// ------------------------------------------------------------
// 4. Отмена — не ошибка для пользователя: AbortError
// ------------------------------------------------------------
// Проблема: смена товара отменяет предыдущий запрос, fetch отклоняется, и
// обычный catch показывает экран ошибки на каждый клик. Откройте пункт — и
// ошибка появится сразу, ещё до первого ответа.
function AbortIntoError() {
  const [id, setId] = useState(1);
  const [message, setMessage] = useState('ждём ответ…');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await loadProduct(id, SLOW_MS, controller.signal);
        setMessage(productText(data));
      } catch (err) {
        // catch ловит и отмену, и настоящий сбой — не различая их
        const text = err instanceof Error ? err.message : String(err);
        setMessage(`Экран ошибки: ${text}`);
      }
    }
    load();
    return () => controller.abort();
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">{message}</p>
    </div>
  );
}
// Решение: отмену узнают по имени ошибки и молча выходят. Настоящий сбой
// (не пришёл сервер, 500) по-прежнему показывает экран ошибки.
function AbortIgnored() {
  const [id, setId] = useState(1);
  const [message, setMessage] = useState('ждём ответ…');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await loadProduct(id, SLOW_MS, controller.signal);
        setMessage(productText(data));
      } catch (err) {
        // 1. Отмена — не ошибка: пользователь выбрал другой товар.
        if (err instanceof Error && err.name === 'AbortError') return;
        // 2. Всё остальное — настоящий сбой, его показываем.
        const text = err instanceof Error ? err.message : String(err);
        setMessage(`Экран ошибки: ${text}`);
      }
    }
    load();
    return () => controller.abort();
  }, [id]);

  return (
    <div className="lab">
      <ProductButtons id={id} onSelect={setId} />
      <p className="lab__message">{message}</p>
    </div>
  );
}
// Разбор: при отмене fetch отклоняется с ошибкой по имени AbortError —
// это DOMException, но у неё есть name. Проверка err instanceof Error нужна,
// потому что в catch TypeScript даёт err типа unknown (Блок 1.8).
// Запомнить: отклонённый из-за abort fetch — отмена, а не сбой: проверяйте
// name === 'AbortError'.

// ------------------------------------------------------------
// 5. Паттерн «обновить»: повторный запрос через зависимость
// ------------------------------------------------------------
// Проблема: загрузка живёт только в эффекте при появлении. Данные на
// сервере изменились — на экране старые, и повторить запрос нечем: только
// перезагружать страницу. Время ответа на экране — чтобы видеть, что
// запрос действительно новый.
function NoRetry() {
  const [receivedAt, setReceivedAt] = useState('ждём ответ…');

  useEffect(() => {
    async function load() {
      const data = await loadProduct(1, FAST_MS);
      setReceivedAt(
        `${productText(data)} · ${new Date().toLocaleTimeString('ru-RU')}`,
      );
    }
    load();
  }, []);

  return (
    <div className="lab">
      <p className="lab__message">{receivedAt}</p>
    </div>
  );
}
// Решение: кнопка меняет счётчик reload, эффект подписан на него — тот же
// случай, что id в п. 1: зависимость изменилась, запрос ушёл снова.
function RetryByReload() {
  const [reload, setReload] = useState(0);
  const [receivedAt, setReceivedAt] = useState('ждём ответ…');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const data = await loadProduct(1, FAST_MS);
      if (!cancelled) {
        setReceivedAt(
          `${productText(data)} · ${new Date().toLocaleTimeString('ru-RU')}`,
        );
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  return (
    <div className="lab">
      <button
        className="lab__button"
        type="button"
        onClick={() => setReload((count) => count + 1)}
      >
        Обновить (нажатий: {reload})
      </button>
      <p className="lab__message">{receivedAt}</p>
    </div>
  );
}
// Разбор: кнопка не зовёт загрузку напрямую. Функция внутри компонента
// при каждой отрисовке новая — эффекту пришлось бы объяснять, что она «та
// же самая». Вместо этого меняется значение-повод, и срабатывает правило
// из п. 1.
// Запомнить: повторную загрузку запускают изменением зависимости эффекта.

// ------------------------------------------------------------
// Страница: результат каждого пункта
// ------------------------------------------------------------
export default function DataFetchingPatternsDemo() {
  return (
    <article className="lesson">
      <h1 className="lesson__title">07 · отмена запросов и доступ к данным</h1>
      <p className="lesson__lead">
        Код и разбор пунктов — в файле 07_data_fetching_patterns.demo.tsx.
        Держите открытыми F12 → Network и Console.
      </p>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          1. Запрос по выбранному товару: зависимость
        </h2>
        <p className="lesson__text">
          В обоих окнах — кнопки Тостер/Свеча. Сверху эффект с пустым массивом:
          выбор меняется, экран — нет. Снизу id в зависимостях: экран следует за
          выбором.
        </p>
        <div className="lesson__example">
          <ProductFrozen />
        </div>
        <div className="lesson__example">
          <ProductFollowsChoice />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">
          2. Гонка ответов: кто пришёл последним
        </h2>
        <p className="lesson__text">
          В каждом окне нажмите «Тостер (2 с)», затем сразу «Свеча (0,3 с)».
          Сверху через две секунды экран вернётся к Тостеру; снизу останется
          Свеча.
        </p>
        <div className="lesson__example">
          <RaceNaive />
        </div>
        <div className="lesson__example">
          <RaceGuarded />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">3. AbortController: отменить запрос</h2>
        <p className="lesson__text">
          Поставьте компонент и снимите его, не дожидаясь двух секунд. В Network
          сверху запрос дойдёт до ответа 200, снизу строка станет (canceled).
        </p>
        <div className="lesson__example">
          <LeaveWithFlag />
        </div>
        <div className="lesson__example">
          <LeaveWithAbort />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">4. Отмена — не ошибка</h2>
        <p className="lesson__text">
          Оба окна сразу отменяют запрос прошлого товара при выборе нового.
          Сверху каждый клик показывает экран ошибки; снизу отмена проходит
          молча, а товар появляется через две секунды.
        </p>
        <div className="lesson__example">
          <AbortIntoError />
        </div>
        <div className="lesson__example">
          <AbortIgnored />
        </div>
      </section>

      <section className="lesson__point">
        <h2 className="lesson__heading">5. «Обновить»: повторная загрузка</h2>
        <p className="lesson__text">
          Сверху кнопки повтора нет — только время ответа. Снизу кнопка
          «Обновить»: после нажатия время на экране меняется — ушёл новый
          запрос.
        </p>
        <div className="lesson__example">
          <NoRetry />
        </div>
        <div className="lesson__example">
          <RetryByReload />
        </div>
      </section>
    </article>
  );
}
