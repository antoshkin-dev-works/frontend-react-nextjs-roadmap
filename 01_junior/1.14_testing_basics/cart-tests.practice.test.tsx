/*
  Блок 1.14 · Ассессмент, Часть 2: ваши тесты для корзины и хита.

  Как решать: под каждым шагом стоит it.todo('…') — требование в
  названии. Замените it.todo на it с телом: данные → действие → expect.
  Пустой it без expect ничего не проверяет — шаг не решён.
  После каждого шага: npm test -- --run (в папке блока).
  Проверка типов и линта: npm run typecheck и npm run lint.

  Подставной fetch ниже уже написан — как в demo 05, п. 2. Передавайте
  ему тело ответа и статус: mockFetch(body, status).

  any не использовать. Каждый шаг — отдельный коммит.
*/
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BestSeller,
  CartPanel,
  cartReducer,
  totalPrice,
  toaster,
} from './cart-tests.practice';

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

describe('totalPrice', () => {
  // ШАГ 1 (demo 01, п. 0.2): сумма двух товаров — Тостер 2000 и
  // Чайник 1500 — 3500.
  it('сумма двух товаров — 3500', () => {
    const kettle = { title: 'Чайник', price: 1500 };
    const items = [toaster, kettle];
    const result = totalPrice(items);

    expect(result).toBe(3500);
  });
});

describe('cartReducer', () => {
  // ШАГ 2 (demo 01, п. 5): «add» возвращает новый массив с добавленным
  // товаром; исходный массив остаётся из одного товара.
  it('add — новый массив, исходный не изменился', () => {
    const items = [toaster];
    const before = items.slice();
    const added = cartReducer(items, {
      type: 'add',
      item: { title: 'Чайник', price: 750 },
    });

    expect(added).toHaveLength(2);
    expect(added).toContainEqual({ title: 'Чайник', price: 750 });

    expect(items).toEqual(before);
    expect(items).not.toBe(added);
  });
});

describe('CartPanel', () => {
  // ШАГ 3 (demo 03, п. 1): на экране заголовок «Корзина» — найти по
  // роли, не по тексту.
  it('заголовок с именем «Корзина»', () => {
    render(<CartPanel />);

    expect(
      screen.getByRole('heading', { name: 'Корзина' }),
    ).toBeInTheDocument();
  });

  // ШАГ 4 (demo 03, п. 2): клик по кнопке «Добавить чайник» — на экране
  // «Чайник».
  it('клик — на экране «Чайник»', async () => {
    const user = userEvent.setup();
    render(<CartPanel />);

    await user.click(screen.getByRole('button', { name: 'Добавить чайник' }));

    expect(await screen.findByText('Чайник')).toBeInTheDocument();
  });
});

describe('BestSeller', () => {
  // ШАГ 5 (demo 05, п. 1): после ответа 200 с телом { title: 'Чайник' }
  // на экране «Хит: Чайник».
  it('после загрузки — «Хит: Чайник»', async () => {
    mockFetch({ title: 'Чайник' }, 200);
    render(<BestSeller />);

    expect(await screen.findByText('Хит: Чайник')).toBeInTheDocument();
  });

  // ШАГ 6 (demo 05, п. 3): ответ 500 — на экране «Хит не найден», и
  // текста «Хит:» нет.
  it('ошибка 500 — «Хит не найден»', async () => {
    mockFetch({}, 500);
    render(<BestSeller />);

    expect(await screen.findByText('Хит не найден')).toBeInTheDocument();
    expect(screen.queryByText('Хит:')).toBeNull();
  });

  // ШАГ 7 (сложнее; demo 05, п. 2 и 4): на монтировании ровно один
  // запрос, и адрес — /api/best-seller.
  it('ровно один запрос на /api/best-seller', async () => {
    const fetchMock = mockFetch({ title: 'Чайник' }, 200);
    render(<BestSeller />);

    await screen.findByText(/Хит:/);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/best-seller');
  });
});
