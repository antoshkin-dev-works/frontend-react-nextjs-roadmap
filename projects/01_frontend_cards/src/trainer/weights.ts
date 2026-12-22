import type { Card } from '../data/cards/types';
import type { Deck } from '../data/decks';
import type { Grade, Status, Weights } from './types';

const MAX_WEIGHT = 8;
const MIN_WEIGHT = 0.25;

export function weightOf(weights: Weights, id: string): number {
  return weights[id] ?? 1;
}

export function statusOf(weight: number): Status {
  if (weight < 1) return 'know';
  if (weight > 1) return 'again';
  return 'neutral';
}

export function gradeWeight(weight: number, grade: Grade): number {
  return grade === 'again'
    ? Math.min(MAX_WEIGHT, weight * 2)
    : Math.max(MIN_WEIGHT, weight / 2);
}

export function deckCards(cards: Card[], deckId: string): Card[] {
  return deckId === 'all'
    ? cards.slice()
    : cards.filter((card) => card.deck === deckId);
}

export function countKnown(cards: Card[], weights: Weights): number {
  return cards.reduce((count, card) => {
    return count + (statusOf(weightOf(weights, card.id)) === 'know' ? 1 : 0);
  }, 0);
}

export function isLearned(cards: Card[], weights: Weights): boolean {
  return cards.length > 0 && countKnown(cards, weights) === cards.length;
}

export function pool(
  cards: Card[],
  deckId: string,
  onlyAgain: boolean,
  weights: Weights,
): Card[] {
  const inDeck = deckCards(cards, deckId);

  if (!onlyAgain) return inDeck;

  return inDeck.filter(
    (card) => statusOf(weightOf(weights, card.id)) === 'again',
  );
}

export function pickNext(
  candidates: Card[],
  weights: Weights,
  currentId: string | null,
  random: () => number = Math.random,
): Card | null {
  if (candidates.length === 0) return null;

  const eligible =
    candidates.length > 1 && currentId !== null
      ? candidates.filter((card) => card.id !== currentId)
      : candidates;

  if (eligible.length === 0) return null;

  const total = eligible.reduce(
    (sum, card) => sum + weightOf(weights, card.id),
    0,
  );

  let r = random() * total;

  for (const card of eligible) {
    r -= weightOf(weights, card.id);
    if (r <= 0) return card;
  }

  return eligible[eligible.length - 1] ?? null;
}

export function nextDeck(
  decks: Deck[],
  cards: Card[],
  deckId: string,
  weights: Weights,
): Deck | null {
  if (deckId === 'all') return null;

  const currentIndex = decks.findIndex((deck) => deck.id === deckId);
  if (currentIndex < 0) return null;

  for (let offset = 1; offset < decks.length; offset += 1) {
    const deck = decks[(currentIndex + offset) % decks.length];
    if (!deck) continue;

    const cardsInDeck = deckCards(cards, deck.id);
    if (cardsInDeck.length > 0 && !isLearned(cardsInDeck, weights)) {
      return deck;
    }
  }

  return null;
}
