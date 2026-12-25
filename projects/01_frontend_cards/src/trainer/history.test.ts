import { describe, expect, it } from 'vitest';
import type { Weights } from './types';
import {
  applyGrade,
  HISTORY_LIMIT,
  undoGrade,
  type HistoryEntry,
} from './history';

describe('applyGrade', () => {
  it('changes weight and stores previous weight', () => {
    const result = applyGrade({}, [], '1.8-1', 'again');

    expect(result.weights).toEqual({ '1.8-1': 2 });
    expect(result.history).toEqual([{ cardId: '1.8-1', weight: undefined }]);
  });

  it('stores an existing previous weight', () => {
    const weights: Weights = { a: 1 };
    const history: HistoryEntry[] = [];

    const result = applyGrade(weights, history, 'a', 'again');

    expect(result.weights).toEqual({ a: 2 });
    expect(result.history).toEqual([{ cardId: 'a', weight: 1 }]);
  });

  it('does not mutate input weights and history', () => {
    const weights: Weights = { a: 1 };
    const history: HistoryEntry[] = [{ cardId: 'x', weight: 2 }];
    const weightsCopy = { ...weights };
    const historyCopy = history.slice();

    applyGrade(weights, history, 'a', 'again');

    expect(weights).toEqual(weightsCopy);
    expect(history).toEqual(historyCopy);
  });
});

describe('undoGrade', () => {
  it('restores the previous weight', () => {
    const weights: Weights = { a: 2 };
    const history: HistoryEntry[] = [{ cardId: 'a', weight: 1 }];

    const result = undoGrade(weights, history);

    expect(result.weights).toEqual({ a: 1 });
    expect(result.history).toEqual([]);
    expect(result.restored).toEqual({ cardId: 'a', weight: 1 });
  });

  it('deletes the key when there was no previous record', () => {
    const weights: Weights = { a: 2 };
    const history: HistoryEntry[] = [{ cardId: 'a', weight: undefined }];

    const result = undoGrade(weights, history);

    expect(result.weights).toEqual({});
    expect(result.history).toEqual([]);
    expect(result.restored).toEqual({
      cardId: 'a',
      weight: undefined,
    });
  });

  it('returns restored null for an empty history and changes nothing', () => {
    const weights: Weights = { a: 2 };
    const history: HistoryEntry[] = [];

    const result = undoGrade(weights, history);

    expect(result.restored).toBeNull();
    expect(result.weights).toEqual({ a: 2 });
    expect(result.history).toEqual([]);
  });

  it('does not mutate input weights and history', () => {
    const weights: Weights = { a: 2 };
    const history: HistoryEntry[] = [{ cardId: 'a', weight: 1 }];
    const weightsCopy = { ...weights };
    const historyCopy = history.slice();

    undoGrade(weights, history);

    expect(weights).toEqual(weightsCopy);
    expect(history).toEqual(historyCopy);
  });
});

describe('history limit', () => {
  it('keeps only the last 20 entries after 21 grades', () => {
    let weights: Weights = {};
    let history: HistoryEntry[] = [];

    for (let i = 0; i < HISTORY_LIMIT + 1; i += 1) {
      const result = applyGrade(weights, history, `c${i}`, 'again');
      weights = result.weights;
      history = result.history;
    }

    expect(history).toHaveLength(HISTORY_LIMIT);
    expect(history[0]).toEqual({
      cardId: 'c1',
      weight: undefined,
    });
    expect(history[HISTORY_LIMIT - 1]).toEqual({
      cardId: `c${HISTORY_LIMIT}`,
      weight: undefined,
    });
  });
});
