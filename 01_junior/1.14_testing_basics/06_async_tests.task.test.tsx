/*
  Блок 1.14 · Тема 3: задания — ваши тесты на загрузку

  Как решать: под каждым заданием стоит it.todo('…') — требование в
  названии. Замените it.todo на it с телом: render → действие → expect.
  Пустой it без expect ничего не проверяет — такой шаг не решён.
  После каждого задания: npm test -- --run. Бэклог видно по числу todo в
  отчёте: был todo — стал пройденный тест.

  Техники здесь только из demo 03 (п. 1–4) и demo 05 (п. 1–4); пункт
  указан у каждого задания. Компоненты под тестами — в
  06_async_tests.task.tsx.

  Подставной fetch ниже уже написан — как в demo 05, п. 2. Менять его не
  нужно: передавайте ему тело ответа и статус.

  any не использовать. Проверка — npm run typecheck и npm run lint.

  Счёт: шаг решён, когда тест написан по требованию, проходит и проверяет
  одно требование. Каждый шаг — отдельный коммит.
*/
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogList, catalog, DeliveryQuote } from './06_async_tests.task';

function mockFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn(
    async () => new Response(JSON.stringify(body), { status }),
  );

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CatalogList', () => {
  // ЗАДАНИЕ 1 (demo 05, п. 1): сразу после render на экране
  // «Загрузка каталога…» — найти обычным getByText.
  it('первый кадр — «Загрузка каталога…»', async () => {
    mockFetch(200);
    render(<CatalogList />);

    expect(screen.getByText('Загрузка каталога…')).toBeInTheDocument();
  });

  // ЗАДАНИЕ 2 (demo 05, п. 1): после ответа 200 на экране «Чайник».
  it('после загрузки на экране «Чайник»', async () => {
    mockFetch(catalog);
    render(<CatalogList />);

    expect(await screen.findByText('Чайник')).toBeInTheDocument();
  });

  // ЗАДАНИЕ 3 (demo 05, п. 2): компонент запрашивает /api/catalog —
  // проверка контракта с сервером.
  it('запрос уходит на /api/catalog', async () => {
    const fetchMock = mockFetch(catalog);
    render(<CatalogList />);

    expect(fetchMock).toHaveBeenCalledWith('/api/catalog');
  });

  // ЗАДАНИЕ 4 (demo 05, п. 3): ответ 500 — на экране «Каталог не
  // загрузился».
  it('ошибка 500 — «Каталог не загрузился»', async () => {
    mockFetch(catalog, 500);
    render(<CatalogList />);

    expect(
      await screen.findByText('Каталог не загрузился'),
    ).toBeInTheDocument();
  });

  // ЗАДАНИЕ 5 (demo 05, п. 3): после ответа 500 списка товаров на
  // экране нет — проверка отсутствия.
  it('после ошибки списка нет', async () => {
    mockFetch(catalog, 500);
    render(<CatalogList />);

    expect(
      await screen.findByText('Каталог не загрузился'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  // ЗАДАНИЕ 6 (demo 05, п. 4): на монтировании уходит ровно один
  // запрос.
  it('ровно один запрос на монтировании', async () => {
    const fetchMock = mockFetch(catalog, 200);
    render(<CatalogList />);

    await screen.findByText('Чайник');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('DeliveryQuote', () => {
  // ЗАДАНИЕ 7 (demo 03, п. 2 + demo 05, п. 1): клик по кнопке
  // «Рассчитать доставку» — на экране «Доставка: 300 ₽». Запрос уходит
  // по клику, поэтому ждать ответа нужно так же, как в п. 1: findBy….
  it('клик — «Доставка: 300 ₽»', async () => {
    mockFetch({ price: 300 }, 200);
    const user = userEvent.setup();
    render(<DeliveryQuote />);

    await user.click(
      screen.getByRole('button', { name: 'Рассчитать доставку' }),
    );

    expect(await screen.findByText('Доставка: 300 ₽')).toBeInTheDocument();
  });

  // ЗАДАНИЕ 8 (сложнее; demo 05, п. 3): клик по кнопке при ответе 500
  // — на экране «Доставка недоступна».
  it('ошибка после клика — «Доставка недоступна»', async () => {
    mockFetch({}, 500);
    const user = userEvent.setup();
    render(<DeliveryQuote />);

    await user.click(
      screen.getByRole('button', { name: 'Рассчитать доставку' }),
    );

    expect(await screen.findByText('Доставка недоступна')).toBeInTheDocument();
  });
});

/*
  ЗАДАНИЕ 9 (ревью-вопрос, без кода; demo 05, п. 2 и п. 4): в тесте
  после загрузки стоит только:

    expect(fetchMock).toHaveBeenCalledWith('/api/catalog');

  Почему эта проверка не заметит, если компонент делает по два запроса
  подряд? Какая проверка из demo 05 поймает такое? 1–2 фразы.
*/
/*
  Ответ: toHaveBeenCalledWith проходит, если хотя бы один вызов совпал, поэтому лишний второй запрос останется незамеченным. Ловит это expect(fetchMock).toHaveBeenCalledTimes(1) — проверка «ровно один запрос на монтировании
*/
