import { describe, expect, it } from 'vitest';
import { cards } from './index';
import { decks } from '../decks';

describe('реальные колоды', () => {
  it('собрано 59 карточек', () => {
    expect(cards.length).toBe(59);
  });

  it('все id уникальны', () => {
    const ids = cards.map((card) => card.id);
    expect(new Set(ids).size).toBe(cards.length);
  });

  it('число карточек каждой колоды совпадает с deck.cardCount', () => {
    for (const deck of decks) {
      const count = cards.filter((card) => card.deck === deck.id).length;
      expect(count, `колода ${deck.id}`).toBe(deck.cardCount);
    }
  });

  it('у всех карточек непустые title, tag, question и answer', () => {
    for (const card of cards) {
      expect(card.title, `title у ${card.id}`).not.toBe('');
      expect(card.tag, `tag у ${card.id}`).not.toBe('');
      expect(card.question, `question у ${card.id}`).not.toBe('');
      expect(card.answer, `answer у ${card.id}`).not.toBe('');
    }
  });

  it('id карточки начинается с id её колоды', () => {
    for (const card of cards) {
      expect(
        card.id.startsWith(`${card.deck}-`),
        `${card.id} должна принадлежать колоде ${card.deck}`,
      ).toBe(true);
    }
  });
});
