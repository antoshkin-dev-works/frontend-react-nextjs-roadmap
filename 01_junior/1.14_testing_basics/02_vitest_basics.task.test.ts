/*
  Блок 1.14 · Тема 1: задания — ваши тесты

  Как решать: под каждым заданием стоит it.todo('…') — требование в
  названии. Замените it.todo на it с телом: данные → вызов → expect.
  Пустой it без expect ничего не проверяет — такой шаг не решён.
  После каждого задания: npm test -- --run. Бэклог видно по числу todo в
  отчёте: был todo — стал пройденный тест.

  Задания 6 и 7 находят баги в 02_vitest_basics.task.ts: тест сначала
  красный, потом исправляете функцию в том файле — тест зелёный.
  any не использовать. Проверка — npm run typecheck и npm run lint.

  Счёт: шаг решён, когда тест написан по требованию, проходит и проверяет
  одно требование. Каждый шаг — отдельный коммит.
*/
import { describe, expect, it } from 'vitest';
import { applyDiscount, cartReducer, total } from './02_vitest_basics.task';
import type { Product } from './02_vitest_basics.task';

const toaster: Product = { id: 1, title: 'Тостер', price: 2000 };
const candle: Product = { id: 2, title: 'Свеча', price: 300 };

describe('applyDiscount', () => {
  // ЗАДАНИЕ 1 (demo 01, п. 1): скидка 10% от 2000 — 1800.
  it('скидка 10% от 2000 — 1800', () => {
    expect(applyDiscount(2000, 10)).toBe(1800);
  });

  // ЗАДАНИЕ 2 (demo 01, п. 2): таблицей it.each — 0%, 100% и 25% от 800:
  // 800, 0 и 600.
  it.each([
    [0, 800, 800],
    [100, 800, 0],
    [25, 800, 600],
  ])('таблица скидок: 0%, 100%, 25% от 800', (percent, price, expected) => {
    expect(applyDiscount(price, percent)).toBe(expected);
  });

  // ЗАДАНИЕ 3 (demo 01, п. 3): скидка 101% — RangeError.
  it('скидка больше 100% — RangeError', () => {
    expect(() => applyDiscount(2000, 101)).toThrow(RangeError);
  });
});

describe('cartReducer', () => {
  // ЗАДАНИЕ 4 (demo 01, п. 4): add двух товаров в пустую корзину —
  // новое состояние сравните toEqual.
  it('add двух товаров', () => {
    const first = cartReducer([], { type: 'add', product: toaster });
    const second = cartReducer(first, { type: 'add', product: candle });
    expect(second).toEqual([toaster, candle]);
  });

  // ЗАДАНИЕ 5 (demo 01, п. 5): remove по id убирает один товар, второй
  // остаётся.
  it('remove оставляет остальные товары', () => {
    expect(cartReducer([toaster, candle], { type: 'remove', id: 2 })).toEqual([
      toaster,
    ]);
  });

  // ЗАДАНИЕ 6 (demo 01, п. 5; здесь спрятан баг): итог двух товаров —
  // 2300. Тест упадёт — найдите баг в total() и исправьте функцию.
  it('итог двух товаров — 2300', () => {
    expect(total([toaster, candle])).toBe(2300);
  });

  // ЗАДАНИЕ 7 (сложнее; demo 01, п. 7; здесь спрятан баг): add не меняет
  // исходный массив. Снимите копию корзины до вызова (slice) и сравните
  // исходный массив с копией после вызова. Тест упадёт — исправьте
  // cartReducer().
  it('add не меняет исходный массив', () => {
    const cart = [toaster];
    const before = cart.slice();

    const result = cartReducer(cart, { type: 'add', product: candle });

    expect(cart).toEqual(before);
    expect(result).not.toBe(cart);
  });
});

/*
  ЗАДАНИЕ 8 (ревью-вопрос, без кода; demo 01, п. 9): тест упал с
  «expected 1800 to be 1700». Что вы сделаете первым — поправите
  ожидание или код? От чего зависит ответ? 1–2 фразы.
*/
/*
  Ответ:

  Сначала выясню по требованиям/спеке, какое поведение правильное: 1700 или 1800. Если ошибается функция — правлю код, если ожидание устарело — правлю тест; «подгонять» ожидание под фактический результат, чтобы позеленело, нельзя.
*/
