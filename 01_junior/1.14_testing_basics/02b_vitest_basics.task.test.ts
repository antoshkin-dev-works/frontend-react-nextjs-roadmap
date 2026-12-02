/*
  Блок 1.14 · Тема 1: дополнительная практика — ваши тесты

  Как решать: под каждым заданием стоит it.todo('…') — требование в
  названии. Замените it.todo на it с телом: данные → вызов → expect.
  Пустой it без expect ничего не проверяет — такой шаг не решён.
  После каждого задания: npm test -- --run. Бэклог видно по числу todo в
  отчёте: был todo — стал пройденный тест.

  Техники здесь только из demo 01 (пункты указаны у заданий) и из
  закрытого 02_vitest_basics.task.test.ts. Задание 8 находит баг в
  02b_vitest_basics.task.ts: тест сначала красный, потом исправляете
  функцию в том файле — тест зелёный.

  any не использовать. Проверка — npm run typecheck и npm run lint.

  Счёт: шаг решён, когда тест написан по требованию, проходит и проверяет
  одно требование. Каждый шаг — отдельный коммит.
*/
import { describe, it, expect, beforeEach } from 'vitest';
import {
  averagePrice,
  cartReducer,
  countItems,
  filterByMaxPrice,
  isCartEmpty,
  positionWord,
} from './02b_vitest_basics.task';
import type { Product } from './02b_vitest_basics.task';

const toaster: Product = { id: 1, title: 'Тостер', price: 2000 };
const candle: Product = { id: 2, title: 'Свеча', price: 300 };
const blanket: Product = { id: 3, title: 'Плед', price: 1200 };

describe('countItems', () => {
  // ЗАДАНИЕ 1 (demo 01, п. 1): в корзине из тостера и свечи — 2 позиции.
  it('в корзине из двух товаров — 2 позиции', () => {
    const items = [toaster, candle];

    expect(countItems(items)).toBe(2);
  });
});

describe('isCartEmpty', () => {
  // ЗАДАНИЕ 2 (demo 01, п. 1 и 8): два теста — для пустой корзины
  // isCartEmpty() возвращает true, для корзины с тостером — false.
  // False проверьте через .not перед матчером.
  it('пустая корзина — true', () => {
    const emptyCart: Product[] = [];

    expect(isCartEmpty(emptyCart)).toBe(true);
  });

  it('корзина с тостером — не пустая', () => {
    const cart = [toaster];

    expect(isCartEmpty(cart)).not.toBe(true);
  });
});

describe('averagePrice', () => {
  // ЗАДАНИЕ 3 (demo 01, п. 1): средняя цена тостера и свечи — 1150.
  it('среднее двух товаров — 1150', () => {
    const items = [toaster, candle];

    expect(averagePrice(items)).toBe(1150);
  });

  // ЗАДАНИЕ 4 (demo 01, п. 3): пустая корзина — RangeError.
  it('пустая корзина — RangeError', () => {
    const emptyCart: Product[] = [];

    expect(() => averagePrice(emptyCart)).toThrow(RangeError);
  });
});

describe('positionWord', () => {
  // ЗАДАНИЕ 5 (demo 01, п. 2): таблицей it.each — число и форма слова:
  // 1 → «товар», 2 → «товара», 5 → «товаров», 11 → «товаров»,
  // 21 → «товар».
  it.each([
    [1, 'товар'],
    [2, 'товара'],
    [5, 'товаров'],
    [11, 'товаров'],
    [21, 'товар'],
  ])('форма слова для %i → «%s»', (count, expected) => {
    expect(positionWord(count)).toBe(expected);
  });
});

// ЗАДАНИЯ 6–7 (demo 01, п. 7): в этом describe добавьте beforeEach,
// который перед каждым тестом собирает корзину заново — тостер и свеча.
describe('корзина с товарами', () => {
  // ЗАДАНИЕ 6 (demo 01, п. 4): действие clear очищает корзину.
  let cart: Product[];

  beforeEach(() => {
    cart = [toaster, candle];
  });

  it('clear — пустая корзина', () => {
    expect(cartReducer(cart, { type: 'clear' })).toEqual([]);
  });

  // ЗАДАНИЕ 7 (demo 01, п. 8): после remove свечи её в корзине нет, а
  // тостер остался. Проверьте тремя строками: toHaveLength(1),
  // toContain('Тостер'), .not.toContain('Свеча').
  it('после remove свечи в корзине нет', () => {
    const result = cartReducer(cart, { type: 'remove', id: 2 });
    const titles = result.map((item) => item.title);

    expect(result).toHaveLength(1);
    expect(titles).toContain('Тостер');
    expect(titles).not.toContain('Свеча');
  });
});

describe('filterByMaxPrice', () => {
  // ЗАДАНИЕ 8 (demo 01, п. 4; здесь спрятан баг): выборка «не дороже
  // 1200» — тостер за 2000 отсекается, а плед ровно за 1200 остаётся.
  // Ожидание: [candle, blanket]. Тест упадёт — найдите баг в
  // filterByMaxPrice() и исправьте функцию.
  it('не дороже 1200 — свеча и плед', () => {
    const items: Product[] = [toaster, candle, blanket];

    expect(filterByMaxPrice(items, 1200)).toEqual([candle, blanket]);
  });

  // ЗАДАНИЕ 9 (сложнее; demo 01, п. 4): filterByMaxPrice не меняет
  // исходный массив. Снимите копию до вызова (slice — как в задании 7
  // файла 02) и сравните исходный массив с копией после вызова.
  it('фильтр не меняет исходный массив', () => {
    const items: Product[] = [toaster, candle, blanket];
    const before = items.slice();

    const filtered = filterByMaxPrice(items, 400);

    expect(items).toEqual(before);
    expect(items).not.toBe(filtered);
  });
});

/*
  ЗАДАНИЕ 10 (ревью-вопрос, без кода; demo 01, п. 8): требование —
  «в корзине нет свечи», а проверка написана так:

    expect(next).toHaveLength(1);

  Чем эта проверка хуже требования и какой матчер выбрать? 1–2 фразы.
*/
/*
  Ответ:

  toHaveLength(1) проверяет только количество элементов, а не то, что остался именно тостер: корзина из одной свечи тоже пройдёт этот тест, хотя требование «свечи нет» нарушено. Нужно проверять отсутствие конкретного товара — например, expect(next.some((i) => i.title === 'Свеча')).toBe(false) (или expect(next.map((i) => i.title)).not.toContain('Свеча')), при желании дополнив проверкой, что тостер остался.
*/
