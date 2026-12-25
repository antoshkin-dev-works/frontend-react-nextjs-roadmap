import type { Grade, Weights } from './types';
import { gradeWeight, weightOf } from './weights';

export const HISTORY_LIMIT = 20;

export type HistoryEntry = {
  cardId: string;
  weight: number | undefined; // прежний вес; undefined — записи не было
};

export function applyGrade(
  weights: Weights,
  history: HistoryEntry[],
  cardId: string,
  grade: Grade,
): { weights: Weights; history: HistoryEntry[] } {
  const previousWeight = weights[cardId];

  const nextWeights: Weights = {
    ...weights,
    [cardId]: gradeWeight(weightOf(weights, cardId), grade),
  };

  const nextHistory = [...history, { cardId, weight: previousWeight }].slice(
    -HISTORY_LIMIT,
  );

  return { weights: nextWeights, history: nextHistory };
}

export function undoGrade(
  weights: Weights,
  history: HistoryEntry[],
): {
  weights: Weights;
  history: HistoryEntry[];
  restored: HistoryEntry | null;
} {
  if (history.length === 0) {
    return {
      weights: { ...weights },
      history: history.slice(),
      restored: null,
    };
  }

  const restored = history[history.length - 1];
  if (!restored) {
    return {
      weights: { ...weights },
      history: history.slice(),
      restored: null,
    };
  }

  const nextHistory = history.slice(0, -1);
  const nextWeights: Weights = { ...weights };

  if (restored.weight === undefined) {
    delete nextWeights[restored.cardId];
  } else {
    nextWeights[restored.cardId] = restored.weight;
  }

  return {
    weights: nextWeights,
    history: nextHistory,
    restored,
  };
}
