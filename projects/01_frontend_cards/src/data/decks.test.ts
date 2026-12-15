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
});
