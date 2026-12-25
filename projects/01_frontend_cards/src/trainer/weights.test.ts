import { describe, expect, it } from 'vitest';
import type { Card } from '../data/cards/types';
import type { Deck } from '../data/decks';
import type { Weights } from './types';
import {
  countKnown,
  deckCards,
  gradeWeight,
  isLearned,
  nextDeck,
  pickNext,
  pool,
  statusOf,
  weightOf,
} from './weights';

const card = (id: string, deck = 'd1'): Card => ({ id, deck }) as Card;
const deck = (id: string): Deck => ({ id, name: id }) as Deck;

describe('gradeWeight', () => {
  it('clamps again at MAX_WEIGHT', () => {
    expect(gradeWeight(8, 'again')).toBe(8);
    expect(gradeWeight(4, 'again')).toBe(8);
  });

  it('clamps know at MIN_WEIGHT', () => {
    expect(gradeWeight(0.25, 'know')).toBe(0.25);
    expect(gradeWeight(0.5, 'know')).toBe(0.25);
  });

  it('doubles and halves inside limits', () => {
    expect(gradeWeight(1, 'again')).toBe(2);
    expect(gradeWeight(1, 'know')).toBe(0.5);
  });
});

describe('statusOf and weightOf', () => {
  it('derives status from weight', () => {
    expect(statusOf(0.5)).toBe('know');
    expect(statusOf(2)).toBe('again');
    expect(statusOf(1)).toBe('neutral');
  });

  it('returns default weight 1 when there is no record', () => {
    const weights: Weights = { a: 2 };

    expect(weightOf(weights, 'a')).toBe(2);
    expect(weightOf(weights, 'missing')).toBe(1);
  });
});

describe('deckCards', () => {
  it('returns all cards for all and filters by deck otherwise', () => {
    const a = card('a', 'd1');
    const b = card('b', 'd2');

    expect(deckCards([a, b], 'all')).toEqual([a, b]);
    expect(deckCards([a, b], 'd1')).toEqual([a]);
  });
});

describe('pickNext', () => {
  it('returns null for an empty list', () => {
    expect(pickNext([], {}, null)).toBeNull();
  });

  it('returns a single card even if it is current', () => {
    const a = card('a');

    expect(pickNext([a], {}, 'a', () => 0)).toBe(a);
  });

  it('does not return currentId when there is more than one card', () => {
    const a = card('a');
    const b = card('b');

    expect(pickNext([a, b], {}, 'a', () => 0)).toBe(b);
  });

  it('uses weighted random choice', () => {
    const a = card('a');
    const b = card('b');
    const weights: Weights = { a: 3, b: 1 };

    expect(pickNext([a, b], weights, null, () => 0.1)).toBe(a);
    expect(pickNext([a, b], weights, null, () => 0.9)).toBe(b);
  });

  it('chooses a higher-weight card more often', () => {
    const a = card('a');
    const b = card('b');
    const weights: Weights = { a: 3, b: 1 };

    let aCount = 0;

    for (let i = 0; i < 10; i += 1) {
      const chosen = pickNext([a, b], weights, null, () => i / 10);
      if (chosen === a) aCount += 1;
    }

    expect(aCount).toBeGreaterThan(10 - aCount);
  });
});

describe('pool, countKnown and isLearned', () => {
  const a = card('a', 'd1');
  const b = card('b', 'd1');
  const c = card('c', 'd2');
  const cards = [a, b, c];
  const weights: Weights = { a: 0.5, b: 2, c: 2 };

  it('pool filters by deck and onlyAgain', () => {
    expect(pool(cards, 'd1', false, weights)).toEqual([a, b]);
    expect(pool(cards, 'd1', true, weights)).toEqual([b]);
    expect(pool(cards, 'all', true, weights)).toEqual([b, c]);
  });

  it('countKnown counts only know status', () => {
    expect(countKnown(cards, weights)).toBe(1);
  });

  it('isLearned is false for an empty list and true only when all are know', () => {
    expect(isLearned([], weights)).toBe(false);
    expect(isLearned([a], weights)).toBe(true);
    expect(isLearned([a, b], weights)).toBe(false);
  });
});

describe('nextDeck', () => {
  it('goes around the circle and skips empty or learned decks', () => {
    const decks = [deck('1'), deck('2'), deck('3'), deck('4')];
    const a = card('a', '1');
    const c = card('c', '3');
    const d = card('d', '4');
    const cards = [a, c, d];
    const weights: Weights = { a: 2, c: 0.5, d: 2 };

    expect(nextDeck(decks, cards, '1', weights)).toBe(decks[3]);
    expect(nextDeck(decks, cards, '4', weights)).toBe(decks[0]);
  });

  it('returns null for all', () => {
    const decks = [deck('1')];

    expect(nextDeck(decks, [], 'all', {})).toBeNull();
  });
});
