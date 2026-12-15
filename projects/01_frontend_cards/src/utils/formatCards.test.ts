import { describe, expect, it } from 'vitest';
import { formatCards, formatDecks } from './formatCards';

describe('formatCards', () => {
  it('единственное число (one)', () => {
    expect(formatCards(1)).toBe('1 карточка');
  });

  it('few: 2–4', () => {
    expect(formatCards(2)).toBe('2 карточки');
    expect(formatCards(3)).toBe('3 карточки');
    expect(formatCards(4)).toBe('4 карточки');
  });

  it('many: 0 и 5–20', () => {
    expect(formatCards(0)).toBe('0 карточек');
    expect(formatCards(5)).toBe('5 карточек');
    expect(formatCards(11)).toBe('11 карточек');
    expect(formatCards(12)).toBe('12 карточек');
    expect(formatCards(20)).toBe('20 карточек');
  });

  it('other: дробные числа', () => {
    expect(formatCards(1.5)).toBe('1.5 карточки');
    expect(formatCards(0.5)).toBe('0.5 карточки');
    expect(formatCards(2.7)).toBe('2.7 карточки');
  });

  it('one для чисел, оканчивающихся на 1, кроме 11', () => {
    expect(formatCards(21)).toBe('21 карточка');
    expect(formatCards(101)).toBe('101 карточка');
  });

  it('few для чисел, оканчивающихся на 2–4, кроме 12–14', () => {
    expect(formatCards(22)).toBe('22 карточки');
    expect(formatCards(103)).toBe('103 карточки');
  });

  it('many для 11–14', () => {
    expect(formatCards(11)).toBe('11 карточек');
    expect(formatCards(13)).toBe('13 карточек');
    expect(formatCards(14)).toBe('14 карточек');
  });

  it('отрицательные числа берут форму по модулю', () => {
    expect(formatCards(-1)).toBe('-1 карточка');
    expect(formatCards(-2)).toBe('-2 карточки');
    expect(formatCards(-5)).toBe('-5 карточек');
  });
});

describe('formatDecks', () => {
  it('единственное число (one)', () => {
    expect(formatDecks(1)).toBe('1 колода');
    expect(formatDecks(21)).toBe('21 колода');
  });

  it('few: 2–4', () => {
    expect(formatDecks(2)).toBe('2 колоды');
    expect(formatDecks(3)).toBe('3 колоды');
    expect(formatDecks(4)).toBe('4 колоды');
    expect(formatDecks(22)).toBe('22 колоды');
  });

  it('many: 0, 5–20, 11–14', () => {
    expect(formatDecks(0)).toBe('0 колод');
    expect(formatDecks(5)).toBe('5 колод');
    expect(formatDecks(11)).toBe('11 колод');
    expect(formatDecks(12)).toBe('12 колод');
    expect(formatDecks(13)).toBe('13 колод');
    expect(formatDecks(14)).toBe('14 колод');
    expect(formatDecks(20)).toBe('20 колод');
  });

  it('other: дробные числа', () => {
    expect(formatDecks(1.5)).toBe('1.5 колоды');
    expect(formatDecks(0.5)).toBe('0.5 колоды');
    expect(formatDecks(2.7)).toBe('2.7 колоды');
  });

  it('фактическое значение из данных: 11 колод', () => {
    expect(formatDecks(11)).toBe('11 колод');
  });

  it('отрицательные числа берут форму по модулю', () => {
    expect(formatDecks(-1)).toBe('-1 колода');
    expect(formatDecks(-5)).toBe('-5 колод');
  });
});
