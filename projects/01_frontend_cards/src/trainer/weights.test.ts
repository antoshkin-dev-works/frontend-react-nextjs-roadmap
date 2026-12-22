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

const card = (id: string, deck = 'd1'): Card => ({ id: deck }) as Card;
const deck = (id: string): Deck => ({ id, name: id }) as Deck;

describe('gradeWeight', () => {
  it('clamps again at MAX_WEIGHT', () => {});

  it('clamps know at MIN_WEIGHT', () => {});

  it('doubles and halves inside limits', () => {});
});
