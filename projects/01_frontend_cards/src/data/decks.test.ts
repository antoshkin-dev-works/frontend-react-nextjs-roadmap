import { describe, expect, it } from 'vitest';
import { decks, allDecks, totalCards } from './decks';

describe('decks data to check', () => {
  it('Количество: decks — ровно 11 колод', () => {
    expect(decks).toHaveLength(11);
  });

  it('Порядок и уникальность id:', () => {
    const ids = decks.map((deck) => deck.id);
    const uniqIds = [
      '1.3',
      '1.4',
      '1.5',
      '1.6',
      '1.8',
      '1.9',
      '1.10',
      '1.12',
      '1.13',
      '1.14',
      '1.15',
    ];

    expect(ids).toEqual(uniqIds);
  });

  it.each(decks)('колода $id заполнена корректно', (deck) => {
    expect(deck.cardCount).toBeGreaterThan(0);
    expect(typeof deck.name).toBe('string');
    expect(deck.name.trim().length).toBeGreaterThan(0);
    expect(typeof deck.topics).toBe('string');
    expect(deck.topics.trim().length).toBeGreaterThan(0);
  });

  it('числа из md зафиксированы выборочно', () => {
    const byId = new Map(decks.map((d) => [d.id, d]));
    expect(byId.get('1.3')?.cardCount).toBe(5);
    expect(byId.get('1.4')?.cardCount).toBe(8);
    expect(byId.get('1.5')?.cardCount).toBe(4);
  });

  it('totalCards === 59 и совпадает с суммой cardCount', () => {
    expect(totalCards).toBe(59);
    expect(totalCards).toBe(decks.reduce((sum, d) => sum + d.cardCount, 0));
  });

  it('агрегат «Все колоды вперемешку» согласован', () => {
    expect(allDecks.id).toBe('all');
    expect(allDecks.cardCount).toBe(totalCards);
    expect(allDecks.name).toBe('Все колоды вперемешку');
  });
});
